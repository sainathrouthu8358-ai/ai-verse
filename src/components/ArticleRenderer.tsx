import { Children, isValidElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "react-router-dom";
import { slugify } from "@/lib/slug";
import { CodeBlock } from "./CodeBlock";
import { Diagram } from "./Diagram";
import { MermaidDiagram } from "./MermaidDiagram";

const textOf = (node: ReactNode): string =>
  Children.toArray(node).map((c) => (typeof c === "string" || typeof c === "number" ? String(c) : isValidElement(c) ? textOf((c.props as { children?: ReactNode }).children) : "")).join("");

const heading = (Tag: "h2" | "h3"): Components["h2"] => ({ children }) => {
  const id = slugify(textOf(children));
  return (
    <Tag id={id}>
      {children}
      <a className="anchor" href={`#${id}`} aria-label="Link to this section">#</a>
    </Tag>
  );
};

const components: Components = {
  h2: heading("h2"),
  h3: heading("h3"),
  pre: ({ children }) => <>{children}</>,
  code: ({ className, children }) => {
    const lang = /language-(\w+)/.exec(className ?? "")?.[1];
    const text = textOf(children).replace(/\n$/, "");
    if (!lang && !text.includes("\n")) return <code>{children}</code>;
    if (lang === "flow") return <Diagram source={text} />;
    if (lang === "mermaid") return <MermaidDiagram source={text} />;
    return <CodeBlock code={text} language={lang} />;
  },
  a: ({ href = "", children }) =>
    href.startsWith("/") ? <Link to={href}>{children}</Link> : <a href={href} target="_blank" rel="noreferrer noopener">{children}</a>,
  table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>,
};

export function ArticleRenderer({ body }: { body: string }) {
  return (
    <div className="prose-doc">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{body}</ReactMarkdown>
    </div>
  );
}
