const compact = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Número de fãs por extenso e compacto: "1,2 mi de fãs", "350 mil de fãs", "1 fã". */
export function formatFans(count: number): string {
  if (count === 1) return "1 fã";
  return `${compact.format(count)} de fãs`;
}
