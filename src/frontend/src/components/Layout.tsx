import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  CalendarDays,
  CheckSquare,
  ClipboardList,
  LayoutDashboard,
  LogIn,
  LogOut,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

type NavItem = {
  id: Page;
  label: string;
  icon: ReactNode;
  badge?: number;
};

export default function Layout({
  currentPage,
  onNavigate,
  cartCount,
  children,
}: {
  currentPage: Page;
  onNavigate: (p: Page) => void;
  cartCount: number;
  children: ReactNode;
}) {
  const { identity, login, clear } = useInternetIdentity();
  const isLoggedIn = !!identity;

  const navItems: NavItem[] = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: <LayoutDashboard size={18} />,
    },
    { id: "planner", label: "Planner", icon: <CalendarDays size={18} /> },
    { id: "tasks", label: "Tasks", icon: <CheckSquare size={18} /> },
    {
      id: "marketplace",
      label: "Marketplace",
      icon: <ShoppingBag size={18} />,
    },
    {
      id: "cart",
      label: "Cart",
      icon: <ShoppingCart size={18} />,
      badge: cartCount > 0 ? cartCount : undefined,
    },
    { id: "orders", label: "Orders", icon: <ClipboardList size={18} /> },
  ];

  const principalShort = identity?.getPrincipal().toString().slice(0, 5) ?? "";

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside
        className="w-60 flex-shrink-0 flex flex-col"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.265 0.038 230) 0%, oklch(0.31 0.043 225) 100%)",
        }}
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5 px-5 py-6">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
            <Sparkles size={16} className="text-accent-foreground" />
          </div>
          <span className="text-sidebar-foreground font-bold text-lg tracking-tight">
            DailyHub
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => (
            <button
              type="button"
              key={item.id}
              data-ocid={`nav.${item.id}.link`}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                currentPage === item.id
                  ? "bg-sidebar-accent text-sidebar-foreground"
                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              <span
                className={
                  currentPage === item.id ? "text-sidebar-primary" : ""
                }
              >
                {item.icon}
              </span>
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge !== undefined && (
                <Badge
                  className="bg-accent text-accent-foreground text-xs px-1.5 py-0 min-w-[20px] justify-center"
                  data-ocid="nav.cart.badge"
                >
                  {item.badge}
                </Badge>
              )}
            </button>
          ))}
        </nav>

        {/* Bottom utilities */}
        <div className="px-3 pb-6 space-y-1">
          <div className="border-t border-sidebar-border mb-3" />
          {isLoggedIn && (
            <div className="flex items-center gap-2.5 px-3 py-2">
              <Avatar className="w-7 h-7">
                <AvatarFallback className="text-xs bg-accent text-accent-foreground">
                  {principalShort.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-sidebar-foreground/70 text-xs truncate flex-1">
                {principalShort}...
              </span>
            </div>
          )}
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors"
            data-ocid="nav.settings.link"
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
          {isLoggedIn ? (
            <button
              type="button"
              onClick={() => clear()}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors"
              data-ocid="nav.logout.button"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => login()}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors"
              data-ocid="nav.login.button"
            >
              <LogIn size={18} />
              <span>Login</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto bg-background">{children}</main>
    </div>
  );
}
