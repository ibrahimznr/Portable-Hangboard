import Link from "next/link";
import { PageTitle } from "@/components/admin-ui";
import { ProductForm } from "@/components/product-form";

export const metadata = { title: "Yeni ürün" };

export default function NewProduct() {
  return (
    <>
      <Link href="/admin/products" className="text-sm text-ink/60 hover:underline">← Ürünler</Link>
      <PageTitle>Yeni ürün</PageTitle>
      <ProductForm />
    </>
  );
}
