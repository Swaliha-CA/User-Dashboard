import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Bell,
  HelpCircle,
  Home,
  ListOrdered,
  LogOut,
  Moon,
  QrCode,
  ShoppingCart,
  Sun,
  User as UserIcon,
  UtensilsCrossed,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useNotifications } from "@/context/NotificationContext";
import { useTheme } from "@/context/ThemeContext";

const BOTTOM_NAV = [
  { to: "/dashboard", label: "Home", icon: Home },
  { to: "/orders", label: "My Orders", icon: ListOrdered },
  { to: "/qr", label: "QR", icon: QrCode },
  { to: "/profile", label: "Profile", icon: UserIcon },
] as const;

function isActive(path: string, to: string): boolean {
  if (to === "/dashboard") {
    return path === "/" || path === "/dashboard" || path.startsWith("/menu");
  }
  if (to === "/orders") {
    return path.startsWith("/orders");
  }
  return path.startsWith(to);
}

export function AppLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = useLocation().pathname;
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { unreadCount } = useNotifications();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-card/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-3 px-4 sm:px-6 h-16 max-w-7xl mx-auto w-full">
          <Link to="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-lg bg-accent flex items-center justify-center shrink-0">
              <UtensilsCrossed className="h-5 w-5 text-accent-foreground" />
            </div>
            <div className="min-w-0 hidden sm:block">
              <p className="font-display font-semibold text-sm leading-tight truncate">
                Campus Canteen
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {pageTitle(pathname)}
              </p>
            </div>
          </Link>

          <div className="flex-1" />

          <Link
            to="/menu"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-md text-sm font-medium text-foreground hover:bg-muted"
          >
            <UtensilsCrossed className="h-4 w-4" />
            Today's Menu
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-md hover:bg-muted text-foreground"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <Link
            to="/cart"
            className="relative p-2 rounded-md hover:bg-muted text-foreground"
            aria-label="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-accent text-accent-foreground text-[10px] font-semibold rounded-full min-w-4 h-4 px-1 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          <Link
            to="/notifications"
            className="relative p-2 rounded-md hover:bg-muted text-foreground"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] font-semibold rounded-full min-w-4 h-4 px-1 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </Link>

          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted"
            >
              <Avatar user={user} />
              <span className="hidden md:block text-sm font-medium text-foreground max-w-32 truncate">
                {user?.name ?? "Guest"}
              </span>
            </button>
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-popover text-popover-foreground border border-border rounded-lg shadow-elevated z-20 overflow-hidden">
                  <div className="px-4 py-3 border-b border-border">
                    <p className="text-sm font-medium truncate">{user?.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user?.email}
                    </p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted"
                  >
                    <UserIcon className="h-4 w-4" /> Profile
                  </Link>
                  <Link
                    to="/help"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted"
                  >
                    <HelpCircle className="h-4 w-4" /> Help
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted border-t border-border text-destructive"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 py-6 pb-28 sm:pb-32 max-w-7xl w-full mx-auto">
        {children}
      </main>

      <BottomNav pathname={pathname} />
    </div>
  );
}

function BottomNav({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[min(96vw,440px)]"
    >
      <ul
        className="grid grid-cols-4 items-stretch gap-1 rounded-2xl border border-border bg-card/95 backdrop-blur p-1.5 shadow-elevated"
      >
        {BOTTOM_NAV.map((item) => {
          const active = isActive(pathname, item.to);
          const Icon = item.icon;
          return (
            <li key={item.to} className="min-w-0">
              <Link
                to={item.to}
                className={`group flex flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-2 text-[11px] font-medium transition-all duration-200 ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm scale-[1.02]"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon
                  className={`h-5 w-5 transition-transform duration-200 ${
                    active ? "scale-110" : "group-hover:scale-105"
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Avatar({ user }: { user: ReturnType<typeof useAuth>["user"] }) {
  const initials =
    user?.name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ?? "?";
  if (user?.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name}
        className="h-8 w-8 rounded-full object-cover border border-border"
      />
    );
  }
  return (
    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
      {initials}
    </div>
  );
}

function pageTitle(path: string): string {
  if (path === "/" || path.startsWith("/dashboard")) return "Home";
  if (path.startsWith("/menu")) return "Today's Menu";
  if (path.startsWith("/orders")) return "My Orders";
  if (path.startsWith("/qr")) return "Pickup QR";
  if (path.startsWith("/notifications")) return "Notifications";
  if (path.startsWith("/profile")) return "Profile";
  if (path.startsWith("/help")) return "Help";
  if (path.startsWith("/cart")) return "Cart";
  if (path.startsWith("/checkout")) return "Checkout";
  return "Campus Canteen";
}
