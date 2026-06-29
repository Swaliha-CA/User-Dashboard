import { Navigate, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Banknote, Loader2, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useNotifications } from "@/context/NotificationContext";
import { orderService } from "@/services/orderService";
import type { PaymentMethod } from "@/types";
import { Button, Card, Label } from "@/components/ui/Primitives";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatCurrency } from "@/utils/format";

function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, clear } = useCart();
  const { pushOrderStatus } = useNotifications();
  const navigate = useNavigate();

  const [payment, setPayment] = useState<PaymentMethod>("UPI");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) return <Navigate to="/cart" replace />;
  if (!user) return <Navigate to="/login" replace />;

  const handleConfirm = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const order = await orderService.create({
        userId: user.id,
        items,
        paymentMethod: payment,
        notes: notes.trim() || undefined,
      });
      pushOrderStatus(order.shortCode, order.id, "RECEIVED");
      clear();
      toast.success("Order placed", {
        description: `Your order ${order.shortCode} has been received.`,
      });
      navigate(`/orders/${order.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Checkout"
        description="Confirm your order details before placing it."
      />
      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-6">
          {/* Items */}
          <Card className="p-5">
            <h2 className="font-display font-semibold mb-4">Selected items</h2>
            <ul className="divide-y divide-border">
              {items.map((ci) => (
                <li
                  key={ci.menuItem.id}
                  className="py-3 grid grid-cols-[minmax(0,1fr)_auto_auto] gap-4 items-center"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">
                      {ci.menuItem.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(ci.menuItem.price)} × {ci.quantity}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    Qty {ci.quantity}
                  </span>
                  <span className="font-medium text-sm tabular-nums">
                    {formatCurrency(ci.menuItem.price * ci.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Payment */}
          <Card className="p-5">
            <h2 className="font-display font-semibold mb-4">Payment method</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <PaymentOption
                label="UPI"
                description="Pay instantly via UPI app"
                icon={Smartphone}
                selected={payment === "UPI"}
                onSelect={() => setPayment("UPI")}
              />
              <PaymentOption
                label="Cash at Counter"
                description="Pay while collecting your order"
                icon={Banknote}
                selected={payment === "CASH"}
                onSelect={() => setPayment("CASH")}
              />
            </div>
            {payment === "CASH" && (
              <div className="mt-3 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-sm text-foreground">
                Please pay while collecting your order.
              </div>
            )}
          </Card>

          {/* Notes */}
          <Card className="p-5">
            <Label htmlFor="notes">Order notes (optional)</Label>
            <textarea
              id="notes"
              rows={3}
              maxLength={200}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any specific instructions for the kitchen…"
              className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {notes.length}/200 characters
            </p>
          </Card>
        </div>

        <div>
          <Card className="p-5 sticky top-20">
            <h2 className="font-display font-semibold">Order summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Items</dt>
                <dd>{items.reduce((s, i) => s + i.quantity, 0)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Payment</dt>
                <dd>{payment === "UPI" ? "UPI" : "Cash at counter"}</dd>
              </div>
              <div className="border-t border-border pt-3 flex justify-between text-base">
                <dt className="font-semibold">Total</dt>
                <dd className="font-display font-semibold tabular-nums">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
            </dl>
            <Button
              size="lg"
              className="w-full mt-5"
              onClick={handleConfirm}
              disabled={submitting}
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Placing order…" : "Confirm order"}
            </Button>
            <p className="mt-3 text-[11px] text-muted-foreground text-center">
              By confirming, you agree to collect your order from the canteen.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function PaymentOption({
  label,
  description,
  icon: Icon,
  selected,
  onSelect,
}: {
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`text-left rounded-lg border-2 p-4 transition-colors ${
        selected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-foreground/20"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`h-9 w-9 rounded-md flex items-center justify-center ${
            selected
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-foreground"
          }`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="font-medium text-sm">{label}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
    </button>
  );
}

export default CheckoutPage;
