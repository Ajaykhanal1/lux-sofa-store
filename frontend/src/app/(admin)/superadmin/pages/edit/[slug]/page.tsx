"use client";

import { useParams } from "next/navigation";
import PageEditor from "../../editor";

export default function EditPagePage() {
  const params = useParams();
  const resolvedParams = { slug: params.slug as string };
  return <PageEditor params={Promise.resolve(resolvedParams)} isEdit={true} />;
}
