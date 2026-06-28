import type { OrderStatus } from "@/types";

const CONFIG: Record<OrderStatus, { label: string; cls: string }> = {
  RECEIVED: {
    label: "Order Received",
    cls: "bg-info/10 text-info border-info/30",
  },
  COMPLETED: {
    label: "Completed",
    cls: "bg-success/10 text-success border-success/30",
  },
  CANCELLED: {
    label: "Cancelled",
    cls: "bg-destructive/10 text-destructive border-destructive/30",
  },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const cfg = CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.cls}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {cfg.label}
    </span>
  );
}
