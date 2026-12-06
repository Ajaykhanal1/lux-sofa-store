import { sanitizeRichText } from "@/lib/rich-text";

interface RichTextContentProps {
  html: string;
  className?: string;
  wideImages?: boolean;
}

const BASE_STYLES = `
  .rich-text-content h1 { font-size: 32px; line-height: 1.2; margin-bottom: 16px; font-family: inherit; color: #000000; font-weight: 700; }
  .rich-text-content h2 { font-size: 24px; line-height: 1.3; margin-bottom: 12px; font-family: inherit; color: #000000; font-weight: 700; }
  .rich-text-content h3 { font-size: 20px; line-height: 1.4; margin-bottom: 8px; font-family: inherit; color: #000000; font-weight: 600; }
  .rich-text-content h4 { font-size: 18px; line-height: 1.4; margin-bottom: 8px; font-family: inherit; color: #000000; font-weight: 600; }
  .rich-text-content h5 { font-size: 16px; line-height: 1.4; margin-bottom: 6px; font-family: inherit; color: #000000; font-weight: 500; }
  .rich-text-content h6 { font-size: 14px; line-height: 1.4; margin-bottom: 4px; font-family: inherit; color: #000000; font-weight: 500; }
  .rich-text-content p { font-size: 16px; line-height: 1.6; margin-bottom: 16px; font-family: inherit; color: #000000; font-weight: 400; }
  .rich-text-content ul, .rich-text-content ol { line-height: 1.6; padding-left: 1em; margin-bottom: 15px; }
  .rich-text-content li { line-height: 1.6; }
  .rich-text-content li p { margin-bottom: 0; }
  .rich-text-content { max-width: 100%; overflow-wrap: anywhere; }
  .rich-text-content img { max-width: 100%; height: auto; }
  .rich-text-content table { max-width: 100%; }
`;

const WIDE_IMAGES_STYLES = `
  .rich-text-content img { width: 100%; height: auto; display: block; margin: 1em 0; }
  .rich-text-content { margin-top: -8px; }
  .rich-text-content p { margin-bottom: 8px; }
  .rich-text-content > :first-child { margin-top: 0; }
  .rich-text-content > :last-child { margin-bottom: 0; }
  @media (max-width: 767px) {
    .rich-text-content table,
    .rich-text-content table thead,
    .rich-text-content table tbody,
    .rich-text-content table tr { display: block; width: 100% !important; }
    .rich-text-content table td,
    .rich-text-content table th { display: block; width: 100% !important; box-sizing: border-box; }
    .rich-text-content { column-count: 1 !important; }
    .rich-text-content [style*="width"] { width: 100% !important; max-width: 100% !important; }
  }
`;

export function RichTextContent({ html, className = "", wideImages = false }: RichTextContentProps) {
  const sanitized = sanitizeRichText(html, { wideImages });
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: BASE_STYLES + (wideImages ? WIDE_IMAGES_STYLES : '') }} />
      <div
        className={`rich-text-content ${className}`}
        dangerouslySetInnerHTML={{ __html: sanitized }}
      />
    </>
  );
}