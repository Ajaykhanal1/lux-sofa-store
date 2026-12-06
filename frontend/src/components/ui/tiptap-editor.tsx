"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { CustomImage } from './tiptap-image-extension';
import { useEffect, useState, useRef } from 'react';
import { MediaPicker } from '@/components/admin/media-picker';
import { toUnorderedList } from '@/lib/html';

const EDITOR_STYLES = `
  .tiptap-editor h1 { font-size: 32px; line-height: 1.2; margin-bottom: 16px; font-family: inherit; color: #000000; font-weight: 700; }
  .tiptap-editor h2 { font-size: 24px; line-height: 1.3; margin-bottom: 12px; font-family: inherit; color: #000000; font-weight: 700; }
  .tiptap-editor h3 { font-size: 20px; line-height: 1.4; margin-bottom: 8px; font-family: inherit; color: #000000; font-weight: 600; }
  .tiptap-editor h4 { font-size: 18px; line-height: 1.4; margin-bottom: 8px; font-family: inherit; color: #000000; font-weight: 600; }
  .tiptap-editor h5 { font-size: 16px; line-height: 1.4; margin-bottom: 6px; font-family: inherit; color: #000000; font-weight: 500; }
  .tiptap-editor h6 { font-size: 14px; line-height: 1.4; margin-bottom: 4px; font-family: inherit; color: #000000; font-weight: 500; }
  .tiptap-editor p { font-size: 16px; line-height: 1.6; margin-bottom: 16px; font-family: inherit; color: #000000; font-weight: 400; }
  .tiptap-editor ul, .tiptap-editor ol { line-height: 1.6; padding-left: 1em; margin-bottom: 15px; }
  .tiptap-editor li { line-height: 1.6; }
  .tiptap-editor li p { margin-bottom: 0; }
  .tiptap-editor ul li::marker, .tiptap-editor ol li::marker { color: #000000 !important; }
`;

interface TiptapEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
  listOnly?: boolean;
}

export function TiptapEditor({ content, onChange, placeholder = "Start writing...", listOnly = false }: TiptapEditorProps) {
  const [mounted, setMounted] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const lastEmitted = useRef<string>("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let styleEl = document.getElementById('tiptap-typography-styles') as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'tiptap-typography-styles';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = EDITOR_STYLES;
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
        },
      }),
      CustomImage.configure({
        inline: true,
        allowBase64: true,
      }),
      ...(listOnly ? [] : []),
    ],
    content: content || (listOnly ? "<ul><li></li></ul>" : ""),
    onUpdate: ({ editor }) => {
      const html = listOnly ? toUnorderedList(editor.getHTML()) : editor.getHTML();
      lastEmitted.current = html;
      onChange(html);
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-xl focus:outline-none min-h-[200px] p-4',
      },
      transformPastedHTML: (html) => (listOnly ? toUnorderedList(html) : html),
    },
    immediatelyRender: false, // Fix SSR issue
  });

  // Update editor content when prop changes (for initial load)
  useEffect(() => {
    if (!editor) return;
    if (content === lastEmitted.current) return;
    lastEmitted.current = "";
    const target = listOnly ? toUnorderedList(content || "") : (content || "");
    if (target !== editor.getHTML()) {
      editor.commands.setContent(target, { emitUpdate: false });
    }
  }, [content, editor, listOnly]);

  if (!mounted) {
    return <div className="border rounded-lg p-4 min-h-[200px] bg-slate-50 animate-pulse" />;
  }

  if (!editor) {
    return <div className="border rounded-lg p-4 min-h-[200px] bg-slate-50 animate-pulse" />;
  }

  return (
    <div className="tiptap-editor border rounded-lg overflow-hidden bg-white">
      {/* Toolbar */}
      <div className="border-b bg-slate-50 p-2 flex flex-wrap gap-1">
        {listOnly ? (
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
              editor.isActive('bulletList')
                ? 'bg-indigo-100 text-indigo-700'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            • Bullet List
          </button>
        ) : (
          <>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
            editor.isActive('bold') 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          Bold
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
            editor.isActive('italic') 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          Italic
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
            editor.isActive('strike') 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          Strike
        </button>
        
        <div className="w-px h-6 bg-slate-300 mx-1" />
        
        <button
          type="button"
          onClick={() => editor.chain().focus().setParagraph().run()}
          className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
            editor.isActive('paragraph') 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          Paragraph
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
            editor.isActive('heading', { level: 1 }) 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          H1
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
            editor.isActive('heading', { level: 2 }) 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
            editor.isActive('heading', { level: 3 }) 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
          >
           H3
         </button>
         <button
           type="button"
           onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
           className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
             editor.isActive('heading', { level: 4 }) 
               ? 'bg-indigo-100 text-indigo-700' 
               : 'bg-white text-slate-700 hover:bg-slate-100'
           }`}
         >
           H4
         </button>
         <button
           type="button"
           onClick={() => editor.chain().focus().toggleHeading({ level: 5 }).run()}
           className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
             editor.isActive('heading', { level: 5 }) 
               ? 'bg-indigo-100 text-indigo-700' 
               : 'bg-white text-slate-700 hover:bg-slate-100'
           }`}
         >
           H5
         </button>
         <button
           type="button"
           onClick={() => editor.chain().focus().toggleHeading({ level: 6 }).run()}
           className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
             editor.isActive('heading', { level: 6 }) 
               ? 'bg-indigo-100 text-indigo-700' 
               : 'bg-white text-slate-700 hover:bg-slate-100'
           }`}
         >
           H6
         </button>
         
         <div className="w-px h-6 bg-slate-300 mx-1" />
         
         <button
           type="button"
           onClick={() => setShowMediaPicker(true)}
           className="min-h-11 px-3 py-2 rounded text-sm font-medium bg-white text-slate-700 hover:bg-slate-100 transition-colors"
         >
           🖼️ Image
         </button>
         
         {showMediaPicker && (
           <MediaPicker
             isOpen={showMediaPicker}
             onClose={() => setShowMediaPicker(false)}
              onSelect={(url: string) => {
                editor.chain().focus().insertContent(`<img src="${url}" />`).run();
                setShowMediaPicker(false);
              }}
           />
         )}
         
         <div className="w-px h-6 bg-slate-300 mx-1" />
         
         <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
            editor.isActive('bulletList') 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          • Bullet List
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
            editor.isActive('orderedList') 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          1. Numbered List
        </button>
        
        <div className="w-px h-6 bg-slate-300 mx-1" />
        
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`min-h-11 px-3 py-2 rounded text-sm font-medium transition-colors ${
            editor.isActive('blockquote') 
              ? 'bg-indigo-100 text-indigo-700' 
              : 'bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          Quote
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className="min-h-11 px-3 py-2 rounded text-sm font-medium bg-white text-slate-700 hover:bg-slate-100 transition-colors"
        >
          ― HR
        </button>
          </>
        )}
      </div>

      {/* Editor Content */}
      <EditorContent editor={editor} />
    </div>
  );
}
