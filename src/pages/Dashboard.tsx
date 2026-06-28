import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Megaphone,
  Receipt,
  Sparkles,
  Utensils,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { menuService } from "@/services/menuService";
import { orderService } from "@/services/orderService";
import { canteenService } from "@/services/canteenService";
import type { Announcement, MenuItem, Order } from "@/types";
import { Card, VegBadge } from "@/components/ui/Primitives";
import { formatCurrency, formatTime, relativeTime } from "@/utils/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatus";
import { MOCK_CANTEEN_INFO } from "@/services/mockData";

function DashboardPage() {
  const { user } = useAuth();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    void menuService.getToday().then(setMenu);
    void canteenService.getAnnouncements().then(setAnnouncements);
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (user) void orderService.listByUser(user.id).then(setOrders);
  }, [user]);

  const availableCount = useMemo(() => menu.filter((m) => m.available).length, [menu]);
  const activeOrders = useMemo(
    () => orders.filter((o) => o.status === "RECEIVED"),
    [orders],
  );
  const completed = useMemo(
    () => orders.filter((o) => o.status === "COMPLETED").length,
    [orders],
  );
  const specials = useMemo(
    () => menu.filter((m) => m.isTodaysSpecial && m.available).slice(0, 3),
    [menu],
  );
  const popular = useMemo(
    () =>
      [...menu]
        .filter((m) => m.available)
        .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
        .slice(0, 4),
    [menu],
  );
  const recent = orders.slice(0, 4);
  const firstName = user?.name.split(" ")[0] ?? "there";

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="rounded-2xl bg-gradient-to-br from-primary to-primary-hover text-primary-foreground p-6 sm:p-8 shadow-elevated">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-primary-foreground/70">
              {now.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-display font-semibold">
              Good {greeting(now)}, {firstName}.
            </h1>
            <p className="mt-1.5 text-sm text-primary-foreground/80">
              Here's what's happening at the canteen today.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-3xl font-display font-semibold tabular-nums">
              {formatTime(now.toISOString())}
            </p>
            <p className="text-xs text-primary-foreground/70 mt-1">
              {MOCK_CANTEEN_INFO.workingHours[0].hours} today
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          icon={Utensils}
          label="Items available today"
          value={availableCount}
        />
        <StatCard icon={Clock} label="Active orders" value={activeOrders.length} />
        <StatCard icon={CheckCircle2} label="Completed orders" value={completed} />
        <StatCard
          icon={Receipt}
          label="Total orders"
          value={orders.length}
        />
      </div>

      {/* Quick access */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <QuickAccessCard
          to="/menu"
          icon={Utensils}
          title="Today's Menu"
          description="Browse all vegetarian items available right now."
        />
        <QuickAccessCard
          to="/orders"
          icon={Receipt}
          title="My Orders"
          description="Track active orders and revisit your history."
        />
        <QuickAccessCard
          to="/cart"
          icon={ArrowRight}
          title="Go to Cart"
          description="Review selected items and proceed to checkout."
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Specials */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <h2 className="font-display font-semibold">Today's specials</h2>
            </div>
            <Link
              to="/menu"
              className="text-xs font-medium text-primary hover:underline"
            >
              View menu →
            </Link>
          </div>
          {specials.length === 0 ? (
            <p className="text-sm text-muted-foreground">No specials today.</p>
          ) : (
            <div className="grid sm:grid-cols-3 gap-3">
              {specials.map((s) => (
                <Link
                  to="/menu"
                  key={s.id}
                  className="group rounded-lg border border-border overflow-hidden bg-card hover:shadow-elevated transition-shadow"
                >
                  <div className="aspect-[16/10] bg-muted overflow-hidden">
                    <img
                      src={s.imageUrl}
                      alt={s.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="p-3">
                    <div className="flex items-center gap-1.5 mb-1">
                      <VegBadge />
                      <span className="text-[10px] uppercase text-muted-foreground tracking-wide">
                        {s.category}
                      </span>
                    </div>
                    <p className="text-sm font-medium truncate">{s.name}</p>
                    <p className="text-sm font-semibold text-foreground mt-1">
                      {formatCurrency(s.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Hours */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-4 w-4 text-primary" />
            <h2 className="font-display font-semibold">Canteen hours</h2>
          </div>
          <ul className="space-y-2.5">
            {MOCK_CANTEEN_INFO.workingHours.map((w) => (
              <li key={w.day} className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{w.day}</span>
                <span className="font-medium text-foreground">{w.hours}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Popular */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-accent" />
              <h2 className="font-display font-semibold">Popular items</h2>
            </div>
            <Link to="/menu" className="text-xs font-medium text-primary hover:underline">
              View all →
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {popular.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-2.5">
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="h-12 w-12 rounded-md object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.category}</p>
                </div>
                <p className="text-sm font-semibold">{formatCurrency(p.price)}</p>
              </li>
            ))}
          </ul>
        </Card>

        {/* Recent orders */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-primary" />
              <h2 className="font-display font-semibold">Recent orders</h2>
            </div>
            <Link to="/orders" className="text-xs font-medium text-primary hover:underline">
              All orders →
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              You haven't placed any orders yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((o) => (
                <li
                  key={o.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/orders/${o.id}`}
                      className="text-sm font-medium hover:underline truncate block"
                    >
                      {o.shortCode}
                    </Link>
                    <p className="text-xs text-muted-foreground truncate">
                      {o.items.length} item{o.items.length > 1 ? "s" : ""} ·{" "}
                      {relativeTime(o.orderedAt)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold">
                      {formatCurrency(o.totalAmount)}
                    </p>
                    <div className="mt-0.5">
                      <OrderStatusBadge status={o.status} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Announcements */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Megaphone className="h-4 w-4 text-accent" />
          <h2 className="font-display font-semibold">Important announcements</h2>
        </div>
        {announcements.length === 0 ? (
          <p className="text-sm text-muted-foreground">No announcements right now.</p>
        ) : (
          <ul className="space-y-3">
            {announcements.slice(0, 3).map((a) => (
              <li
                key={a.id}
                className="rounded-lg border border-border p-3 bg-muted/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium text-sm">{a.title}</p>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {relativeTime(a.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{a.body}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground truncate">{label}</p>
          <p className="text-xl font-display font-semibold tabular-nums">{value}</p>
        </div>
      </div>
    </Card>
  );
}

function QuickAccessCard({
  to,
  icon: Icon,
  title,
  description,
}: {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <Link
      to={to}
      className="group rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-elevated hover:border-primary/30 transition-all"
    >
      <div className="flex items-start justify-between">
        <div className="h-10 w-10 rounded-lg bg-accent/10 text-accent flex items-center justify-center">
          <Icon className="h-5 w-5" />
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 group-hover:text-primary transition-all" />
      </div>
      <p className="mt-3 font-display font-semibold text-foreground">{title}</p>
      <p className="text-sm text-muted-foreground mt-1">{description}</p>
    </Link>
  );
}

function greeting(d: Date): string {
  const h = d.getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

export default DashboardPage;
