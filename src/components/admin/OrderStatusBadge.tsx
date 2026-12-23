import type { OrderStatus } from "@/types";

const STYLES: Record<OrderStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PRINTING: "bg-blue-100 text-blue-800",
  READY: "bg-green-100 text-green-800",
  DELIVERED: "bg-gray-200 text-gray-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const LABELS: Record<OrderStatus, string> = {
  PENDING: "Pendente",
  PRINTING: "A Imprimir",
  READY: "Pronto",
  DELIVERED: "Entregue",
  CANCELLED: "Cancelado",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`px-2 py-1 rounded text-xs font-semibold ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}