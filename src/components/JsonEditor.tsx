"use client";

import { useRef, useEffect } from "react";

interface JsonEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label: string;
  error?: string;
}

export function JsonEditor({
  value,
  onChange,
  placeholder,
  label,
  error,
}: JsonEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.max(300, textarea.scrollHeight)}px`;
    }
  }, [value]);

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(value);
      onChange(JSON.stringify(parsed, null, 2));
    } catch {
      // Ignore formatting errors
    }
  };

  const handleMinify = () => {
    try {
      const parsed = JSON.parse(value);
      onChange(JSON.stringify(parsed));
    } catch {
      // Ignore errors
    }
  };

  const handleClear = () => {
    onChange("");
  };

  return (
    <div className="flex flex-col gap-2 flex-1 min-w-0">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-[var(--biolum-cyan)] tracking-wide">
          {label}
        </label>
        <div className="flex gap-2">
          <button
            onClick={handleFormat}
            className="px-2 py-1 text-xs rounded bg-[var(--ocean-mid)] hover:bg-[var(--ocean-glow)] text-[var(--foreground)] transition-colors"
            type="button"
          >
            Format
          </button>
          <button
            onClick={handleMinify}
            className="px-2 py-1 text-xs rounded bg-[var(--ocean-mid)] hover:bg-[var(--ocean-glow)] text-[var(--foreground)] transition-colors"
            type="button"
          >
            Minify
          </button>
          <button
            onClick={handleClear}
            className="px-2 py-1 text-xs rounded bg-[var(--ocean-mid)] hover:bg-[var(--coral-pink)]/30 text-[var(--foreground)] transition-colors"
            type="button"
          >
            Clear
          </button>
        </div>
      </div>
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          spellCheck={false}
          className={`
            w-full min-h-[300px] p-4 font-mono text-sm rounded-lg resize-none
            bg-[var(--surface)] border transition-all duration-200
            placeholder:text-[var(--foreground)]/30
            focus:outline-none focus:ring-2 focus:ring-[var(--biolum-cyan)]/50
            ${error
              ? "border-[var(--coral-pink)] focus:border-[var(--coral-pink)]"
              : "border-[var(--border)] focus:border-[var(--biolum-cyan)]"
            }
          `}
        />
        {error && (
          <div className="absolute bottom-2 left-2 right-2 px-2 py-1 text-xs bg-[var(--coral-pink)]/20 border border-[var(--coral-pink)]/40 rounded text-[var(--coral-pink)]">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
