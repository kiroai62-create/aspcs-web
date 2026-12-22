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
  Heading1,
  Heading2,
  Heading3,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo,
  Redo,
  Eye,
  FileCode,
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
  minHeight = "400px",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"visual" | "html">("visual");
  const [htmlSource, setHtmlSource] = useState(value);

  useEffect(() => {
    if (editorRef.current && mode === "visual" && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value, mode]);

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    updateContent();
  };

  const updateContent = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      setHtmlSource(html);
      onChange(html);
    }
  };

  const insertLink = () => {
    const url = prompt("Enter URL:");
    if (url) execCommand("createLink", url);
  };

  const insertImage = () => {
    const url = prompt("Enter image URL:");
    if (url) execCommand("insertImage", url);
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
    setHtmlSource(e.target.value);
    onChange(e.target.value);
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
      className="rounded-lg p-2 text-brand-slate transition-colors hover:bg-white/5 hover:text-white"
    >
      <Icon size={16} />
    </button>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-white/10 bg-white/5 p-2">
        <ToolButton onClick={() => execCommand("undo")} icon={Undo} title="Undo" />
        <ToolButton onClick={() => execCommand("redo")} icon={Redo} title="Redo" />

        <div className="mx-2 h-6 w-px bg-white/10" />

        <ToolButton
          onClick={() => execCommand("formatBlock", "<h1>")}
          icon={Heading1}
          title="Heading 1"
        />
        <ToolButton
          onClick={() => execCommand("formatBlock", "<h2>")}
          icon={Heading2}
          title="Heading 2"
        />
        <ToolButton
          onClick={() => execCommand("formatBlock", "<h3>")}
          icon={Heading3}
          title="Heading 3"
        />

        <div className="mx-2 h-6 w-px bg-white/10" />

        <ToolButton onClick={() => execCommand("bold")} icon={Bold} title="Bold" />
        <ToolButton onClick={() => execCommand("italic")} icon={Italic} title="Italic" />
        <ToolButton onClick={() => execCommand("underline")} icon={Underline} title="Underline" />

        <div className="mx-2 h-6 w-px bg-white/10" />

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

        <div className="mx-2 h-6 w-px bg-white/10" />

        <ToolButton onClick={() => execCommand("justifyLeft")} icon={AlignLeft} title="Align Left" />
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

        <div className="mx-2 h-6 w-px bg-white/10" />

        <ToolButton onClick={insertLink} icon={Link2} title="Insert Link" />
        <ToolButton onClick={insertImage} icon={ImageIcon} title="Insert Image" />
        <ToolButton
          onClick={() => execCommand("formatBlock", "<pre>")}
          icon={Code}
          title="Code Block"
        />
        <ToolButton
          onClick={() => execCommand("formatBlock", "<blockquote>")}
          icon={Quote}
          title="Quote"
        />

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMode}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-brand-slate transition-colors hover:bg-white/5 hover:text-white"
          >
            {mode === "visual" ? (
              <>
                <FileCode size={14} /> HTML
              </>
            ) : (
              <>
                <Eye size={14} /> Visual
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
          className="prose prose-invert max-w-none overflow-auto p-4 text-sm text-white outline-none"
          style={{ minHeight }}
          suppressContentEditableWarning
          data-placeholder={placeholder}
        />
      ) : (
        <textarea
          value={htmlSource}
          onChange={handleHtmlChange}
          className="w-full resize-none bg-transparent p-4 font-mono text-xs text-white outline-none"
          style={{ minHeight }}
          spellCheck={false}
        />
      )}

      <style jsx>{`
        [contenteditable][data-placeholder]:empty:before {
          content: attr(data-placeholder);
          color: rgba(255, 255, 255, 0.3);
          cursor: text;
        }
        .prose {
          color: white;
        }
        .prose h1 {
          font-size: 2em;
          font-weight: bold;
          margin: 0.5em 0;
        }
        .prose h2 {
          font-size: 1.5em;
          font-weight: bold;
          margin: 0.5em 0;
        }
        .prose h3 {
          font-size: 1.25em;
          font-weight: bold;
          margin: 0.5em 0;
        }
        .prose p {
          margin: 0.75em 0;
        }
        .prose ul,
        .prose ol {
          margin: 0.75em 0;
          padding-left: 2em;
        }
        .prose li {
          margin: 0.25em 0;
        }
        .prose a {
          color: #d4af37;
          text-decoration: underline;
        }
        .prose img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 1em 0;
        }
        .prose blockquote {
          border-left: 3px solid #d4af37;
          padding-left: 1em;
          margin: 1em 0;
          color: rgba(255, 255, 255, 0.7);
        }
        .prose pre {
          background: rgba(255, 255, 255, 0.05);
          padding: 1em;
          border-radius: 8px;
          overflow-x: auto;
          margin: 1em 0;
        }
        .prose code {
          background: rgba(255, 255, 255, 0.1);
          padding: 0.2em 0.4em;
          border-radius: 4px;
          font-family: monospace;
        }
      `}</style>
    </div>
  );
}
