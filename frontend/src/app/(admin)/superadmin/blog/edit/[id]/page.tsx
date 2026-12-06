"use client";

import { useParams } from "next/navigation";
import BlogPostEditor from "../../editor";

export default function EditBlogPostPage() {
  const params = useParams();
  const resolvedParams = { id: params.id as string };
  return <BlogPostEditor params={Promise.resolve(resolvedParams)} isEdit={true} />;
}
