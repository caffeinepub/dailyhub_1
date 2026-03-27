import { Input } from "@/components/ui/input";
import {
  Book,
  Calendar,
  CheckSquare,
  ChevronRight,
  Clock,
  Dumbbell,
  Home,
  Laptop,
  Search,
  Shirt,
  ShoppingBag,
  Star,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { Page } from "../App";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetEvents, useGetProducts, useGetTasks } from "../hooks/useQueries";

const CATEGORY_ICONS: Record<
  string,
  React.ComponentType<{ size?: number; className?: string }>
> = {
  Electronics: Laptop,
  Clothing: Shirt,
  Home: Home,
  Books: Book,
  Sports: Dumbbell,
};

const CATEGORY_COLORS: Record<string, { bg: string; icon: string }> = {
  Electronics: {
    bg: "oklch(0.65 0.22 200 / 0.1)",
    icon: "oklch(0.65 0.22 200)",
  },
  Clothing: { bg: "oklch(0.68 0.18 320 / 0.1)", icon: "oklch(0.68 0.18 320)" },
  Home: { bg: "oklch(0.65 0.2 155 / 0.1)", icon: "oklch(0.65 0.2 155)" },
  Books: { bg: "oklch(0.72 0.18 75 / 0.12)", icon: "oklch(0.72 0.18 75)" },
  Sports: { bg: "oklch(0.65 0.18 25 / 0.1)", icon: "oklch(0.65 0.18 25)" },
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function priorityBadge(p: string): {
  bg: string;
  color: string;
  border: string;
} {
  if (p === "High")
    return {
      bg: "oklch(0.72 0.18 75 / 0.12)",
      color: "oklch(0.78 0.18 75)",
      border: "oklch(0.72 0.18 75 / 0.3)",
    };
  if (p === "Medium")
    return {
      bg: "oklch(0.65 0.22 200 / 0.12)",
      color: "oklch(0.65 0.22 200)",
      border: "oklch(0.65 0.22 200 / 0.3)",
    };
  return {
    bg: "oklch(0.58 0.02 80 / 0.12)",
    color: "oklch(0.58 0.02 80)",
    border: "oklch(0.58 0.02 80 / 0.3)",
  };
}

export default function Dashboard({
  onNavigate,
}: { onNavigate: (p: Page) => void }) {
  const { identity } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const [search, setSearch] = useState("");

  const { data: events = [] } = useGetEvents();
  const { data: tasks = [] } = useGetTasks();
  const { data: products = [] } = useGetProducts();

  const today = new Date().toISOString().split("T")[0];
  const todayEvents = useMemo(
    () => events.filter((e) => e.date === today).slice(0, 3),
    [events, today],
  );
  const pendingTasks = useMemo(
    () => tasks.filter((t) => !t.completed).slice(0, 4),
    [tasks],
  );

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase();
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [products, search]);

  const principalName = identity
    ? identity.getPrincipal().toString().slice(0, 8)
    : "there";

  const displayEvents =
    todayEvents.length > 0
      ? todayEvents
      : [
          {
            id: "1",
            title: "Team Standup",
            startTime: "09:00",
            endTime: "09:30",
            date: today,
            color: "#2F80ED",
            description: "",
          },
          {
            id: "2",
            title: "Design Review",
            startTime: "11:00",
            endTime: "12:00",
            date: today,
            color: "#65B741",
            description: "",
          },
          {
            id: "3",
            title: "Product Meeting",
            startTime: "15:00",
            endTime: "16:00",
            date: today,
            color: "#D26A7A",
            description: "",
          },
        ];

  const displayTasks =
    pendingTasks.length > 0
      ? pendingTasks
      : [
          {
            id: "1",
            title: "Finalize Q3 Report",
            dueDate: today,
            priority: "High",
            completed: false,
          },
          {
            id: "2",
            title: "Update product roadmap",
            dueDate: today,
            priority: "Medium",
            completed: false,
          },
          {
            id: "3",
            title: "Review pull requests",
            dueDate: today,
            priority: "Low",
            completed: false,
          },
        ];

  const sampleProducts = [
    {
      id: "p1",
      name: "Wireless Headphones",
      category: "Electronics",
      price: 79.99,
      rating: 4.5,
      description: "",
      imageUrl: "",
    },
    {
      id: "p2",
      name: "Yoga Mat Premium",
      category: "Sports",
      price: 34.99,
      rating: 4.8,
      description: "",
      imageUrl: "",
    },
    {
      id: "p3",
      name: "Modern Desk Lamp",
      category: "Home",
      price: 45.0,
      rating: 4.2,
      description: "",
      imageUrl: "",
    },
    {
      id: "p4",
      name: "JavaScript Bible",
      category: "Books",
      price: 29.99,
      rating: 4.7,
      description: "",
      imageUrl: "",
    },
    {
      id: "p5",
      name: "Classic Polo Shirt",
      category: "Clothing",
      price: 24.99,
      rating: 4.1,
      description: "",
      imageUrl: "",
    },
    {
      id: "p6",
      name: "Smart Fitness Band",
      category: "Electronics",
      price: 59.99,
      rating: 4.4,
      description: "",
      imageUrl: "",
    },
  ];

  const displayProducts =
    filteredProducts.length > 0
      ? filteredProducts
      : sampleProducts
          .filter(
            (p) =>
              !search ||
              p.name.toLowerCase().includes(search.toLowerCase()) ||
              p.category.toLowerCase().includes(search.toLowerCase()),
          )
          .slice(0, 6);

  return (
    <div className="p-4 md:p-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h1 className="font-display text-xl md:text-3xl font-bold holo-text">
            {getGreeting()}, {isLoggedIn ? principalName : "User"}!
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* Two-column row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-4 md:mb-8">
        {/* Schedule */}
        <div className="holo-card rounded-2xl p-4 md:p-6">
          <div className="flex items-center justify-between mb-4 md:mb-5">
            <div className="flex items-center gap-2">
              <Calendar size={18} style={{ color: "oklch(0.65 0.22 200)" }} />
              <h2 className="font-semibold text-foreground text-sm md:text-base">
                Your Daily Schedule
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("planner")}
              className="text-xs hover:underline flex items-center gap-1 font-medium"
              style={{ color: "oklch(0.65 0.22 200)" }}
              data-ocid="dashboard.planner.link"
            >
              View all <ChevronRight size={12} />
            </button>
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            {new Date().toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          <div className="space-y-3">
            {displayEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{
                  background: "oklch(0.12 0.025 255 / 0.6)",
                  border: "1px solid oklch(0.65 0.15 200 / 0.15)",
                }}
              >
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0 ring-2 ring-current/20"
                  style={{ backgroundColor: ev.color || "#2F80ED" }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {ev.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {ev.startTime} – {ev.endTime}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {!isLoggedIn && (
            <button
              type="button"
              onClick={() => onNavigate("planner")}
              className="mt-4 w-full text-xs hover:underline text-center font-medium"
              style={{ color: "oklch(0.65 0.22 200)" }}
              data-ocid="dashboard.login_for_schedule.button"
            >
              Sign in to manage your schedule
            </button>
          )}
        </div>

        {/* Pending Tasks */}
        <div className="holo-card rounded-2xl p-4 md:p-6">
          <div className="flex items-center justify-between mb-4 md:mb-5">
            <div className="flex items-center gap-2">
              <CheckSquare size={18} style={{ color: "oklch(0.72 0.18 75)" }} />
              <h2 className="font-semibold text-foreground text-sm md:text-base">
                Pending Tasks
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("tasks")}
              className="text-xs hover:underline flex items-center gap-1 font-medium"
              style={{ color: "oklch(0.65 0.22 200)" }}
              data-ocid="dashboard.tasks.link"
            >
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {displayTasks.map((task) => {
              const pb = priorityBadge(task.priority);
              return (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-xl"
                  style={{
                    background: "oklch(0.12 0.025 255 / 0.6)",
                    border: "1px solid oklch(0.65 0.15 200 / 0.15)",
                  }}
                >
                  <div
                    className="w-4 h-4 rounded flex-shrink-0"
                    style={{ border: "2px solid oklch(0.72 0.18 75 / 0.5)" }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {task.title}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock size={10} /> Due {task.dueDate}
                    </p>
                  </div>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0"
                    style={{
                      background: pb.bg,
                      color: pb.color,
                      border: `1px solid ${pb.border}`,
                    }}
                  >
                    {task.priority}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Marketplace */}
      <div className="holo-card rounded-2xl p-4 md:p-6">
        <div className="flex items-center justify-between mb-4 md:mb-5">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} style={{ color: "oklch(0.72 0.18 75)" }} />
            <h2 className="font-semibold text-foreground text-sm md:text-base">
              Explore Marketplace
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("marketplace")}
            className="text-xs hover:underline flex items-center gap-1 font-medium"
            style={{ color: "oklch(0.65 0.22 200)" }}
            data-ocid="dashboard.marketplace.link"
          >
            Browse all <ChevronRight size={12} />
          </button>
        </div>

        <div className="relative mb-4 md:mb-5">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            style={{
              background: "oklch(0.12 0.025 255 / 0.8)",
              borderColor: "oklch(0.65 0.15 200 / 0.25)",
            }}
            data-ocid="dashboard.search_input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayProducts.map((product, i) => {
            const Icon = CATEGORY_ICONS[product.category] ?? ShoppingBag;
            const colors = CATEGORY_COLORS[product.category] ?? {
              bg: "oklch(0.20 0.03 260 / 0.5)",
              icon: "oklch(0.58 0.02 80)",
            };
            return (
              <div
                key={product.id}
                className="rounded-xl overflow-hidden transition-all duration-300 hover:shadow-holo"
                style={{
                  border: "1px solid oklch(0.65 0.15 200 / 0.2)",
                  background: "oklch(0.14 0.025 255 / 0.7)",
                }}
                data-ocid={`dashboard.product.item.${i + 1}`}
              >
                <div
                  className="h-24 flex items-center justify-center"
                  style={{ background: colors.bg }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{
                      background: `${colors.bg}`,
                      border: `1px solid ${colors.icon}40`,
                    }}
                  >
                    <span style={{ color: colors.icon }}>
                      <Icon size={22} />
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm text-foreground truncate">
                    {product.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {product.category}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span
                      className="font-bold text-sm"
                      style={{ color: "oklch(0.72 0.18 75)" }}
                    >
                      ${product.price.toFixed(2)}
                    </span>
                    <div className="flex items-center gap-1">
                      <Star
                        size={11}
                        style={{
                          fill: "oklch(0.72 0.18 75)",
                          stroke: "oklch(0.72 0.18 75)",
                        }}
                      />
                      <span className="text-xs text-muted-foreground">
                        {product.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate("marketplace")}
                    className="btn-gold mt-2 w-full text-xs rounded-lg py-1.5 font-medium"
                    data-ocid={`dashboard.product.view_button.${i + 1}`}
                  >
                    View Item
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
