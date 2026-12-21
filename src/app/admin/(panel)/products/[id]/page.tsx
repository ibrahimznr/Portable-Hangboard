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
      <ProductForm key={p.id} p={p} />
    </>
  );
}
