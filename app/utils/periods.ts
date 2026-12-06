/** Períodos da retrospectiva, na ordem em que aparecem nas abas. */
export const PERIODS: { value: TopRange; label: string; title: string }[] = [
  { value: "short_term", label: "4 semanas", title: "Últimas 4 semanas" },
  { value: "medium_term", label: "6 meses", title: "Últimos 6 meses" },
  { value: "long_term", label: "1 ano", title: "Último ano" },
];

/** Dados de um período; período desconhecido cai no primeiro (4 semanas). */
export const getPeriod = (range: TopRange) =>
  PERIODS.find((p) => p.value === range) ?? PERIODS[0]!;
