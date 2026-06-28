import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { Button, Card, EmptyState } from "@/components/ui/Primitives";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatCurrency } from "@/utils/format";

function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clear } = useCart();
  const navigate = useNavigate();

  const confirmClear = () => {
    if (items.length === 0) return;
    if (window.confirm("Remove all items from the cart?")) {
      clear();
      toast.success("Cart cleared");
    }
  };

  if (items.length === 0) {
    return (
      <div>
        <PageHeader title="Your Cart" />
        <Card>
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Browse today's menu and add items to get started."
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
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Your Cart"
        description="Review items before checkout."
        actions={
          <Button variant="ghost" size="sm" onClick={confirmClear}>
            <Trash2 className="h-4 w-4" />
            Clear cart
          </Button>
        }
      />

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <Card className="divide-y divide-border">
          {items.map((ci) => {
            const lineTotal = ci.menuItem.price * ci.quantity;
            return (
              <div
                key={ci.menuItem.id}
                className="p-4 grid grid-cols-[64px_minmax(0,1fr)_auto] sm:grid-cols-[80px_minmax(0,1fr)_auto] gap-4 items-center"
              >
                <img
                  src={ci.menuItem.imageUrl}
                  alt={ci.menuItem.name}
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    {ci.menuItem.category}
                  </p>
                  <p className="font-medium text-foreground truncate">
                    {ci.menuItem.name}
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {formatCurrency(ci.menuItem.price)} each
                  </p>
                  <div className="mt-2 inline-flex items-center border border-border rounded-md">
                    <button
                      onClick={() =>
                        updateQuantity(ci.menuItem.id, ci.quantity - 1)
                      }
                      className="h-8 w-8 flex items-center justify-center hover:bg-muted"
                      aria-label="Decrease"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium tabular-nums">
                      {ci.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(ci.menuItem.id, ci.quantity + 1)
                      }
                      className="h-8 w-8 flex items-center justify-center hover:bg-muted"
                      aria-label="Increase"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  <p className="font-semibold tabular-nums">
                    {formatCurrency(lineTotal)}
                  </p>
                  <button
                    onClick={() => {
                      removeItem(ci.menuItem.id);
                      toast.success("Removed from cart");
                    }}
                    className="text-xs text-destructive hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </Card>

        <div>
          <Card className="p-5 sticky top-20">
            <h2 className="font-display font-semibold">Order summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Items</dt>
                <dd className="font-medium">
                  {items.reduce((s, i) => s + i.quantity, 0)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Item total</dt>
                <dd className="font-medium tabular-nums">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
              <div className="border-t border-border pt-3 flex justify-between text-base">
                <dt className="font-semibold">Grand total</dt>
                <dd className="font-display font-semibold tabular-nums">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
            </dl>
            <Button
              size="lg"
              className="w-full mt-5"
              onClick={() => navigate("/checkout")}
            >
              Proceed to checkout
            </Button>
            <Link
              to="/menu"
              className="block text-center text-xs text-muted-foreground hover:text-foreground mt-3"
            >
              Continue browsing menu
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
