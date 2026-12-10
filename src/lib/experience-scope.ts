/**
 * Regra de exibição das experiências do currículo.
 * - Perfis cadastrados a partir de 10/12/2026 (00:00, horário de Brasília): mostram TODAS as
 *   experiências e permitem ao recrutador editar, excluir e adicionar.
 * - Perfis anteriores: continuam como estavam (somente experiências de 2020 em diante).
 */
export const ALL_EXPERIENCES_FROM = "2026-12-10T03:00:00.000Z";

export function showsAllExperiences(candidate: any): boolean {
  const t = Date.parse(String(candidate?.created_at ?? ""));
  return Number.isFinite(t) && t >= Date.parse(ALL_EXPERIENCES_FROM);
}

/** Mantém apenas experiências de 2020 em diante (empregos atuais e sem data sempre entram). */
export function isFrom2020(exp: any): boolean {
  const text = `${exp?.start ?? ""} ${exp?.end ?? ""}`;
  if (exp?.current === true || /atual|present/i.test(text)) return true;
  const years = text.match(/\b(19|20)\d{2}\b/g);
  if (!years || years.length === 0) return true;
  return Math.max(...years.map(Number)) >= 2020;
}

/** Experiências a exibir, preservando o índice original (necessário para editar/excluir). */
export function visibleExperiences(candidate: any): { exp: any; index: number }[] {
  const all = (Array.isArray(candidate?.trajectory) ? candidate.trajectory : []).map((exp: any, index: number) => ({ exp, index }));
  return showsAllExperiences(candidate) ? all : all.filter(({ exp }: any) => isFrom2020(exp));
}
