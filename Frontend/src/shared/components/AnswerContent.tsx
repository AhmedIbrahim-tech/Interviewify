"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Check, Copy } from "lucide-react";

import { CodeTokens } from "./CodeTokens";
import { common } from "@/i18n/ar/common";
import { bidi } from "@/shared/utils/bidi";

export type AnswerContentLang = "en" | "ar";

interface AnswerContentProps {
  /** Raw content (Markdown supported). */
  content: string;
  /** Language for direction and optional styling. */
  lang?: AnswerContentLang;
  /** Optional class for the wrapper. */
  className?: string;
  /** If true, use compact typography (e.g. in table expand). */
  compact?: boolean;
}

function extractCodeText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractCodeText).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return extractCodeText(node.props.children);
  return "";
}

function CopyCodeButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const handleCopy = async () => {
    try {
      setCopyFailed(false);
      if (!navigator.clipboard?.writeText) { setCopyFailed(true); return; }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  };

  return (
    <button type="button" className="answer-content__copy" onClick={handleCopy} aria-label={copyFailed ? common.copyFailed : copied ? common.copied : common.copyCode}>
      {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
      <span role="status" aria-live="polite">{copyFailed ? common.copyFailed : copied ? common.copied : common.copyCode}</span>
    </button>
  );
}

const emptyPlaceholder = common.noAnswer;

function bidiMarkdown(raw: string): string {
  return raw
    .split(/(```[\s\S]*?```|`[^`\n]+`)/g)
    .map((part, i) => (i % 2 === 1 ? part : bidi(part)))
    .join("");
}

/** Map common markdown language tags to short labels for the code block header. */
const CODE_LANG_LABELS: Record<string, string> = {
  csharp: "C#",
  cs: "C#",
  javascript: "JavaScript",
  js: "JavaScript",
  typescript: "TypeScript",
  ts: "TypeScript",
  sql: "SQL",
  json: "JSON",
  html: "HTML",
  css: "CSS",
  bash: "Bash",
  shell: "Shell",
  xml: "XML",
};

function getCodeBlockLabel(className?: string | null): string {
  if (!className) return common.code;
  const match = className.match(/language-(\w+)/);
  if (!match) return common.code;
  const lang = match[1].toLowerCase();
  return CODE_LANG_LABELS[lang] ?? lang;
}

/**
 * Renders answer content as Markdown with clearly separated code blocks, headings, and paragraphs.
 * Code blocks get a distinct container, label, and strong visual separation from prose.
 */
export function AnswerContent({
  content,
  lang = "ar",
  className = "",
  compact = false,
}: AnswerContentProps) {
  const text = bidiMarkdown((content ?? "").trim()) || emptyPlaceholder;
  const isRtl = lang === "ar";
  const isPlaceholder = text === emptyPlaceholder;

  return (
    <div
      className={`answer-content ${compact ? "answer-content--compact" : ""} ${className}`}
      dir={isRtl ? "rtl" : "ltr"}
      data-lang={lang}
    >
      {isPlaceholder ? (
        <p className="answer-content__placeholder">{text}</p>
      ) : (
        <ReactMarkdown
          components={{
            p: ({ children }) => (
              <p className="answer-content__p">{children}</p>
            ),
            h1: ({ children }) => (
              <h1 className="answer-content__h1">{children}</h1>
            ),
            h2: ({ children }) => (
              <h2 className="answer-content__h2">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="answer-content__h3">{children}</h3>
            ),
            ul: ({ children }) => (
              <ul className="answer-content__ul">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="answer-content__ol">{children}</ol>
            ),
            li: ({ children }) => (
              <li className="answer-content__li">{children}</li>
            ),
            pre: ({ children }) => {
              let codeLabel = common.code;
              React.Children.forEach(children, (child) => {
                if (React.isValidElement(child)) {
                  const props = child.props as { className?: string };
                  if (props?.className) {
                    codeLabel = getCodeBlockLabel(props.className);
                  }
                }
              });
              const codeText = extractCodeText(children).replace(/\n$/, "");
              return (
                <div className="answer-content__code-wrap" dir="ltr">
                  <div className="answer-content__code-head">
                    <span className="answer-content__code-label">{codeLabel}</span>
                    {codeText && <CopyCodeButton text={codeText} />}
                  </div>
                  <pre className="answer-content__pre">{children}</pre>
                </div>
              );
            },
            code: ({ className: codeClassName, children, ...rest }) => {
              const isBlock = codeClassName?.includes("language-");
              if (isBlock) {
                return (
                  <code
                    className={`answer-content__code answer-content__code--block ${codeClassName ?? ""}`}
                    {...rest}
                  >
                    <CodeTokens text={extractCodeText(children)} />
                  </code>
                );
              }
              return (
                <code className="answer-content__code" dir="ltr" {...rest}>
                  {children}
                </code>
              );
            },
          }}
        >
          {text}
        </ReactMarkdown>
      )}
    </div>
  );
}
