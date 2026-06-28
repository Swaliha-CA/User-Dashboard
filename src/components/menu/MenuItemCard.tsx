import { Clock, Minus, Plus, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { MenuItem } from "@/types";
import { Button, VegBadge } from "@/components/ui/Primitives";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/utils/format";

export function MenuItemCard({ item }: { item: MenuItem }) {
  const { addItem, isInCart } = useCart();
  const [qty, setQty] = useState(1);
  const disabled = !item.available;

  const handleAdd = () => {
    if (disabled) return;
    addItem(item, qty);
    toast.success(`${item.name} added to cart`, {
      description: `Quantity: ${qty}`,
    });
    setQty(1);
  };

  return (
    <article
      className={`group bg-card border border-border rounded-xl overflow-hidden shadow-card hover:shadow-elevated transition-shadow flex flex-col ${
        disabled ? "opacity-60" : ""
      }`}
    >
      <div className="relative aspect-[4/3] bg-muted overflow-hidden">
        <img
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 left-2 flex gap-1.5">
          <VegBadge />
          {item.isTodaysSpecial && (
            <span className="text-[10px] font-semibold uppercase tracking-wide bg-accent text-accent-foreground px-1.5 py-0.5 rounded">
              Today's Special
            </span>
          )}
        </div>
        {disabled && (
          <div className="absolute inset-0 bg-foreground/50 flex items-center justify-center">
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-card text-foreground rounded">
              Unavailable
            </span>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
              {item.category}
            </p>
            <h3 className="font-display font-semibold text-foreground truncate mt-0.5">
              {item.name}
            </h3>
          </div>
          <p className="font-semibold text-foreground shrink-0">
            {formatCurrency(item.price)}
          </p>
        </div>
        <p className="mt-2 text-sm text-muted-foreground line-clamp-2 min-h-10">
          {item.description}
        </p>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5" />
          <span>~{item.preparationTimeMinutes} min</span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <div className="inline-flex items-center border border-border rounded-md">
            <button
              type="button"
              onClick={() => setQty((v) => Math.max(1, v - 1))}
              disabled={disabled || qty <= 1}
              aria-label="Decrease quantity"
              className="h-9 w-9 flex items-center justify-center hover:bg-muted disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-sm font-medium">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((v) => Math.min(20, v + 1))}
              disabled={disabled}
              aria-label="Increase quantity"
              className="h-9 w-9 flex items-center justify-center hover:bg-muted disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <Button
            onClick={handleAdd}
            disabled={disabled}
            className="flex-1"
            size="md"
          >
            <ShoppingCart className="h-4 w-4" />
            {isInCart(item.id) ? "Add more" : "Add to cart"}
          </Button>
        </div>
      </div>
    </article>
  );
}