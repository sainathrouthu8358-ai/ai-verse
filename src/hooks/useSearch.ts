import { useEffect, useState } from "react";
import { getIndex, search, type SearchDoc, type SearchResult } from "@/lib/search";

export function useSearch(query: string, enabled: boolean) {
  const [index, setIndex] = useState<SearchDoc[] | null>(null);
  useEffect(() => {
    if (enabled && !index) getIndex().then(setIndex);
  }, [enabled, index]);

  const q = query.trim();
  const results: SearchResult[] = index && q ? search(index, q) : [];
  return { results, loading: enabled && !index, query: q };
}
