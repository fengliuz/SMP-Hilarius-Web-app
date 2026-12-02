"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

interface CodeBlockProps {
  code: string;
  codeLanguage?: string;
  title?: string;
  caption?: string;
}

export default function CodeBlock({
  code,
  codeLanguage = "text",
  title,
  caption,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        // Fallback for non-HTTPS local LAN origins
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-5 overflow-hidden rounded-2xl border border-[#EADFA8] bg-slate-900 shadow-sm">
      {/* Header Blok Kode */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 bg-slate-800/90 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <Terminal className="h-4 w-4 shrink-0 text-[#FACC15]" />
          {title ? (
            <span className="text-xs font-bold text-slate-100 sm:text-sm">
              {title}
            </span>
          ) : (
            <span className="text-xs font-semibold text-slate-300">
              Contoh Kode
            </span>
          )}
          <span className="rounded-md bg-[#1D4ED8]/80 px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FACC15]">
            {codeLanguage}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-[#FACC15] ${
            copied
              ? "bg-emerald-500 text-slate-950"
              : "bg-[#FACC15] text-[#1E293B] hover:bg-[#EAB308]"
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Salin Kode</span>
            </>
          )}
        </button>
      </div>

      {/* Isi Kode */}
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100 sm:p-5 sm:text-sm">
        <code>{code}</code>
      </pre>

      {/* Keterangan Tambahan */}
      {caption && (
        <div className="border-t border-[#EADFA8] bg-[#F7F3DF] px-4 py-2.5 text-xs font-medium text-[#1E293B]">
          {caption}
        </div>
      )}
    </div>
  );
}
