import { OrderStatus, type OrderStatusCode } from "../../types/OrderStatus";

const budgetLabels: Record<number, string> = {
  0: "Rascunho", 1: "Enviado", 2: "Aceito", 3: "Recusado", 4: "Expirado", 5: "Cancelado",
};

export function StatusBadge({ status, kind = "order" }: { status: number; kind?: "order" | "budget" }) {
  const label = kind === "order" ? OrderStatus[status as OrderStatusCode] : budgetLabels[status];
  const tone = kind === "order"
    ? status === 9 ? "danger" : [2, 4, 6, 8].includes(status) ? "success" : [1, 3].includes(status) ? "warning" : "neutral"
    : status === 2 ? "success" : status >= 3 ? "danger" : status === 1 ? "success" : "neutral";

  return <span className="status-badge" data-tone={tone}>{label ?? "Desconhecido"}</span>;
}
