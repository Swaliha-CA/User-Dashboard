import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { QrCode, Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { orderService } from "@/services/orderService";
import type { Order } from "@/types";
import { Button, Card, EmptyState, Input } from "@/components/ui/Primitives";
import { PageHeader } from "@/components/ui/PageHeader";
import { OrderQrCard } from "@/components/orders/OrderQrCard";
import { OrderStatusBadge } from "@/components/orders/OrderStatus";
import { formatDateTime } from "@/utils/format";

function QrPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lookup, setLookup] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    void orderService.listByUser(user.id).then((list) => {
      setOrders(list);
      const active = list.find((o) => o.status === "RECEIVED" && !o.qr.used);
      if (active) setSelectedId(active.id);
      else if (list[0]) setSelectedId(list[0].id);
    });
  }, [user]);

  const selected = useMemo(
    () => orders?.find((o) => o.id === selectedId) ?? null,
    [orders, selectedId],
  );

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    const value = lookup.trim();
    if (!value) return;
    const found = orderService.findByIdOrToken(value);
    if (!found) {
      setLookupError("No matching order found for that Order ID or Token.");
      return;
    }
    if (found.qr.used || found.status === "COMPLETED") {
      setLookupError("This QR has already been used.");
    }
    if (orders && !orders.some((o) => o.id === found.id)) {
      setOrders([found, ...orders]);
    }
    setSelectedId(found.id);
  };

  return (
    <div>
      <PageHeader
        title="Pickup QR"
        description="Show this QR at the counter, or share the Order ID / Token if scanning isn't available."
      />

      <Card className="p-4 mb-5">
        <form
          onSubmit={handleLookup}
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"
        >
          <div className="relative min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder="Find by Order ID or Token (e.g. T042)"
              className="pl-9"
            />
          </div>
          <Button type="submit">Find</Button>
        </form>
        {lookupError && (
          <p className="mt-2 text-xs text-destructive">{lookupError}</p>
        )}
      </Card>

      {orders === null ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : orders.length === 0 ? (
        <Card>
          <EmptyState
            icon={QrCode}
            title="No QR yet"
            description="Place an order and your pickup QR will appear here."
            action={
              <Link
                to="/menu"
                className="inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:bg-primary-hover"
              >
                Browse menu
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid lg:grid-cols-[1fr_360px] gap-6">
          <div className="order-2 lg:order-1 space-y-2">
            <p className="text-xs uppercase tracking-wide text-muted-foreground px-1">
              Your orders
            </p>
            {orders.map((o) => {
              const active = o.id === selectedId;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setSelectedId(o.id)}
                  className={`w-full text-left rounded-lg border p-3 transition-colors ${
                    active
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-foreground/20"
                  }`}
                >
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 items-start">
                    <div className="min-w-0">
                      <p className="text-sm font-medium font-mono truncate">
                        {o.id}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Token{" "}
                        <span className="font-mono text-foreground">
                          {o.token}
                        </span>
                        <span className="mx-1.5">·</span>
                        {formatDateTime(o.orderedAt)}
                      </p>
                    </div>
                    <OrderStatusBadge status={o.status} />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="order-1 lg:order-2">
            {selected ? (
              <OrderQrCard order={selected} />
            ) : (
              <Card className="p-6 text-sm text-muted-foreground text-center">
                Select an order to view its QR.
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default QrPage;
