import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useMemo } from "react";
import { useState } from "react";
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

const CATEGORY_COLORS: Record<string, string> = {
  Electronics: "bg-blue-100 text-blue-600",
  Clothing: "bg-purple-100 text-purple-600",
  Home: "bg-green-100 text-green-600",
  Books: "bg-amber-100 text-amber-600",
  Sports: "bg-rose-100 text-rose-600",
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function priorityColor(p: string) {
  if (p === "High") return "bg-rose-100 text-rose-600";
  if (p === "Medium") return "bg-amber-100 text-amber-600";
  return "bg-green-100 text-green-600";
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

  // Sample events if none loaded yet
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
    <div className="p-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {getGreeting()}, {isLoggedIn ? principalName : "User"}!
          </h1>
          <p className="text-muted-foreground mt-1">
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Schedule */}
        <div className="bg-card rounded-2xl shadow-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-accent" />
              <h2 className="font-semibold text-foreground">
                Your Daily Schedule
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("planner")}
              className="text-xs text-accent hover:underline flex items-center gap-1 font-medium"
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
                className="flex items-center gap-3 p-3 rounded-xl bg-background"
              >
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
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
              className="mt-4 w-full text-xs text-accent hover:underline text-center font-medium"
              data-ocid="dashboard.login_for_schedule.button"
            >
              Sign in to manage your schedule
            </button>
          )}
        </div>

        {/* Pending Tasks */}
        <div className="bg-card rounded-2xl shadow-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <CheckSquare size={18} className="text-accent" />
              <h2 className="font-semibold text-foreground">Pending Tasks</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("tasks")}
              className="text-xs text-accent hover:underline flex items-center gap-1 font-medium"
              data-ocid="dashboard.tasks.link"
            >
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {displayTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-background"
              >
                <div className="w-4 h-4 rounded border-2 border-border flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {task.title}
                  </p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock size={10} /> Due {task.dueDate}
                  </p>
                </div>
                <Badge
                  className={`text-xs px-2 py-0.5 ${priorityColor(task.priority)} border-0`}
                >
                  {task.priority}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Marketplace */}
      <div className="bg-card rounded-2xl shadow-card p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} className="text-accent" />
            <h2 className="font-semibold text-foreground">
              Explore Marketplace
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("marketplace")}
            className="text-xs text-accent hover:underline flex items-center gap-1 font-medium"
            data-ocid="dashboard.marketplace.link"
          >
            Browse all <ChevronRight size={12} />
          </button>
        </div>

        <div className="relative mb-5">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background border-border"
            data-ocid="dashboard.search_input"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayProducts.map((product, i) => {
            const Icon = CATEGORY_ICONS[product.category] ?? ShoppingBag;
            const colorClass =
              CATEGORY_COLORS[product.category] ?? "bg-gray-100 text-gray-600";
            return (
              <div
                key={product.id}
                className="border border-border rounded-xl overflow-hidden hover:shadow-card-md transition-shadow"
                data-ocid={`dashboard.product.item.${i + 1}`}
              >
                <div
                  className={`h-24 flex items-center justify-center ${colorClass.split(" ")[0]} bg-opacity-30`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass}`}
                  >
                    <Icon size={22} />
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
                    <span className="font-bold text-sm text-foreground">
                      ${product.price.toFixed(2)}
                    </span>
                    <div className="flex items-center gap-1">
                      <Star size={11} fill="#F2C94C" stroke="#F2C94C" />
                      <span className="text-xs text-muted-foreground">
                        {product.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate("marketplace")}
                    className="mt-2 w-full text-xs bg-primary text-primary-foreground rounded-lg py-1.5 font-medium hover:bg-primary/90 transition-colors"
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
