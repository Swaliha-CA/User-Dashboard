import { Link, useNavigate, useParams } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Download, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { orderService } from "@/services/orderService";
import type { Order } from "@/types";
import { useNotifications } from "@/context/NotificationContext";
import { Button, Card, Spinner } from "@/components/ui/Primitives";
import { OrderStatusBadge } from "@/components/orders/OrderStatus";
import { OrderQrCard } from "@/components/orders/OrderQrCard";
import { formatCurrency, formatDateTime } from "@/utils/format";

function OrderDetailPage() {
  const { orderId } = useParams() as { orderId: string };
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  const [cancelling, setCancelling] = useState(false);
  const { pushOrderStatus } = useNotifications();
  const navigate = useNavigate();

  const refresh = useCallback(async () => {
    const o = await orderService.getById(orderId);
    setOrder(o ?? null);
  }, [orderId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Simulate staff-side completion (received -> completed after ~30s).
  useEffect(() => {
    if (!order || order.status !== "RECEIVED") return;
    const timer = setTimeout(async () => {
      const updated = await orderService.updateStatus(order.id, "COMPLETED");
      if (updated) {
        setOrder(updated);
        pushOrderStatus(updated.shortCode, updated.id, "COMPLETED");
      }
    }, 30000);
    return () => clearTimeout(timer);
  }, [order, pushOrderStatus]);

  const handleCancel = async () => {
    if (!order) return;
    if (!window.confirm("Cancel this order?")) return;
    setCancelling(true);
    try {
      const updated = await orderService.cancel(order.id);
      if (updated) {
        setOrder(updated);
        pushOrderStatus(updated.shortCode, updated.id, "CANCELLED");
        toast.success("Order cancelled");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not cancel order.");
    } finally {
      setCancelling(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!order) return;
    const lines = [
      "CAMPUS CANTEEN — ORDER RECEIPT",
      "================================",
      `Order: ${order.id}`,
      `Token: ${order.token}`,
      `Placed: ${formatDateTime(order.orderedAt)}`,
      `Status: ${order.status}`,
      `Payment: ${order.payment.method} (${order.payment.status})`,
      "",
      "Items",
      "--------------------------------",
      ...order.items.map(
        (i) =>
          `${i.name.padEnd(28)} ${String(i.quantity).padStart(3)} x ${i.unitPrice} = ${i.quantity * i.unitPrice}`,
      ),
      "--------------------------------",
      `TOTAL: ${order.totalAmount}`,
      "",
      "Thank you!",
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (order === undefined) {
    return (
      <div className="grid place-items-center py-20 text-muted-foreground">
        <Spinner />
      </div>
    );
  }
  if (order === null) {
    return (
      <Card className="p-8 text-center">
        <p className="font-display font-semibold">Order not found</p>
        <p className="text-sm text-muted-foreground mt-1">
          This order may have been removed.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => navigate("/orders")}
        >
          Back to orders
        </Button>
      </Card>
    );
  }

  return (
    <div>
      <Link
        to="/orders"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="h-4 w-4" /> All orders
      </Link>

      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 mb-6">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Order
          </p>
          <h1 className="text-2xl font-display font-semibold mt-0.5 break-all">
            {order.id}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Token <span className="font-mono font-medium text-foreground">{order.token}</span>
            <span className="mx-2">·</span>
            Placed on {formatDateTime(order.orderedAt)}
          </p>
        </div>
        <div className="shrink-0">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="font-display font-semibold mb-4">Items</h2>
            <ul className="divide-y divide-border">
              {order.items.map((it) => (
                <li
                  key={it.menuItemId}
                  className="py-3 grid grid-cols-[minmax(0,1fr)_auto_auto] gap-4 items-center"
                >
                  <p className="font-medium text-sm truncate">{it.name}</p>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {formatCurrency(it.unitPrice)} × {it.quantity}
                  </span>
                  <span className="font-medium text-sm tabular-nums">
                    {formatCurrency(it.unitPrice * it.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            {order.notes && (
              <div className="mt-4 border-t border-border pt-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Notes
                </p>
                <p className="text-sm text-foreground mt-1">{order.notes}</p>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-display font-semibold">Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label="Items">
                {order.items.reduce((s, i) => s + i.quantity, 0)}
              </Row>
              <Row label="Payment">
                {order.payment.method === "UPI" ? "UPI" : "Cash at counter"}
              </Row>
              <Row label="Payment status">
                <span
                  className={
                    order.payment.status === "PAID"
                      ? "text-success font-medium"
                      : "text-warning-foreground font-medium"
                  }
                >
                  {order.payment.status === "PAID" ? "Paid" : "Pending"}
                </span>
              </Row>
              <div className="border-t border-border pt-3 flex justify-between text-base">
                <dt className="font-semibold">Total</dt>
                <dd className="font-display font-semibold tabular-nums">
                  {formatCurrency(order.totalAmount)}
                </dd>
              </div>
            </dl>
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <Button variant="outline" onClick={handleDownloadReceipt} className="flex-1">
                <Download className="h-4 w-4" /> Download receipt
              </Button>
              {order.status === "RECEIVED" && (
                <Button
                  variant="destructive"
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="flex-1"
                >
                  {cancelling ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <X className="h-4 w-4" />
                  )}
                  Cancel order
                </Button>
              )}
            </div>
          </Card>
        </div>

        <div>
          <OrderQrCard order={order} />
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default OrderDetailPage;
