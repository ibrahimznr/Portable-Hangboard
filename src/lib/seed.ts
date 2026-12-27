import type { DatabaseSync } from "node:sqlite";

/**
 * Boş veritabanına başlangıç içeriği yazar. Ürün, fiyat ve metinler YER TUTUCUDUR:
 * admin panelinden kendi bilgilerinizle değiştirin. Dayanıklılık testleri taslak (yayında değil)
 * olarak gelir; gerçek test verinizi girip yayınlayın.
 */
export function seedIfEmpty(db: DatabaseSync) {
  const count = (db.prepare("SELECT COUNT(*) AS c FROM settings").get() as { c: number }).c;
  if (count > 0) return;

  const setting = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
  for (const [k, v] of Object.entries({
    store_name: "cruxready",
    announcement: "Founding batch pre-order — only a handful of hand-finished units.",
    topbar_shipping: "Free Shipping to the US & Canada",
    topbar_guarantee: "30-Day Money Back Guarantee",
    topbar_email: "help@example.com",
    shipping_flat_cents: "1500",
    free_shipping_over_cents: "",
    contact_email: "support@example.com",
    hero_title: "Train your grip anywhere.",
    hero_subtitle:
      "A portable, no-hang hangboard machined from a single block of hardwood. Load it with a weight, a pulley or your own body — at home, at the crag, on the road.",
  })) {
    setting.run(k, v);
  }

  db.prepare(
    `INSERT INTO products (slug, name, tagline, description, price_cents, compare_at_cents, status, preorder,
       ship_estimate, preorder_limit, options, specs, images, sort)
     VALUES (?, ?, ?, ?, ?, ?, 'active', 1, ?, ?, ?, ?, ?, 0)`
  ).run(
    "portable-hangboard",
    "Portable Hangboard",
    "CNC-machined hardwood grip block with 4 edge depths and a pinch slot.",
    [
      "A compact grip trainer you can lift with a loading pin, use with a pulley system, or hang from a bar.",
      "",
      "Each block is CNC-machined from a single piece of kiln-dried hardwood, then hand-sanded and finished with a natural oil that keeps the wood grippy and skin-friendly.",
      "",
      "This is a pre-order for our founding batch. Your card is charged when you place the order; we start production once the batch closes and keep you updated by email at every step.",
    ].join("\n"),
    6900,
    null,
    "Estimated to ship 6–8 weeks after the pre-order closes",
    10,
    JSON.stringify([
      { label: "Natural (Beech)", priceDeltaCents: 0 },
      { label: "Dark (Walnut)", priceDeltaCents: 2000 },
    ]),
    JSON.stringify([
      { label: "Material", value: "Kiln-dried hardwood, natural oil finish" },
      { label: "Edges", value: "[TBD] 10 / 15 / 20 / 25 mm" },
      { label: "Dimensions", value: "[TBD] × [TBD] × [TBD] in" },
      { label: "Weight", value: "[TBD] lb" },
      { label: "Rope", value: "[TBD] mm static cord, rated [TBD]" },
      { label: "Made in", value: "Türkiye" },
    ]),
    JSON.stringify(["/images/hangboard-front.svg", "/images/hangboard-angle.svg", "/images/hangboard-use.svg"])
  );

  const faq = db.prepare("INSERT INTO faqs (question, answer, sort, published) VALUES (?, ?, ?, 1)");
  const faqs: [string, string][] = [
    [
      "How does the pre-order work?",
      "You pay when you place your order and receive an order code by email and on the confirmation page. We produce a small founding batch, and the number of units is set by the pre-orders we receive. You can check your order status at any time with your order code.",
    ],
    [
      "When will my order ship?",
      "The estimated ship window is shown on the product page. If we can't ship within the promised time, we will email you with a revised date and you may cancel for a full refund.",
    ],
    [
      "Can I cancel my pre-order?",
      "Yes. You can cancel for a full refund any time before your order ships. Contact us with your order code.",
    ],
    [
      "Where is it made and shipped from?",
      "Each block is CNC-machined and hand-finished in Türkiye and shipped internationally to the United States.",
    ],
    [
      "Will I pay import duties?",
      "[CONFIRM BEFORE LAUNCH] State clearly whether duties and import fees are included in the price (DDP) or paid by the customer on delivery.",
    ],
    [
      "How do I use a portable hangboard safely?",
      "Warm up first, start with light loads and increase gradually. Inspect the cord and the wood before every session and stop using the block if you see cracks or fraying. Never load it beyond the rated limit.",
    ],
    [
      "Do I need an account to order?",
      "No. You can check out as a guest. Creating an account lets you see all your orders in one place.",
    ],
  ];
  faqs.forEach(([q, a], i) => faq.run(q, a, i));

  const test = db.prepare(
    "INSERT INTO tests (title, method, result, metric, tested_on, sort, published) VALUES (?, ?, ?, ?, ?, ?, 0)"
  );
  const tests: [string, string, string, string][] = [
    [
      "Static load test",
      "[DRAFT] Describe the rig, how the block was loaded, and for how long.",
      "[DRAFT] Describe what happened: no cracks, no deformation, etc.",
      "[DRAFT] e.g. held ___ lb for ___ min",
    ],
    [
      "Cyclic fatigue test",
      "[DRAFT] Number of load/unload cycles and the load per cycle.",
      "[DRAFT] Result after the cycles.",
      "[DRAFT] e.g. ___ cycles at ___ lb",
    ],
    [
      "Cord and hole wear",
      "[DRAFT] How the rope channel and cord were inspected after use.",
      "[DRAFT] Observed wear.",
      "[DRAFT]",
    ],
  ];
  tests.forEach(([t, m, r, x], i) => test.run(t, m, r, x, "", i));
}
