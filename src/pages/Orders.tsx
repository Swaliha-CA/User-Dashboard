import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { Receipt, RotateCcw, Search } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { orderService } from "@/services/orderService";
import { menuService } from "@/services/menuService";
import { useCart } from "@/context/CartContext";
import type { Order, OrderStatus } from "@/types";
import { Card, EmptyState, Input } from "@/components/ui/Primitives";
import { PageHeader } from "@/components/ui/PageHeader";
import { OrderStatusBadge } from "@/components/orders/OrderStatus";
import { formatCurrency, formatDateTime } from "@/utils/format";

const STATUS_FILTERS: ("All" | OrderStatus)[] = [
  "All",
  "RECEIVED",
  "COMPLETED",
  "CANCELLED",
];

type SortKey = "recent" | "oldest" | "amount-desc";

function OrdersListPage() {
  const { user } = useAuth();
  const { addItem } = useCart();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>("All");
  const [sort, setSort] = useState<SortKey>("recent");

  useEffect(() => {
    if (user) void orderService.listByUser(user.id).then(setOrders);
  }, [user]);

  const filtered = useMemo(() => {
    if (!orders) return [];
    let list = orders;
    if (statusFilter !== "All") list = list.filter((o) => o.status === statusFilter);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (o) =>
          o.shortCode.toLowerCase().includes(q) ||
          o.items.some((it) => it.name.toLowerCase().includes(q)),
      );
    }
    switch (sort) {
      case "oldest":
        return [...list].sort((a, b) => a.orderedAt.localeCompare(b.orderedAt));
      case "amount-desc":
        return [...list].sort((a, b) => b.totalAmount - a.totalAmount);
      default:
        return [...list].sort((a, b) => b.orderedAt.localeCompare(a.orderedAt));
    }
  }, [orders, statusFilter, query, sort]);

  const handleRepeat = async (order: Order) => {
    let added = 0;
    for (const it of order.items) {
      const mi = await menuService.getById(it.menuItemId);
      if (mi && mi.available) {
        addItem(mi, it.quantity);
        added++;
      }
    }
    if (added === 0) {
      toast.error("None of these items are currently available.");
    } else {
      toast.success(`${added} item${added > 1 ? "s" : ""} added to cart`);
    }
  };

  return (
    <div>
      <PageHeader
        title="My Orders"
        description="Search, filter, and revisit your previous orders."
      />

      <Card className="p-4 mb-5">
        <div className="grid sm:grid-cols-[1fr_auto] gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by order ID or item…"
              className="pl-9"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="h-10 rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="recent">Most recent</option>
            <option value="oldest">Oldest first</option>
            <option value="amount-desc">Highest amount</option>
          </select>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                statusFilter === s
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border hover:bg-muted"
              }`}
            >
              {s === "All" ? "All" : s.charAt(0) + s.slice(1).toLowerCase().replace("_", " ")}
            </button>
          ))}
        </div>
      </Card>

      {orders === null ? (
        <p className="text-sm text-muted-foreground">Loading orders…</p>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={Receipt}
            title={orders.length === 0 ? "No orders yet" : "No orders match"}
            description={
              orders.length === 0
                ? "When you place an order, it will appear here."
                : "Try adjusting your filters."
            }
            action={
              orders.length === 0 && (
                <Link
                  to="/menu"
                  className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary-hover"
                >
                  Browse menu
                </Link>
              )
            }
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <Card key={o.id} className="p-4 sm:p-5">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 items-start">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <Link
                      to={`/orders/${o.id}`}
                      className="font-display font-semibold text-foreground hover:underline"
                    >
                      {o.shortCode}
                    </Link>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDateTime(o.orderedAt)}
                  </p>
                  <p className="text-sm text-foreground/80 mt-2 line-clamp-1">
                    {o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}
                  </p>
                  <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                    <span>
                      Payment:{" "}
                      <span className="text-foreground font-medium">
                        {o.payment.method === "UPI" ? "UPI" : "Cash"}
                      </span>
                    </span>
                    <span>·</span>
                    <span>
                      {o.payment.status === "PAID" ? "Paid" : "Payment pending"}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-display font-semibold tabular-nums">
                    {formatCurrency(o.totalAmount)}
                  </p>
                  <button
                    onClick={() => handleRepeat(o)}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Repeat order
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default OrdersListPage;
