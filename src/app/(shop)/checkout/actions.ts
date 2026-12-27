"use server";

import { z } from "zod";
import { currentUser, hashPassword, startSession } from "@/lib/auth";
import { checkoutChecksDisabled } from "@/lib/checkout-mode";
import { get, run, tx } from "@/lib/db";
import { newAccessToken, newOrderCode } from "@/lib/orders";
import { addressRules, countryName, isCountry } from "@/lib/regions";
import { productById, reservedQty, shippingFor } from "@/lib/store";
import { siteUrl, stripe, stripeEnabled } from "@/lib/stripe";

const lineSchema = z.object({
  productId: z.number().int().positive(),
  optionLabel: z.string().max(100),
  qty: z.number().int().min(1).max(10),
});

const contactSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(200),
  phone: z.string().trim().max(40),
  createAccount: z.boolean(),
  password: z.string().max(200),
});

const countrySchema = z.string().refine(isCountry, "Choose a country.");

const addressSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name.").max(120),
    address1: z.string().trim().min(3, "Enter your street address.").max(200),
    address2: z.string().trim().max(200),
    city: z.string().trim().min(2, "Enter your city.").max(100),
    country: countrySchema,
    state: z.string().trim().max(40),
    zip: z.string().trim().toUpperCase().max(20),
  })
  .superRefine((a, ctx) => {
    const c = addressRules(a.country);
    if (c.regions && !c.regions.some((r) => r.code === a.state)) ctx.addIssue({ code: "custom", path: ["state"], message: `Choose your ${c.region.toLowerCase()}.` });
    if (c.postalRe ? !c.postalRe.test(a.zip) : c.postalRequired && a.zip.length < 2) ctx.addIssue({ code: "custom", path: ["zip"], message: `Enter a valid ${c.postal}.` });
  });

// Test modunda (checkoutChecksDisabled) kullanılır: adres alanları boş ya da hatalı olabilir
const relaxedAddressSchema = z.object({
  name: z.string().trim().max(120),
  address1: z.string().trim().max(200),
  address2: z.string().trim().max(200),
  city: z.string().trim().max(100),
  country: countrySchema,
  state: z.string().trim().max(40),
  zip: z.string().trim().max(20),
});

export type CheckoutResult = { ok: true; redirectUrl: string } | { ok: false; error: string };

