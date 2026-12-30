import { Link } from "react-router-dom";
import ReactMarkdown, { type Components } from "react-markdown";
import type { Parent, Root, RootContent, Text } from "mdast";
import type { Plugin } from "unified";
import remarkGfm from "remark-gfm";
import type { EvidenceReference } from "../../types/ai";

interface AIResponseMarkdownProps {
  content: string;
  references: EvidenceReference[];
}

const evidenceCitationPlugin: Plugin<[ReadonlySet<string>], Root> =
  (evidenceIds) => (tree) => {
    transformCitations(tree, evidenceIds);
  };

function transformCitations(
  parent: Parent,
  evidenceIds: ReadonlySet<string>,
): void {
  const children: RootContent[] = [];
  for (const child of parent.children) {
    if (child.type === "text") {
      children.push(...citationNodes(child, evidenceIds));
      continue;
    }
    if (
      child.type !== "link" &&
      child.type !== "linkReference" &&
      "children" in child
    ) {
      transformCitations(child, evidenceIds);
    }
    children.push(child);
  }
  parent.children = children;
}

function citationNodes(
  textNode: Text,
  evidenceIds: ReadonlySet<string>,
): RootContent[] {
  return textNode.value
    .split(/(\[S\d+\])/g)
    .flatMap((part): RootContent[] => {
      const match = /^\[(S\d+)\]$/.exec(part);
      if (!match || !evidenceIds.has(match[1])) {
        return part ? [{ type: "text", value: part }] : [];
      }
      return [
        {
          type: "link",
          url: `/filings?search=${encodeURIComponent(match[1])}`,
          children: [{ type: "text", value: part }],
        },
      ];
    });
}

function markdownComponents(
  evidenceIds: ReadonlySet<string>,
): Components {
  return {
    h1: ({ children }) => (
      <h1 className="mb-3 mt-5 text-xl font-bold tracking-tight text-[var(--text)] first:mt-0">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="mb-2 mt-5 text-lg font-bold tracking-tight text-[var(--text)] first:mt-0">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mb-2 mt-4 text-base font-bold text-[var(--text)] first:mt-0">
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p className="my-2 whitespace-pre-wrap text-sm leading-relaxed [overflow-wrap:anywhere] first:mt-0 last:mb-0">
        {children}
      </p>
    ),
    ul: ({ children }) => (
      <ul className="my-3 list-disc space-y-1 pl-5 text-sm leading-relaxed marker:text-[var(--accent)]">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="my-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed marker:font-semibold marker:text-[var(--accent)]">
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className="pl-1 [overflow-wrap:anywhere]">{children}</li>
    ),
    strong: ({ children }) => (
      <strong className="font-bold text-[var(--text)]">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="italic text-[var(--text)]">{children}</em>
    ),
    a: ({ children, href, node: _node, ...props }) => {
      const evidenceId = Array.from(evidenceIds).find(
        (id) => href === `/filings?search=${encodeURIComponent(id)}`,
      );
      if (evidenceId && href) {
        return (
          <Link
            className="font-semibold text-[var(--accent-strong)] underline decoration-dotted underline-offset-2 hover:decoration-solid"
            to={href}
          >
            {children}
          </Link>
        );
      }
      return (
        <a
          {...props}
          className="break-words font-semibold text-[var(--accent-strong)] underline decoration-dotted underline-offset-2 hover:decoration-solid"
          href={href}
        >
          {children}
        </a>
      );
    },
    blockquote: ({ children }) => (
      <blockquote className="my-3 border-l-2 border-[var(--purple)] bg-[var(--surface-raised)] py-2 pl-4 pr-3 text-sm italic leading-relaxed text-[var(--muted)]">
        {children}
      </blockquote>
    ),
    hr: () => <hr className="my-4 border-0 border-t border-[var(--line)]" />,
    table: ({ children }) => (
      <div
        aria-label="Scrollable answer table"
        className="my-3 max-w-full overflow-x-auto rounded-xl border border-[var(--line)]"
        role="region"
        tabIndex={0}
      >
        <table className="w-full min-w-max border-collapse text-left text-xs">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-[var(--surface-raised)] text-[var(--text)]">
        {children}
      </thead>
    ),
    th: ({ children, style }) => (
      <th
        className="whitespace-nowrap border-b border-[var(--line)] px-3 py-2.5 text-left text-[10px] font-bold uppercase tracking-wide"
        style={style}
        scope="col"
      >
        {children}
      </th>
    ),
    td: ({ children, style }) => (
      <td
        className="whitespace-nowrap border-t border-[var(--line)] px-3 py-2.5 text-left text-xs text-[var(--text)]"
        style={style}
      >
        {children}
      </td>
    ),
    pre: ({ children }) => (
      <pre className="my-3 max-w-full overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] p-3 text-xs leading-relaxed text-[var(--text)]">
        {children}
      </pre>
    ),
    code: ({ children, className, node: _node, ...props }) => (
      <code
        {...props}
        className={`rounded bg-[var(--surface-raised)] px-1 py-0.5 font-mono text-[0.9em] [overflow-wrap:anywhere] ${className ?? ""}`}
        style={{ whiteSpace: "inherit" }}
      >
        {children}
      </code>
    ),
    img: () => null,
  };
}

export default function AIResponseMarkdown({
  content,
  references,
}: AIResponseMarkdownProps) {
  if (!content.trim()) {
    return (
      <p
        aria-label="Empty analyst response"
        className="text-sm italic text-[var(--muted)]"
      >
        No response text was returned.
      </p>
    );
  }

  const evidenceIds = new Set(references.map(({ filing_id }) => filing_id));
  const components = markdownComponents(evidenceIds);
  const citationPlugin: [typeof evidenceCitationPlugin, Set<string>] = [
    evidenceCitationPlugin,
    evidenceIds,
  ];

  return (
    <div className="min-w-0 max-w-full text-sm leading-relaxed [overflow-wrap:anywhere]">
      <ReactMarkdown
        components={components}
        remarkPlugins={[remarkGfm, citationPlugin]}
        skipHtml
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
