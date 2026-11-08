export function currency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function date(value: string | null | undefined) {
  if (!value) return "Não informado";
  const parsed = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return Number.isNaN(parsed.getTime()) ? "Não informado" : parsed.toLocaleDateString("pt-BR");
}