export async function placeOrder(formData: FormData): Promise<CheckoutResult> {
  const user = await currentUser();

  let lines: z.infer<typeof lineSchema>[];
  try {
    lines = z.array(lineSchema).min(1).max(20).parse(JSON.parse(String(formData.get("cart") || "[]")));
  } catch {
    return { ok: false, error: "Your cart is empty or invalid." };
  }

  const text = (key: string) => String(formData.get(key) ?? "");
  const readAddress = (prefix: string) =>
    (checkoutChecksDisabled() ? relaxedAddressSchema : addressSchema).safeParse(
      Object.fromEntries(["name", "address1", "address2", "city", "country", "state", "zip"].map((key) => [key, text(prefix + key)]))
    );

  const contact = contactSchema.safeParse({
    email: user?.email ?? text("email"),
    phone: text("phone"),
    createAccount: !user && formData.get("createAccount") === "on",
    password: text("password"),
  });
  if (!contact.success) return { ok: false, error: contact.error.issues[0].message };
  const shipTo = readAddress("");
  if (!shipTo.success) return { ok: false, error: shipTo.error.issues[0].message };
  const billTo = formData.get("sameBilling") === "on" ? null : readAddress("billing_");
  if (billTo && !billTo.success) return { ok: false, error: `Billing address: ${billTo.error.issues[0].message}` };
  const f = { ...contact.data, ...shipTo.data };
  const billing = billTo?.data ?? null;

  // Fiyatlar her zaman sunucuda, veritabanından hesaplanır (sepetteki fiyata güvenilmez)
  const items: { productId: number; name: string; optionLabel: string; unit: number; qty: number }[] = [];
  for (const l of lines) {
    const p = productById(l.productId);
    if (!p || p.status !== "active") return { ok: false, error: "A product in your cart is no longer available." };
    let unit = p.price_cents;
    if (p.options.length) {
      const opt = p.options.find((o) => o.label === l.optionLabel);
      if (!opt) return { ok: false, error: `Please choose a valid option for ${p.name}.` };
      unit += opt.priceDeltaCents;
    } else if (l.optionLabel) {
      return { ok: false, error: `Invalid option for ${p.name}.` };
    }
    items.push({ productId: p.id, name: p.name, optionLabel: l.optionLabel, unit, qty: l.qty });
  }

  // Ön sipariş kontenjanı (ürün başına toplam)
  const perProduct = new Map<number, number>();
  for (const it of items) perProduct.set(it.productId, (perProduct.get(it.productId) ?? 0) + it.qty);
  for (const [pid, qty] of perProduct) {
    const p = productById(pid)!;
    if (p.preorder_limit != null) {
      const left = p.preorder_limit - reservedQty(pid);
      if (qty > left) {
        return {
          ok: false,
          error: left > 0 ? `Only ${left} unit(s) of ${p.name} left in this batch.` : `${p.name} is sold out for this batch.`,
        };
      }
    }
  }

  const subtotal = items.reduce((s, i) => s + i.unit * i.qty, 0);
  const shipping = shippingFor(subtotal, f.country);
  if (shipping == null) return { ok: false, error: `Sorry, we don't ship to ${countryName(f.country)}.` };

  let userId = user?.id ?? null;
  if (f.createAccount) {
    if (f.password.length < 10) return { ok: false, error: "Password must be at least 10 characters." };
    if (get("SELECT 1 FROM users WHERE email = ?", f.email)) {
      return { ok: false, error: "An account with this email already exists. Log in, or check out as a guest." };
    }
    const hash = await hashPassword(f.password);
    userId = Number(run("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)", f.email, f.name, hash).lastInsertRowid);
    await startSession(userId);
  }

  const code = newOrderCode();
  const token = newAccessToken();

  const orderId = tx(() => {
    const id = Number(
      run(
        `INSERT INTO orders (code, access_token, user_id, email, name, phone, address1, address2, city, state, zip, country, billing,
           subtotal_cents, shipping_cents, tax_cents, total_cents)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
        code, token, userId, f.email, f.name, f.phone, f.address1, f.address2, f.city, f.state, f.zip, f.country, billing ? JSON.stringify(billing) : "",
        subtotal, shipping, subtotal + shipping
      ).lastInsertRowid
    );
    for (const it of items) {
      run(
        "INSERT INTO order_items (order_id, product_id, name, option_label, unit_price_cents, qty) VALUES (?, ?, ?, ?, ?, ?)",
        id, it.productId, it.name, it.optionLabel, it.unit, it.qty
      );
    }
    return id;
  });

  const successUrl = `${siteUrl()}/checkout/success?code=${code}&t=${token}`;

  if (!stripeEnabled()) {
    // Ödeme yapılandırılmamış: sipariş "ödeme bekleniyor" olarak kalır (yalnız geliştirme için)
    return { ok: true, redirectUrl: successUrl };
  }

  try {
    const s = stripe();
    const stripeAddress = (a: typeof f | NonNullable<typeof billing>) => ({
      line1: a.address1, line2: a.address2 || undefined, city: a.city, state: a.state || undefined, postal_code: a.zip || undefined, country: a.country,
    });
    const customer = await s.customers.create({
      email: f.email,
      name: f.name,
      phone: f.phone || undefined,
      address: stripeAddress(billing ?? f),
      shipping: { name: f.name, address: stripeAddress(f), phone: f.phone || undefined },
      metadata: { order_code: code },
    });
    const session = await s.checkout.sessions.create({
      mode: "payment",
      customer: customer.id,
      client_reference_id: code,
      metadata: { order_id: String(orderId), order_code: code },
      payment_intent_data: { metadata: { order_id: String(orderId), order_code: code } },
      line_items: [
        ...items.map((it) => ({
          quantity: it.qty,
          price_data: {
            currency: "usd",
            unit_amount: it.unit,
            tax_behavior: "exclusive" as const,
            product_data: { name: it.optionLabel ? `${it.name} — ${it.optionLabel}` : it.name },
          },
        })),
        ...(shipping > 0
          ? [{
              quantity: 1,
              price_data: {
                currency: "usd",
                unit_amount: shipping,
                tax_behavior: "exclusive" as const,
                product_data: { name: "Shipping" },
              },
            }]
          : []),
      ],
      automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === "true" },
      success_url: `${successUrl}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/cart?cancelled=${code}`,
      expires_at: Math.floor(Date.now() / 1000) + 60 * 60, // 1 saat
    });
    run("UPDATE orders SET stripe_session_id = ? WHERE id = ?", session.id, orderId);
    return { ok: true, redirectUrl: session.url! };
  } catch (e) {
    console.error("Stripe checkout error", e);
    run("UPDATE orders SET status = 'cancelled', admin_note = 'Stripe session could not be created' WHERE id = ?", orderId);
    return { ok: false, error: "We couldn't start the payment. Please try again in a moment." };
  }
}
