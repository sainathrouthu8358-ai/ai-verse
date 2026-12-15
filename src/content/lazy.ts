/** One on-demand loader per article, so reading a topic downloads only that article. */
export const loaders = import.meta.glob("./**/*.md", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;
