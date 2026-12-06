"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { adminApi } from "@/lib/admin-api";

interface MediaItem {
  id: number;
  name: string;
  file_name: string;
  mime_type: string;
  extension: string;
  size: number;
  url: string;
  thumbnail: string;
  created_at: string;
}

interface MediaResponse {
  data?: MediaItem[];
  total?: number;
  last_page?: number;
}

interface MediaPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  multiple?: boolean;
  onSelectMultiple?: (urls: string[]) => void;
  title?: string;
}

export function MediaPicker({ isOpen, onClose, onSelect, multiple, onSelectMultiple, title = "Select Media" }: MediaPickerProps) {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("image");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedIds(new Set());
    setCurrentPage(1);
    setSearchTerm("");
    fetchMedia();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {
        page: currentPage.toString(),
        per_page: "49",
      };
      if (searchTerm) params.search = searchTerm;
      if (filterType !== "all") params.type = filterType;

      const res = await adminApi.get<MediaResponse | MediaItem[]>("/admin/media", params);

      let items: MediaItem[] = [];
      let total = 0;
      let lastPage = 1;

      if (!Array.isArray(res) && res.data && Array.isArray(res.data)) {
        items = res.data;
        total = res.total || res.data.length;
        lastPage = res.last_page || 1;
      } else if (Array.isArray(res)) {
        items = res;
        total = res.length;
        lastPage = 1;
      }

      setMedia(Array.isArray(items) ? items : []);
      setTotalPages(lastPage);
      setTotalItems(total);
    } catch (error) {
      console.error("Error fetching media:", error);
      setMedia([]);
      setTotalPages(1);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, filterType, currentPage]);

  useEffect(() => {
    if (!isOpen) return;
    fetchMedia();
  }, [isOpen, searchTerm, filterType, currentPage, fetchMedia]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append("files[]", files[i]);
      }

      await adminApi.postFormData("/admin/media/multiple", formData);
      fetchMedia();
    } catch (error) {
      console.error("Error uploading:", error);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files[]", file));
      await adminApi.postFormData("/admin/media/multiple", formData);
      fetchMedia();
    } catch (error) {
      console.error("Error uploading:", error);
    } finally {
      setUploading(false);
    }
  };

  const handleSelect = (item: MediaItem) => {
    handleSelectSingle(item);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const toggleSelection = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectMultiple = () => {
    const urls = media.filter(m => selectedIds.has(m.id)).map(m => m.url);
    if (urls.length > 0 && onSelectMultiple) {
      onSelectMultiple(urls);
    }
    onClose();
  };

  const handleSelectSingle = (item: MediaItem) => {
    if (multiple) {
      toggleSelection(item.id);
    } else {
      onSelect(item.url);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
      <div className="flex max-h-[90vh] w-[min(90vw,64rem)] flex-col overflow-hidden rounded-2xl bg-white">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
          <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-slate-100">
            <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search media..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setFilterType("image")}
                className={`min-h-11 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  filterType === "image"
                    ? "bg-white text-slate-800 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Images
              </button>
              <button
                type="button"
                onClick={() => setFilterType("video")}
                className={`min-h-11 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  filterType === "video"
                    ? "bg-white text-slate-800 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Videos
              </button>
              <button
                type="button"
                onClick={() => setFilterType("audio")}
                className={`min-h-11 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  filterType === "audio"
                    ? "bg-white text-slate-800 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Audio
              </button>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              multiple
              accept="image/*,video/*,audio/*"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 min-h-11 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 text-sm font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </div>

        {/* Media Grid */}
        <div
          className="flex-1 overflow-y-auto p-4 bg-slate-50/80"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
        >
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : media.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-slate-500">No media found. Upload some files to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 lg:grid-cols-7 md:grid-cols-5 lg:grid-cols-7 gap-3">
                {media.map((item) => {
                const isSelected = selectedIds.has(item.id);
                return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className={`group relative aspect-square bg-slate-100 rounded-xl overflow-hidden border-2 transition-all ${
                    multiple && isSelected
                      ? 'border-indigo-500 ring-2 ring-indigo-500/30'
                      : 'border-transparent hover:border-indigo-500'
                  }`}
                >
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt={item.file_name || item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.classList.add('hidden');
                        const placeholder = target.parentElement?.querySelector('.placeholder');
                        if (placeholder) placeholder.classList.remove('hidden');
                      }}
                    />
                  ) : item.mime_type?.startsWith("image/") ? (
                    <img
                      src={item.url}
                      alt={item.file_name || item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.classList.add('hidden');
                        const placeholder = target.parentElement?.querySelector('.placeholder');
                        if (placeholder) placeholder.classList.remove('hidden');
                      }}
                    />
                  ) : item.mime_type?.startsWith("video/") ? (
                    <video
                      src={item.url}
                      className="w-full h-full object-cover"
                      preload="metadata"
                    />
                  ) : null}
                  <div className={`placeholder ${item.thumbnail || item.mime_type?.startsWith("image/") || item.mime_type?.startsWith("video/") ? 'hidden' : ''} absolute inset-0 flex flex-col items-center justify-center bg-slate-700`}>
                    {item.mime_type?.startsWith("audio/") ? (
                      <>
                        <svg className="w-10 h-10 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                        </svg>
                        <p className="text-white/70 text-[10px] mt-1">{item.extension?.toUpperCase()}</p>
                      </>
                    ) : (
                      <svg className="w-10 h-10 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    )}
                  </div>
                  {multiple && isSelected && (
                    <div className="absolute top-2 left-2 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                  <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-xs truncate">{item.file_name || item.name}</p>
                    <p className="text-white/70 text-[10px]">{formatSize(item.size)}</p>
                  </div>
                </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4">
          <p className="text-sm text-slate-500">{totalItems} files</p>
          
          <div className="flex flex-wrap items-center justify-center gap-2">
            {totalPages > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="inline-flex items-center gap-1 min-h-11 px-4 py-2 bg-[var(--primary)] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Prev
                </button>
                {(() => {
                  const maxButtons = 5;
                  let pages: (number | "ellipsis")[] = [];
                  if (totalPages <= maxButtons + 2) {
                    pages = Array.from({ length: totalPages }, (_, i) => i + 1);
                  } else if (currentPage <= 3) {
                    pages = [1, 2, 3, 4, 5, "ellipsis", totalPages];
                  } else if (currentPage >= totalPages - 2) {
                    pages = [1, "ellipsis", totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
                  } else {
                    pages = [1, "ellipsis", currentPage - 1, currentPage, currentPage + 1, "ellipsis", totalPages];
                  }
                  return pages.map((p, i) =>
                    p === "ellipsis" ? (
                      <span key={`ellipsis-${i}`} className="w-9 h-9 flex items-center justify-center text-sm text-slate-400">…</span>
                    ) : (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setCurrentPage(p)}
                        className={`h-11 w-11 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === p
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                  >
                    {p}
                  </button>
                    )
                  );
                })()}
                <button
                  type="button"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="inline-flex items-center gap-1 min-h-11 px-4 py-2 bg-[var(--primary)] text-white rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
                >
                  Next
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}

            {multiple ? (
              <button
                type="button"
                onClick={handleSelectMultiple}
                disabled={selectedIds.size === 0}
                className="min-h-11 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 text-sm font-medium"
              >
                Select ({selectedIds.size}) image{selectedIds.size !== 1 ? 's' : ''}
              </button>
            ) : null}
            
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 px-4 py-2 border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 text-sm font-medium"
            >
              {multiple ? 'Cancel' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
