"use client";

import { useParams } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";

export default function EditProductPage() {
  const { slug } = useParams<{ slug: string }>();
  return <ProductForm slug={slug} />;
}
