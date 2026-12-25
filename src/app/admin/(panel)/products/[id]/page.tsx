import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle, Saved } from "@/components/admin-ui";
import { ProductForm } from "@/components/product-form";
import { productById } from "@/lib/store";

export default async function EditProduct({ params, searchParams }: PageProps<"/admin/products/[id]">) {
  const p = productById(Number((await params).id));
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/products" className="text-sm text-ink/60 hover:underline">← Ürünler</Link>
      <PageTitle action={p.status === "active" ? <Link href={`/products/${p.slug}`} target="_blank" className="text-sm underline">Sitede gör ↗</Link> : null}>
        {p.name}
      </PageTitle>
      <Saved show={!!(await searchParams).saved} />
      {p.status !== "active" && (
        <p role="status" className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-300">
          <strong>Bu ürün sitede görünmüyor</strong> ({p.status === "draft" ? "taslak" : "arşivde"}). Yayınlamak için aşağıda{" "}
          <strong>Durum</strong> alanını <strong>Yayında</strong> yapıp kaydedin.
        </p>
      )}
      <ProductForm key={p.id} p={p} />
    </>
  );
}
