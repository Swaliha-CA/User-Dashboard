import { Link } from "react-router-dom";
import {
  Bell,
  BellOff,
  CheckCircle2,
  ChefHat,
  Megaphone,
  PackageCheck,
  PackageOpen,
  XCircle,
} from "lucide-react";
import type { NotificationType } from "@/types";
import { useNotifications } from "@/context/NotificationContext";
import { Button, Card, EmptyState } from "@/components/ui/Primitives";
import { PageHeader } from "@/components/ui/PageHeader";
import { relativeTime } from "@/utils/format";

const ICONS: Record<NotificationType, React.ComponentType<{ className?: string }>> = {
  ORDER_CONFIRMED: PackageOpen,
  ORDER_PREPARING: ChefHat,
  ORDER_READY: PackageCheck,
  ORDER_COMPLETED: CheckCircle2,
  ORDER_CANCELLED: XCircle,
  ANNOUNCEMENT: Megaphone,
};

const COLORS: Record<NotificationType, string> = {
  ORDER_CONFIRMED: "bg-info/10 text-info",
  ORDER_PREPARING: "bg-warning/15 text-warning-foreground",
  ORDER_READY: "bg-accent/15 text-accent",
  ORDER_COMPLETED: "bg-success/10 text-success",
  ORDER_CANCELLED: "bg-destructive/10 text-destructive",
  ANNOUNCEMENT: "bg-primary/10 text-primary",
};

function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  return (
    <div>
      <PageHeader
        title="Notifications"
        description={
          unreadCount > 0
            ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
            : "You're all caught up."
        }
        actions={
          unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              Mark all as read
            </Button>
          )
        }
      />
      {notifications.length === 0 ? (
        <Card>
          <EmptyState
            icon={BellOff}
            title="No notifications"
            description="Order updates and announcements will appear here."
          />
        </Card>
      ) : (
        <Card className="divide-y divide-border">
          {notifications.map((n) => {
            const Icon = ICONS[n.type] ?? Bell;
            return (
              <div
                key={n.id}
                className={`p-4 sm:p-5 grid grid-cols-[40px_minmax(0,1fr)_auto] gap-4 items-start ${
                  !n.read ? "bg-primary/[0.04]" : ""
                }`}
              >
                <div
                  className={`h-10 w-10 rounded-full flex items-center justify-center ${COLORS[n.type]}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm">{n.title}</p>
                    {!n.read && (
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {n.message}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <span className="text-muted-foreground">
                      {relativeTime(n.createdAt)}
                    </span>
                    {n.orderId && (
                      <Link
                        to={`/orders/${n.orderId}`}
                        className="font-medium text-primary hover:underline"
                      >
                        View order →
                      </Link>
                    )}
                  </div>
                </div>
                {!n.read && (
                  <button
                    onClick={() => markRead(n.id)}
                    className="text-xs text-primary hover:underline shrink-0"
                  >
                    Mark read
                  </button>
                )}
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}

export default NotificationsPage;
