import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  CalendarDays,
  CheckSquare,
  ClipboardList,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import { type ReactNode, useState } from "react";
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
  const [drawerOpen, setDrawerOpen] = useState(false);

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

  function handleNavigate(page: Page) {
    onNavigate(page);
    setDrawerOpen(false);
  }

  const sidebarStyle = {
    background:
      "linear-gradient(180deg, oklch(0.10 0.03 260) 0%, oklch(0.14 0.025 255) 100%)",
    borderRight: "1px solid oklch(0.65 0.15 200 / 0.15)",
    boxShadow: "2px 0 20px oklch(0.65 0.22 200 / 0.12)",
  };

  const NavList = ({ onItemClick }: { onItemClick: (p: Page) => void }) => (
    <nav className="flex-1 px-3 space-y-1">
      {navItems.map((item) => {
        const isActive = currentPage === item.id;
        return (
          <button
            type="button"
            key={item.id}
            data-ocid={`nav.${item.id}.link`}
            onClick={() => onItemClick(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              isActive
                ? "border-l-2 border-amber-400 pl-[10px] text-amber-300"
                : "text-sidebar-foreground/70 hover:text-cyan-200 hover:bg-cyan-500/10"
            }`}
            style={
              isActive
                ? {
                    background:
                      "linear-gradient(90deg, oklch(0.72 0.18 75 / 0.15) 0%, oklch(0.65 0.22 200 / 0.08) 100%)",
                    boxShadow: "0 0 12px oklch(0.72 0.18 75 / 0.15)",
                  }
                : {}
            }
          >
            <span className={isActive ? "text-amber-400" : ""}>
              {item.icon}
            </span>
            <span className="flex-1 text-left">{item.label}</span>
            {item.badge !== undefined && (
              <Badge
                className="text-xs px-1.5 py-0 min-w-[20px] justify-center border-0"
                style={{
                  background: "oklch(0.65 0.22 200 / 0.85)",
                  color: "oklch(0.08 0.02 200)",
                }}
                data-ocid="nav.cart.badge"
              >
                {item.badge}
              </Badge>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      {/* ── Desktop Sidebar (md+) ── */}
      <aside
        className="hidden md:flex w-60 flex-shrink-0 flex-col"
        style={sidebarStyle}
      >
        {/* Brand */}
        <div className="flex items-center px-5 py-6">
          <div className="holo-text font-display font-bold text-xl tracking-wide">
            <img
              src="/assets/generated/taskertech-logo-transparent.dim_400x100.png"
              alt="TaskerTech"
              className="h-8 w-auto object-contain"
              style={{
                filter: "drop-shadow(0 0 8px oklch(0.72 0.18 75 / 0.6))",
              }}
            />
          </div>
        </div>

        <NavList onItemClick={onNavigate} />

        {/* Bottom utilities */}
        <div className="px-3 pb-6 space-y-1">
          <div
            className="mb-3 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, oklch(0.65 0.22 200 / 0.3), transparent)",
            }}
          />
          {isLoggedIn && (
            <div className="flex items-center gap-2.5 px-3 py-2">
              <Avatar className="w-7 h-7">
                <AvatarFallback
                  className="text-xs font-bold"
                  style={{
                    background: "oklch(0.65 0.22 200 / 0.3)",
                    color: "oklch(0.88 0.02 75)",
                  }}
                >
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
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-cyan-200 hover:bg-cyan-500/10 transition-colors"
            data-ocid="nav.settings.link"
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
          {isLoggedIn ? (
            <button
              type="button"
              onClick={() => clear()}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-cyan-200 hover:bg-cyan-500/10 transition-colors"
              data-ocid="nav.logout.button"
            >
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => login()}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-cyan-200 hover:bg-cyan-500/10 transition-colors"
              data-ocid="nav.login.button"
            >
              <LogIn size={18} />
              <span>Login</span>
            </button>
          )}
        </div>
      </aside>

      {/* ── Mobile Top Navbar ── */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-14"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.10 0.03 260) 0%, oklch(0.13 0.028 258) 100%)",
          borderBottom: "1px solid oklch(0.65 0.15 200 / 0.2)",
          boxShadow: "0 2px 20px oklch(0.65 0.22 200 / 0.12)",
        }}
      >
        <div className="flex items-center">
          <img
            src="/assets/generated/taskertech-logo-transparent.dim_400x100.png"
            alt="TaskerTech"
            className="h-7 w-auto object-contain"
            style={{ filter: "drop-shadow(0 0 6px oklch(0.72 0.18 75 / 0.5))" }}
          />
        </div>
        <div className="flex items-center gap-2">
          {cartCount > 0 && (
            <span
              className="w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold"
              style={{
                background: "oklch(0.65 0.22 200 / 0.85)",
                color: "oklch(0.08 0.02 200)",
              }}
            >
              {cartCount}
            </span>
          )}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="p-2 rounded-lg text-sidebar-foreground/80 hover:text-cyan-200 hover:bg-cyan-500/10 transition-colors"
            data-ocid="nav.hamburger.button"
            aria-label="Open navigation menu"
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      {/* ── Mobile Drawer ── */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side="left"
          className="w-72 p-0 border-0"
          style={{
            background:
              "linear-gradient(180deg, oklch(0.10 0.03 260) 0%, oklch(0.14 0.025 255) 100%)",
            borderRight: "1px solid oklch(0.65 0.15 200 / 0.2)",
          }}
        >
          <SheetHeader className="px-5 pt-6 pb-2">
            <SheetTitle className="flex items-center">
              <img
                src="/assets/generated/taskertech-logo-transparent.dim_400x100.png"
                alt="TaskerTech"
                className="h-8 w-auto object-contain"
                style={{
                  filter: "drop-shadow(0 0 8px oklch(0.72 0.18 75 / 0.6))",
                }}
              />
            </SheetTitle>
          </SheetHeader>

          <div className="flex flex-col h-[calc(100%-80px)]">
            <NavList onItemClick={handleNavigate} />

            <div className="px-3 pb-6 space-y-1 mt-auto">
              <div
                className="mb-3 h-px"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, oklch(0.65 0.22 200 / 0.3), transparent)",
                }}
              />
              {isLoggedIn && (
                <div className="flex items-center gap-2.5 px-3 py-2">
                  <Avatar className="w-7 h-7">
                    <AvatarFallback
                      className="text-xs font-bold"
                      style={{
                        background: "oklch(0.65 0.22 200 / 0.3)",
                        color: "oklch(0.88 0.02 75)",
                      }}
                    >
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
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-cyan-200 hover:bg-cyan-500/10 transition-colors"
              >
                <Settings size={18} />
                <span>Settings</span>
              </button>
              {isLoggedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    clear();
                    setDrawerOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-cyan-200 hover:bg-cyan-500/10 transition-colors"
                  data-ocid="nav.drawer.logout.button"
                >
                  <LogOut size={18} />
                  <span>Logout</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    login();
                    setDrawerOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/70 hover:text-cyan-200 hover:bg-cyan-500/10 transition-colors"
                  data-ocid="nav.drawer.login.button"
                >
                  <LogIn size={18} />
                  <span>Login</span>
                </button>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-auto bg-background md:min-h-screen">
        <div className="h-14 md:hidden" />
        {children}
        <div className="h-16 md:hidden" />
      </main>

      {/* ── Mobile Bottom Tab Bar ── */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 flex"
        style={{
          background:
            "linear-gradient(180deg, oklch(0.13 0.028 258) 0%, oklch(0.10 0.03 260) 100%)",
          borderTop: "1px solid oklch(0.65 0.15 200 / 0.2)",
          boxShadow: "0 -2px 20px oklch(0.65 0.22 200 / 0.1)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {navItems.map((item) => {
          const isActive = currentPage === item.id;
          return (
            <button
              type="button"
              key={item.id}
              data-ocid={`nav.bottom.${item.id}.link`}
              onClick={() => onNavigate(item.id)}
              className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 text-[10px] font-medium transition-all duration-200 relative"
              style={
                isActive
                  ? { color: "oklch(0.72 0.18 75)" }
                  : { color: "oklch(0.58 0.02 80)" }
              }
            >
              {isActive && (
                <span
                  className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full"
                  style={{
                    background:
                      "linear-gradient(90deg, oklch(0.65 0.22 200), oklch(0.72 0.18 75), oklch(0.65 0.22 200))",
                    boxShadow: "0 0 8px oklch(0.72 0.18 75 / 0.8)",
                  }}
                />
              )}
              <span className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold"
                    style={{
                      background: "oklch(0.65 0.22 200 / 0.85)",
                      color: "oklch(0.08 0.02 200)",
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
