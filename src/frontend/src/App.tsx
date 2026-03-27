import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import Layout from "./components/Layout";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import Cart from "./pages/Cart";
import Dashboard from "./pages/Dashboard";
import LoginPage from "./pages/LoginPage";
import Marketplace from "./pages/Marketplace";
import Orders from "./pages/Orders";
import Planner from "./pages/Planner";
import Tasks from "./pages/Tasks";

export type Page =
  | "dashboard"
  | "planner"
  | "tasks"
  | "marketplace"
  | "cart"
  | "orders";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const { identity, isInitializing } = useInternetIdentity();

  const isLoggedIn = !!identity;

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm">Loading TaskerTech...</p>
        </div>
      </div>
    );
  }

  const protectedPages: Page[] = ["planner", "tasks", "cart", "orders"];
  const requiresAuth = protectedPages.includes(currentPage);

  if (requiresAuth && !isLoggedIn) {
    return (
      <Layout
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        cartCount={0}
      >
        <LoginPage onNavigate={setCurrentPage} />
      </Layout>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard onNavigate={setCurrentPage} />;
      case "planner":
        return <Planner />;
      case "tasks":
        return <Tasks />;
      case "marketplace":
        return <Marketplace onNavigate={setCurrentPage} />;
      case "cart":
        return <Cart onNavigate={setCurrentPage} />;
      case "orders":
        return <Orders />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  };

  return (
    <>
      <AppWithCart
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        isLoggedIn={isLoggedIn}
      >
        {renderPage()}
      </AppWithCart>
      <Toaster position="top-right" richColors />
    </>
  );
}

import type { ReactNode } from "react";
import { useGetCart } from "./hooks/useQueries";

function AppWithCart({
  currentPage,
  onNavigate,
  isLoggedIn,
  children,
}: {
  currentPage: Page;
  onNavigate: (p: Page) => void;
  isLoggedIn: boolean;
  children: ReactNode;
}) {
  const { data: cart } = useGetCart(isLoggedIn);
  const cartCount =
    cart?.reduce((sum, item) => sum + Number(item.quantity), 0) ?? 0;

  return (
    <Layout
      currentPage={currentPage}
      onNavigate={onNavigate}
      cartCount={cartCount}
    >
      {children}
    </Layout>
  );
}
