import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getCandidatePhotos } from "@/lib/db/candidates.functions";

const CHUNK = 6;

/**
 * A lista de candidatos vem sem as fotos embutidas (muito pesadas). Este hook busca essas
 * fotos em lotes pequenos, em segundo plano, e devolve as linhas com `photo_url` preenchido
 * conforme elas chegam. Falha numa foto nunca afeta a lista.
 */
export function useCandidatePhotos<T extends { id: string; photo_url?: string | null; photo_lazy?: boolean }>(rows: T[]): T[] {
  const fn = useServerFn(getCandidatePhotos);
  const chunks = useMemo(() => {
    const ids = rows.filter((r) => r.photo_lazy && !r.photo_url).map((r) => r.id);
    const out: string[][] = [];
    for (let i = 0; i < ids.length; i += CHUNK) out.push(ids.slice(i, i + CHUNK));
    return out;
  }, [rows]);
  const results = useQueries({
    queries: chunks.map((ids) => ({
      queryKey: ["candidate-photos", ids.join(",")],
      queryFn: () => fn({ data: { ids } }),
      staleTime: Infinity,
      retry: 1,
    })),
  });
  const photos = useMemo(() => {
    const m: Record<string, string> = {};
    for (const r of results) Object.assign(m, (r.data as Record<string, string> | undefined) ?? {});
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results.map((r) => r.dataUpdatedAt).join("|")]);
  return useMemo(() => rows.map((r) => (photos[r.id] ? { ...r, photo_url: photos[r.id] } : r)), [rows, photos]);
}
