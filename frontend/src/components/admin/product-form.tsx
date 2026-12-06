"use client";
import { getApiUrl } from "@/lib/env";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { adminApi } from "@/lib/admin-api";
import { triggerRevalidate } from "@/lib/admin-revalidate";
import { TiptapEditor } from "@/components/ui/tiptap-editor";
import { MediaPicker } from "@/components/admin/media-picker";
import ColorVariantsEditor, { type ColorVariant } from "@/components/admin/color-variants-editor";
import { toUnorderedList } from "@/lib/html";

interface Category {
  id: number;
  name: string;
  parent_id: number | null;
}

interface Attribute {
  id: number;
  name: string;
  values: { id: number; value: string; color?: string | null }[];
}

interface ProductDetail {
  category_id?: number | null;
  name?: string;
  slug?: string;
  description?: string;
  long_description?: string;
  sku?: string;
  price?: string | number;
  sale_price?: string | number | null;
  stock?: number | string | null;
  status?: string;
  image?: string | null;
  gallery?: { image?: string | null }[];
  video_url?: string | null;
  attributes?: { value?: string | number | null; color?: string | null; price?: string | number | null; image?: string | null }[];
}

export function ProductForm({ slug }: { slug?: string }) {
  const router = useRouter();
  const isEdit = Boolean(slug);

  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [allAttributes, setAllAttributes] = useState<Attribute[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [product, setProduct] = useState<ProductDetail | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    long_description: "",
    category_id: null as number | null,
    sku: "",
    price: "",
    sale_price: "",
    stock: "",
    status: "active" as 'active' | 'inactive',
  });

  const [images, setImages] = useState<string[]>([]);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoTab, setVideoTab] = useState<'youtube' | 'upload'>('youtube');
  const [videoUploading, setVideoUploading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [browseParentId, setBrowseParentId] = useState<number | null>(null);
  const [browseHistory, setBrowseHistory] = useState<{ id: number; name: string }[]>([]);
  const [colorVariants, setColorVariants] = useState<ColorVariant[]>([]);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [errorModal, setErrorModal] = useState<{show: boolean; title: string; message: string}>({
    show: false,
    title: "",
    message: ""
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_IMAGES = 8;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productData, categoriesData, attributesData] = await Promise.all([
          isEdit ? adminApi.get<ProductDetail>("/products/" + slug) : Promise.resolve(null),
          adminApi.get<Category[]>("/categories"),
          adminApi.get<Attribute[]>("/attributes"),
        ]);

        setProduct(productData);
        setCategoryList(categoriesData);
        setAllAttributes(attributesData);

        if (!productData) return;

        const primaryCategoryId = productData.category_id || null;
        setFormData({
          name: productData.name || "",
          slug: productData.slug || "",
          description: productData.description || "",
          long_description: productData.long_description || "",
          category_id: primaryCategoryId,
          sku: productData.sku || "",
          price: productData.price ? productData.price.toString() : "",
          sale_price: productData.sale_price ? productData.sale_price.toString() : "",
          stock: productData.stock ? productData.stock.toString() : "",
          status: (productData.status === 'draft' ? 'active' : (productData.status || "active")) as 'active' | 'inactive',
        });

        if (primaryCategoryId) {
          const attrs = await adminApi.get<Attribute[]>(`/categories/${primaryCategoryId}/attributes`);
          setAllAttributes(attrs);
        }

        const loadedImages: string[] = [];
        if (productData.image) loadedImages.push(productData.image);
        if (productData.gallery) {
          productData.gallery.forEach((g) => {
            if (g.image && !loadedImages.includes(g.image)) loadedImages.push(g.image);
          });
        }
        setImages(loadedImages);

        if (productData.video_url) setVideoUrl(productData.video_url);

        const variants: ColorVariant[] = (productData.attributes || [])
          .filter((attr) => attr.value)
          .map((attr) => ({
            value: attr.value!.toString(),
            color: attr.color ?? null,
            price: attr.price != null ? String(attr.price) : "",
            image: attr.image ?? "",
          }));
        setColorVariants(variants);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isEdit, slug]);

  const uploadFiles = async (files: File[]) => {
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) return;
    const uploadable = files.slice(0, remaining);
    setUploading(true);
    try {
      const formData = new FormData();
      uploadable.forEach(f => formData.append("files[]", f));
      const result = await adminApi.postFormData<{ url?: string }[]>("/admin/media/multiple", formData);
      const urls = (Array.isArray(result) ? result : []).map((item) => item.url).filter((url): url is string => Boolean(url));
      setImages(prev => [...prev, ...urls]);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/"));
    if (files.length === 0) return;
    await uploadFiles(files);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await uploadFiles(Array.from(files));
  };

  const handleMediaSelectMultiple = (urls: string[]) => {
    const remaining = MAX_IMAGES - images.length;
    const safeUrls = urls.filter((u): u is string => typeof u === "string").slice(0, remaining);
    setImages(prev => [...prev, ...safeUrls]);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const fromIndex = parseInt(e.dataTransfer.getData("text/plain"));
    if (isNaN(fromIndex) || fromIndex === targetIndex) return;
    setImages(prev => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDragIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
  };

  const selectedCategoryPath = useMemo(() => {
    if (!formData.category_id) return [];
    const path: { id: number; name: string }[] = [];
    let current = categoryList.find(c => c.id === formData.category_id);
    while (current) {
      path.unshift({ id: current.id, name: current.name });
      current = current.parent_id ? categoryList.find(c => c.id === current!.parent_id) : undefined;
    }
    return path;
  }, [formData.category_id, categoryList]);

  const handleCategorySelect = (catId: number) => {
    setFormData(prev => ({ ...prev, category_id: catId }));
    setBrowseParentId(null);
    setBrowseHistory([]);
    setCategorySearch("");
    setColorVariants([]);
    fetchCategoryAttributes(catId);
  };

  const fetchCategoryAttributes = async (catId: number) => {
    try {
      const attrs = await adminApi.get<Attribute[]>("/categories/" + catId + "/attributes");
      setAllAttributes(attrs);
    } catch {
      setAllAttributes([]);
    }
  };

  const handleCategoryBrowse = (cat: Category) => {
    const children = categoryList.filter(c => c.parent_id === cat.id);
    if (children.length > 0) {
      setBrowseHistory(prev => [...prev, { id: cat.id, name: cat.name }]);
      setBrowseParentId(cat.id);
    } else {
      handleCategorySelect(cat.id);
    }
  };

  const handleBrowseBack = () => {
    if (browseHistory.length === 0) return;
    const newHistory = browseHistory.slice(0, -1);
    setBrowseHistory(newHistory);
    setBrowseParentId(newHistory.length > 0 ? newHistory[newHistory.length - 1].id : null);
  };

  const handleBrowseReset = () => {
    setBrowseParentId(null);
    setBrowseHistory([]);
  };

  const currentCategories = useMemo(() => {
    if (categorySearch) {
      return categoryList.filter(cat =>
        cat.name.toLowerCase().includes(categorySearch.toLowerCase())
      );
    }
    return categoryList.filter(cat => cat.parent_id === browseParentId);
  }, [categoryList, categorySearch, browseParentId]);

  const displayedCategories = useMemo(() => {
    if (categorySearch) {
      const parents = categoryList.filter(cat => !cat.parent_id);
      return parents.map(parent => ({
        ...parent,
        subcategories: categoryList.filter(sub => sub.parent_id === parent.id),
      })).filter(cat => {
        const matchesParent = cat.name.toLowerCase().includes(categorySearch.toLowerCase());
        const matchesSub = cat.subcategories.some(sub =>
          sub.name.toLowerCase().includes(categorySearch.toLowerCase())
        );
        return matchesParent || matchesSub;
      });
    }
    return [];
  }, [categoryList, categorySearch]);

  const colorAttribute = useMemo(
    () => allAttributes.find((a) => a.name.toLowerCase() === "color") || null,
    [allAttributes]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const price = parseFloat(formData.price);
    const salePrice = formData.sale_price ? parseFloat(formData.sale_price) : null;
    if (salePrice && salePrice > price) {
      alert(`Sale price (${salePrice}) cannot be higher than regular price (${price})`);
      setSaving(false);
      return;
    }

    const currentSlug = product?.slug;
    if (isEdit && !currentSlug) {
      alert("Product slug not found. Please refresh the page.");
      setSaving(false);
      return;
    }

    const productData: Record<string, unknown> = {
      name: formData.name,
      slug: formData.slug,
      description: toUnorderedList(formData.description),
      long_description: formData.long_description,
      category_ids: formData.category_id ? [formData.category_id] : [],
      sku: formData.sku,
      price: price,
      sale_price: salePrice,
      stock: parseInt(formData.stock) || 0,
      status: formData.status,
      gallery: images.filter((u): u is string => typeof u === "string"),
      attributes: colorAttribute
        ? colorVariants
            .filter((v) => v.value.trim() !== "")
            .map((v) => ({
              attribute_id: colorAttribute.id,
              value: v.value,
              color: v.color,
              price: v.price ? parseFloat(v.price) : null,
              image: v.image || null,
            }))
        : [],
    };

    if (videoUrl.trim()) {
      productData.video_url = videoUrl.trim();
    }

    if (images.length > 0 && typeof images[0] === "string" && images[0].trim() !== "") {
      productData.image = images[0];
    }

    try {
      const response = await fetch(
        isEdit ? `${getApiUrl()}/api/admin/products/` + currentSlug : `${getApiUrl()}/api/admin/products`,
        {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(productData)
        }
      );
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || result.error || (isEdit ? 'Failed to update product' : 'Failed to create product'));
      }
      triggerRevalidate(['/', '/shop', '/products', '/category']);
      router.push("/superadmin/products");
    } catch (error) {
      console.error(isEdit ? "Error updating product:" : "Error creating product:", error);
      const msg = error instanceof Error ? error.message : "Unknown error";
      setErrorModal({
        show: true,
        title: isEdit ? "Update Failed" : "Create Failed",
        message: msg.includes("sku") || msg.includes("SKU")
          ? "This SKU is already in use by another product. Please use a different SKU."
          : msg
      });
    } finally {
      setSaving(false);
    }
  };



  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isEdit ? "Edit Product" : "Add New Product"}</h1>
          <p className="text-sm text-slate-500 mt-1">{isEdit ? "Update product details" : "Create a new product"}</p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/superadmin/products"
            className="min-h-11 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="min-h-11 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? (isEdit ? "Updating..." : "Creating...") : (isEdit ? "Update Product" : "Create Product")}
          </button>
        </div>
      </div>

      <div className="max-w-4xl space-y-6">
        {/* 1. Product Name */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">Product Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") })}
            className="w-full px-4 py-2 border border-slate-200 rounded-lg"
            required
          />
          <p className="text-xs text-slate-400 mt-2">URL: /{formData.slug || "auto-generates"}</p>
        </div>

        {/* 2. Product Images & Videos */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <label className="block text-sm font-medium text-slate-700 mb-3">Product Images & Videos</label>
          <p className="text-xs text-slate-400 mb-4">Add up to {MAX_IMAGES} images. The first image will be used as the cover photo.</p>

          <input
            type="file"
            ref={fileInputRef}
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          {images.length > 0 ? (
            <div className="flex gap-3 flex-wrap mb-4">
              {images.map((url, idx) => (
                <div
                  key={idx}
                  draggable
                  onDragStart={(e) => handleDragStart(e, idx)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, idx)}
                  onDragEnd={handleDragEnd}
                  className={`relative w-24 h-24 rounded-lg overflow-hidden bg-slate-100 group cursor-grab active:cursor-grabbing border-2 ${
                    dragIndex === idx ? "border-indigo-500 opacity-50" : "border-transparent"
                  }`}
                >
                  <img src={url} alt={"Product " + (idx + 1)} className="w-full h-full object-cover" />
                  {idx === 0 && (
                    <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-indigo-600 text-white text-[10px] rounded font-semibold">
                      Cover
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full bg-red-500 text-xs text-white opacity-100 transition-opacity hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    ×
                  </button>
                  <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
              {images.length < MAX_IMAGES && (
                <button
                  type="button"
                  onClick={() => setShowMediaPicker(true)}
                  className="w-24 h-24 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center hover:border-indigo-400 bg-slate-50 transition-colors"
                >
                  <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              )}
            </div>
          ) : (
            <div
              onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; }}
              onDrop={handleFileDrop}
              onClick={() => setShowMediaPicker(true)}
              className="w-full h-40 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center cursor-pointer hover:border-indigo-400 bg-slate-50 transition-colors mb-4"
            >
              <div className="text-center px-4">
                <svg className="w-10 h-10 text-slate-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-sm text-slate-500">Drag & drop images here or click to upload</p>
                <p className="text-xs text-slate-400 mt-1">JPG, PNG or WebP • Max 10MB each</p>
                {uploading && (
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-indigo-600">Uploading...</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 text-sm">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <button
              type="button"
              onClick={() => setShowMediaPicker(true)}
              className="text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Add from Media Center
            </button>
            <span className="text-slate-300">|</span>
            <span className="text-slate-400">{images.length}/{MAX_IMAGES} images</span>
          </div>

          {/* Video Section */}
          <div className="mt-5 pt-4 border-t border-slate-200">
            <label className="block text-sm font-medium text-slate-700 mb-3">Product Video</label>

            {/* Tabs */}
            <div className="flex gap-1 mb-4 bg-slate-100 p-1 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setVideoTab('youtube')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  videoTab === 'youtube'
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                YouTube Link
              </button>
              <button
                type="button"
                onClick={() => setVideoTab('upload')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  videoTab === 'upload'
                    ? 'bg-white text-slate-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Upload Video
              </button>
            </div>

            {videoTab === 'youtube' ? (
              <div>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm"
                />
                <p className="text-xs text-slate-400 mt-2">Paste a YouTube video URL to embed it on the product page.</p>
                {videoUrl && (
                  <div className="mt-3 aspect-video bg-slate-100 rounded-lg overflow-hidden">
                    <iframe
                      width="100%"
                      height="100%"
                      src={videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')
                        ? `https://www.youtube.com/embed/${videoUrl.includes('v=') ? videoUrl.split('v=')[1]?.split('&')[0] : videoUrl.split('/').pop()?.split('?')[0]}`
                        : videoUrl}
                      title="Product video preview"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div>
                {videoUrl && !videoUrl.includes('youtube') && !videoUrl.includes('youtu.be') ? (
                  <div className="mb-3">
                    <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden relative group">
                      <video
                        src={videoUrl}
                        controls
                        className="w-full h-full"
                      />
                      <button
                        type="button"
                        onClick={() => setVideoUrl('')}
                        className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-red-500 text-white opacity-100 transition-opacity hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-2 truncate">{videoUrl}</p>
                  </div>
                ) : (
                  <label className="flex flex-col items-center gap-3 p-8 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-indigo-400 hover:bg-slate-50 transition-colors">
                    <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <div className="text-center">
                      <span className="text-sm text-slate-600 font-medium">Click to upload video</span>
                      <p className="text-xs text-slate-400 mt-1">MP4, WebM, MOV • Max 50MB</p>
                    </div>
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      disabled={videoUploading}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setVideoUploading(true);
                        try {
                          const formData = new FormData();
                          formData.append('files[]', file);
                          const result = await adminApi.postFormData<{ url?: string }[]>('/admin/media/multiple', formData);
                          const urls = (Array.isArray(result) ? result : []).map((item) => item.url).filter((url): url is string => Boolean(url));
                          if (urls.length > 0) {
                            setVideoUrl(urls[0]);
                          }
                        } catch (error) {
                          console.error('Video upload failed:', error);
                          alert('Failed to upload video. Please try again.');
                        } finally {
                          setVideoUploading(false);
                        }
                      }}
                    />
                  </label>
                )}
                {videoUploading && (
                  <div className="flex items-center justify-center gap-2 mt-3">
                    <svg className="w-5 h-5 animate-spin text-indigo-600" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.216A8 8 0 0120 12h4c0 6.627-5.373 12-12 12v-4z" />
                    </svg>
                    <span className="text-sm text-indigo-600">Uploading video...</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 3. Category */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <label className="block text-sm font-medium text-slate-700 mb-3">Category</label>

          {formData.category_id && selectedCategoryPath.length > 0 && (
            <div className="flex items-center gap-1.5 mb-3 px-3 py-2 bg-indigo-50 border border-indigo-200 rounded-lg">
              <svg className="w-4 h-4 text-indigo-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm text-indigo-700 font-medium">
                {selectedCategoryPath.map(c => c.name).join(" > ")}
              </span>
              <button
                type="button"
                onClick={() => { setFormData(prev => ({ ...prev, category_id: null })); setColorVariants([]); }}
                className="ml-auto text-indigo-400 hover:text-indigo-600"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          <div className="relative mb-3">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              onFocus={() => { setBrowseParentId(null); setBrowseHistory([]); }}
              placeholder="Search or browse categories..."
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm"
            />
          </div>

          {!categorySearch && (
            <div className="mb-3">
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                {browseHistory.length > 0 && (
                  <button type="button" onClick={handleBrowseBack} className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back
                  </button>
                )}
                {browseHistory.length > 0 && <span className="text-slate-300">|</span>}
                <button type="button" onClick={handleBrowseReset} className="text-indigo-600 hover:text-indigo-700 font-medium">
                  All Categories
                </button>
                {browseHistory.map((item) => (
                  <span key={item.id} className="flex items-center gap-1">
                    <span className="text-slate-300">&gt;</span>
                    <span className="text-slate-600">{item.name}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {categorySearch ? (
            <div className="max-h-60 overflow-y-auto space-y-1">
              {displayedCategories.map(category => (
                <div key={category.id}>
                  <button
                    type="button"
                    onClick={() => handleCategoryBrowse(category)}
                    className="w-full flex items-center justify-between px-3 py-2 hover:bg-slate-50 rounded-lg text-sm text-slate-700"
                  >
                    <span>{category.name}</span>
                    {category.subcategories.length > 0 && (
                      <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                  </button>
                  {category.subcategories.map(sub => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => handleCategoryBrowse(sub)}
                      className="w-full flex items-center justify-between px-3 py-2 pl-8 hover:bg-slate-50 rounded-lg text-sm text-slate-600"
                    >
                      <span>{sub.name}</span>
                      {categoryList.filter(c => c.parent_id === sub.id).length > 0 && (
                        <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              ))}
              {displayedCategories.length === 0 && (
                <p className="text-sm text-slate-400 py-4 text-center">No categories found</p>
              )}
            </div>
          ) : (
            <div className="max-h-60 overflow-y-auto space-y-1">
              {currentCategories.map(cat => {
                const hasChildren = categoryList.some(c => c.parent_id === cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => hasChildren ? handleCategoryBrowse(cat) : handleCategorySelect(cat.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      formData.category_id === cat.id
                        ? "bg-indigo-50 text-indigo-700 font-medium"
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {hasChildren && (
                        <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                        </svg>
                      )}
                      {!hasChildren && (
                        <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                      )}
                      <span>{cat.name}</span>
                    </div>
                    {hasChildren && (
                      <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                  </button>
                );
              })}
              {currentCategories.length === 0 && (
                <p className="text-sm text-slate-400 py-4 text-center">No categories found</p>
              )}
            </div>
          )}
        </div>

        {/* 4. Color variants (own price + image per color) */}
        {formData.category_id && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium text-slate-700">Colors</h2>
              <span className="text-xs text-slate-400">
                {colorVariants.length} color{colorVariants.length === 1 ? "" : "s"}
              </span>
            </div>
            {!colorAttribute ? (
              <p className="text-sm text-slate-400 py-2">
                No color field configured for this category. Add it in <span className="font-medium text-slate-600">Categories → Color</span>.
              </p>
            ) : (
              <ColorVariantsEditor
                variants={colorVariants}
                palette={colorAttribute.values || []}
                onChange={setColorVariants}
              />
            )}
          </div>
        )}

        {/* 5. Highlight (short description) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">Highlight</label>
          <TiptapEditor
            content={formData.description}
            onChange={(value) => setFormData({ ...formData, description: value })}
            placeholder="Type or paste text - it will be saved as a bullet list..."
            listOnly
          />
        </div>

        {/* 7. SKU */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">SKU</label>
          <input
            type="text"
            value={formData.sku}
            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
            className="w-full px-4 py-2 border border-slate-200 rounded-lg"
            required
          />
        </div>

        {/* 8. Pricing & Stock */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Pricing & Stock</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Price (Rs)</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                min="0"
                step="0.01"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Sale Price (Rs)</label>
              <input
                type="number"
                value={formData.sale_price}
                onChange={(e) => setFormData({ ...formData, sale_price: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                min="0"
                step="0.01"
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Stock</label>
              <input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                min="0"
                required
              />
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">Product Status</label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <p className="text-xs text-slate-400 mt-2">
            Active products are visible on the frontend. Inactive products are hidden.
          </p>
        </div>

        {/* 8. Description (long description) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
          <TiptapEditor
            content={formData.long_description}
            onChange={(value) => setFormData({ ...formData, long_description: value })}
            placeholder="Enter description..."
          />
        </div>
      </div>

      <MediaPicker
        isOpen={showMediaPicker}
        onClose={() => setShowMediaPicker(false)}
        onSelect={(url) => {
          if (images.length < MAX_IMAGES) setImages(prev => [...prev, url]);
        }}
        multiple
        onSelectMultiple={handleMediaSelectMultiple}
      />

      {/* Error Modal */}
      {errorModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
          <div className="bg-white rounded-2xl w-full max-h-[90vh] max-w-md overflow-y-auto p-6 shadow-2xl">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-2">{errorModal.title}</h3>
              <p className="text-slate-500 mb-6">{errorModal.message}</p>
              <button
                onClick={() => setErrorModal({ show: false, title: "", message: "" })}
                className="px-6 py-3 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
