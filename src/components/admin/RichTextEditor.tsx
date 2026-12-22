"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  Image as ImageIcon,
  Code,
  Quote,
  Heading2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  FileCode,
  Eye,
  Type,
  Strikethrough,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Write your blog content here...",
  minHeight = "500px",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"visual" | "html">("visual");
  const [htmlSource, setHtmlSource] = useState(value);

  useEffect(() => {
    if (editorRef.current && mode === "visual") {
      if (editorRef.current.innerHTML !== value && value !== htmlSource) {
        editorRef.current.innerHTML = value || "";
      }
    }
  }, [value, mode, htmlSource]);

  const execCommand = (command: string, val?: string) => {
    if (mode !== "visual") return;
    document.execCommand(command, false, val);
    updateContent();
    editorRef.current?.focus();
  };

  const updateContent = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      if (html === "<br>" || html === "") {
        setHtmlSource("");
        onChange("");
      } else {
        setHtmlSource(html);
        onChange(html);
      }
    }
  };

  const insertLink = () => {
    const url = prompt("Enter URL:");
    if (url) {
      const selection = window.getSelection();
      if (selection && selection.toString()) {
        execCommand("createLink", url);
      } else {
        const text = prompt("Enter link text:");
        if (text) {
          document.execCommand("insertHTML", false, `<a href="${url}" target="_blank">${text}</a>`);
          updateContent();
        }
      }
    }
  };

  const insertImage = () => {
    const url = prompt("Enter image URL:");
    if (url) {
      document.execCommand(
        "insertHTML",
        false,
        `<img src="${url}" alt="Blog image" style="max-width: 100%; height: auto; border-radius: 8px; margin: 1em 0;" />`
      );
      updateContent();
    }
  };

  const toggleMode = () => {
    if (mode === "visual") {
      setHtmlSource(editorRef.current?.innerHTML || "");
      setMode("html");
    } else {
      if (editorRef.current) {
        editorRef.current.innerHTML = htmlSource;
      }
      onChange(htmlSource);
      setMode("visual");
    }
  };

  const handleHtmlChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setHtmlSource(val);
    onChange(val);
  };

  const ToolButton = ({
    onClick,
    icon: Icon,
    title,
  }: {
    onClick: () => void;
    icon: React.ElementType;
    title: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="flex h-8 w-8 items-center justify-center rounded-lg text-brand-slate transition-all hover:bg-white/10 hover:text-white active:scale-95"
    >
      <Icon size={16} strokeWidth={2} />
    </button>
  );

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-white/10 bg-brand-black/50 p-2">
        {/* Text Formatting */}
        <ToolButton onClick={() => execCommand("bold")} icon={Bold} title="Bold (Ctrl+B)" />
        <ToolButton onClick={() => execCommand("italic")} icon={Italic} title="Italic (Ctrl+I)" />
        <ToolButton
          onClick={() => execCommand("underline")}
          icon={Underline}
          title="Underline (Ctrl+U)"
        />
        <ToolButton
          onClick={() => execCommand("strikeThrough")}
          icon={Strikethrough}
          title="Strikethrough"
        />

        <div className="mx-1 h-6 w-px bg-white/10" />

        {/* Headings */}
        <ToolButton
          onClick={() => execCommand("formatBlock", "<p>")}
          icon={Type}
          title="Paragraph"
        />
        <ToolButton
          onClick={() => execCommand("formatBlock", "<h2>")}
          icon={Heading2}
          title="Heading"
        />

        <div className="mx-1 h-6 w-px bg-white/10" />

        {/* Lists */}
        <ToolButton
          onClick={() => execCommand("insertUnorderedList")}
          icon={List}
          title="Bullet List"
        />
        <ToolButton
          onClick={() => execCommand("insertOrderedList")}
          icon={ListOrdered}
          title="Numbered List"
        />

        <div className="mx-1 h-6 w-px bg-white/10" />

        {/* Alignment */}
        <ToolButton
          onClick={() => execCommand("justifyLeft")}
          icon={AlignLeft}
          title="Align Left"
        />
        <ToolButton
          onClick={() => execCommand("justifyCenter")}
          icon={AlignCenter}
          title="Align Center"
        />
        <ToolButton
          onClick={() => execCommand("justifyRight")}
          icon={AlignRight}
          title="Align Right"
        />

        <div className="mx-1 h-6 w-px bg-white/10" />

        {/* Media & Links */}
        <ToolButton onClick={insertLink} icon={Link2} title="Insert Link" />
        <ToolButton onClick={insertImage} icon={ImageIcon} title="Insert Image" />
        <ToolButton
          onClick={() => execCommand("formatBlock", "<blockquote>")}
          icon={Quote}
          title="Quote"
        />
        <ToolButton
          onClick={() => execCommand("formatBlock", "<pre>")}
          icon={Code}
          title="Code Block"
        />

        {/* Mode Toggle */}
        <div className="ml-auto">
          <button
            type="button"
            onClick={toggleMode}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-brand-slate transition-all hover:border-brand-gold/30 hover:text-white"
          >
            {mode === "visual" ? (
              <>
                <FileCode size={13} />
                HTML
              </>
            ) : (
              <>
                <Eye size={13} />
                Visual
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor Area */}
      {mode === "visual" ? (
        <div
          ref={editorRef}
          contentEditable
          onInput={updateContent}
          onBlur={updateContent}
          className="prose prose-invert max-w-none overflow-auto p-4 text-sm leading-relaxed text-white outline-none"
          style={{ minHeight }}
          suppressContentEditableWarning
          data-placeholder={placeholder}
        />
      ) : (
        <textarea
          value={htmlSource}
          onChange={handleHtmlChange}
          className="w-full resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-white outline-none"
          style={{ minHeight }}
          spellCheck={false}
        />
      )}

      <style jsx global>{`
        [contenteditable][data-placeholder]:empty:before {
          content: attr(data-placeholder);
          color: rgba(255, 255, 255, 0.25);
          pointer-events: none;
        }
        [contenteditable]:focus {
          outline: none;
        }
        .prose {
          color: rgba(255, 255, 255, 0.9);
        }
        .prose h1 {
          font-size: 2em;
          font-weight: 700;
          margin: 1em 0 0.5em 0;
          color: white;
          line-height: 1.2;
        }
        .prose h2 {
          font-size: 1.6em;
          font-weight: 700;
          margin: 0.9em 0 0.4em 0;
          color: white;
          line-height: 1.3;
        }
        .prose h3 {
          font-size: 1.3em;
          font-weight: 600;
          margin: 0.8em 0 0.4em 0;
          color: white;
          line-height: 1.4;
        }
        .prose p {
          margin: 0.75em 0;
          line-height: 1.7;
        }
        .prose ul,
        .prose ol {
          margin: 1em 0;
          padding-left: 2em;
        }
        .prose li {
          margin: 0.4em 0;
          line-height: 1.6;
        }
        .prose a {
          color: #d4af37;
          text-decoration: underline;
          transition: color 0.2s;
        }
        .prose a:hover {
          color: #f5d978;
        }
        .prose img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 1.5em 0;
        }
        .prose blockquote {
          border-left: 3px solid #d4af37;
          padding-left: 1.2em;
          margin: 1.5em 0;
          font-style: italic;
          color: rgba(255, 255, 255, 0.7);
        }
        .prose pre {
          background: rgba(255, 255, 255, 0.05);
          padding: 1.2em;
          border-radius: 8px;
          overflow-x: auto;
          margin: 1.5em 0;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .prose code {
          background: rgba(255, 255, 255, 0.1);
          padding: 0.2em 0.5em;
          border-radius: 4px;
          font-size: 0.9em;
          font-family: "Courier New", monospace;
        }
        .prose strong {
          font-weight: 600;
          color: white;
        }
        .prose em {
          font-style: italic;
        }
      `}</style>
    </div>
  );
}
