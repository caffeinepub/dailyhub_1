import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Book,
  Dumbbell,
  Home,
  Laptop,
  Loader2,
  Search,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { Page } from "../App";
import type { Product } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddToCart,
  useGetProducts,
  useSeedProducts,
} from "../hooks/useQueries";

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

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: "p1",
    name: "Wireless Noise-Cancelling Headphones",
    category: "Electronics",
    price: 79.99,
    rating: 4.5,
    description: "Premium audio experience with 30hr battery",
    imageUrl: "",
  },
  {
    id: "p2",
    name: "Yoga Mat Premium",
    category: "Sports",
    price: 34.99,
    rating: 4.8,
    description: "Non-slip, eco-friendly yoga mat",
    imageUrl: "",
  },
  {
    id: "p3",
    name: "Modern Desk Lamp",
    category: "Home",
    price: 45.0,
    rating: 4.2,
    description: "LED lamp with adjustable brightness",
    imageUrl: "",
  },
  {
    id: "p4",
    name: "JavaScript: The Good Parts",
    category: "Books",
    price: 29.99,
    rating: 4.7,
    description: "Essential JS programming guide",
    imageUrl: "",
  },
  {
    id: "p5",
    name: "Classic Polo Shirt",
    category: "Clothing",
    price: 24.99,
    rating: 4.1,
    description: "Breathable cotton blend polo",
    imageUrl: "",
  },
  {
    id: "p6",
    name: "Smart Fitness Band",
    category: "Electronics",
    price: 59.99,
    rating: 4.4,
    description: "Track activity, heart rate, and sleep",
    imageUrl: "",
  },
  {
    id: "p7",
    name: "Adjustable Dumbbell Set",
    category: "Sports",
    price: 129.99,
    rating: 4.6,
    description: "5-50 lb adjustable resistance",
    imageUrl: "",
  },
  {
    id: "p8",
    name: "Ergonomic Office Chair",
    category: "Home",
    price: 249.99,
    rating: 4.3,
    description: "Lumbar support, mesh back design",
    imageUrl: "",
  },
  {
    id: "p9",
    name: "The Clean Coder",
    category: "Books",
    price: 22.99,
    rating: 4.5,
    description: "Professional conduct for programmers",
    imageUrl: "",
  },
  {
    id: "p10",
    name: "Running Sneakers Pro",
    category: "Clothing",
    price: 89.99,
    rating: 4.6,
    description: "Lightweight performance running shoes",
    imageUrl: "",
  },
  {
    id: "p11",
    name: "Mechanical Keyboard",
    category: "Electronics",
    price: 109.99,
    rating: 4.7,
    description: "Tactile typing with RGB backlight",
    imageUrl: "",
  },
  {
    id: "p12",
    name: "Aromatherapy Diffuser",
    category: "Home",
    price: 38.0,
    rating: 4.4,
    description: "Ultrasonic diffuser with LED mood light",
    imageUrl: "",
  },
];

const ALL_CATEGORIES = [
  "All",
  "Electronics",
  "Clothing",
  "Home",
  "Books",
  "Sports",
];

export default function Marketplace({
  onNavigate,
}: { onNavigate: (p: Page) => void }) {
  const { identity } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const { data: products = [], isLoading } = useGetProducts();
  const addToCart = useAddToCart();
  const seedProducts = useSeedProducts();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const displayProducts = products.length > 0 ? products : SAMPLE_PRODUCTS;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return displayProducts.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      const matchCategory = category === "All" || p.category === category;
      return matchSearch && matchCategory;
    });
  }, [displayProducts, search, category]);

  async function handleAddToCart(product: Product) {
    if (!isLoggedIn) {
      toast.info("Please sign in to add items to cart");
      return;
    }
    if (products.length === 0) {
      toast.info("Sample data — sign in and seed products to use the cart");
      return;
    }
    try {
      await addToCart.mutateAsync({
        productId: product.id,
        quantity: BigInt(1),
      });
      toast.success(`${product.name} added to cart!`);
    } catch {
      toast.error("Failed to add to cart");
    }
  }

  async function handleSeed() {
    try {
      await seedProducts.mutateAsync();
      toast.success("Products seeded!");
    } catch {
      toast.error("Failed to seed products");
    }
  }

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <div>
          <h1
            className="font-display text-xl md:text-2xl font-bold"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.92 0.025 75), oklch(0.72 0.18 75))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Marketplace
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Discover and shop products
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isLoggedIn && products.length === 0 && (
            <Button
              variant="outline"
              onClick={handleSeed}
              disabled={seedProducts.isPending}
              size="sm"
              data-ocid="marketplace.seed.button"
            >
              {seedProducts.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles size={14} className="mr-2" />
              )}
              <span className="hidden sm:inline">Load Products</span>
              <span className="sm:hidden">Load</span>
            </Button>
          )}
          {isLoggedIn && (
            <button
              type="button"
              onClick={() => onNavigate("cart")}
              className="btn-gold flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
              data-ocid="marketplace.cart.button"
            >
              <ShoppingCart size={16} />
              <span className="hidden sm:inline">View Cart</span>
              <span className="sm:hidden">Cart</span>
            </button>
          )}
        </div>
      </div>

      {/* Search + filters */}
      <div className="holo-card rounded-2xl p-4 md:p-5 mb-4 md:mb-6">
        <div className="relative mb-3 md:mb-4">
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
            data-ocid="marketplace.search_input"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setCategory(cat)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200"
              style={
                category === cat
                  ? {
                      background:
                        "linear-gradient(135deg, oklch(0.72 0.18 75 / 0.25), oklch(0.65 0.22 200 / 0.15))",
                      color: "oklch(0.78 0.18 75)",
                      border: "1px solid oklch(0.72 0.18 75 / 0.4)",
                    }
                  : {
                      background: "oklch(0.20 0.03 260 / 0.8)",
                      color: "oklch(0.58 0.02 80)",
                      border: "1px solid oklch(0.65 0.15 200 / 0.15)",
                    }
              }
              data-ocid="marketplace.category.tab"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div
          className="flex items-center gap-2 text-muted-foreground"
          data-ocid="marketplace.loading_state"
        >
          <Loader2 className="animate-spin" size={16} /> Loading products...
        </div>
      )}

      {filtered.length === 0 && !isLoading && (
        <div
          className="holo-card rounded-2xl p-12 text-center"
          data-ocid="marketplace.empty_state"
        >
          <ShoppingBag
            size={40}
            className="mx-auto mb-3"
            style={{ color: "oklch(0.65 0.22 200)" }}
          />
          <p className="font-semibold text-foreground">No products found</p>
          <p className="text-muted-foreground text-sm mt-1">
            Try a different search or category
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
        {filtered.map((product, i) => {
          const Icon = CATEGORY_ICONS[product.category] ?? ShoppingBag;
          const colors = CATEGORY_COLORS[product.category] ?? {
            bg: "oklch(0.20 0.03 260 / 0.5)",
            icon: "oklch(0.58 0.02 80)",
          };
          return (
            <div
              key={product.id}
              className="holo-card rounded-2xl overflow-hidden transition-all duration-300 group cursor-pointer"
              data-ocid={`marketplace.product.item.${i + 1}`}
            >
              <div
                className="h-28 md:h-32 flex items-center justify-center"
                style={{ background: colors.bg }}
              >
                <div
                  className="w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300"
                  style={{
                    background: `${colors.bg}`,
                    border: `1px solid ${colors.icon}40`,
                  }}
                >
                  <span style={{ color: colors.icon }}>
                    <Icon size={24} />
                  </span>
                </div>
              </div>
              <div className="p-3 md:p-4">
                <span
                  className="text-xs px-2 py-0.5 rounded-full inline-block mb-2 font-medium"
                  style={{
                    background: `${colors.bg}`,
                    color: colors.icon,
                    border: `1px solid ${colors.icon}40`,
                  }}
                >
                  {product.category}
                </span>
                <h3 className="font-semibold text-sm text-foreground leading-tight mb-1">
                  {product.name}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                  {product.description}
                </p>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="font-bold"
                    style={{ color: "oklch(0.72 0.18 75)" }}
                  >
                    ${product.price.toFixed(2)}
                  </span>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, j) => (
                      <Star
                        key={`star-${String(j)}`}
                        size={11}
                        fill={
                          j < Math.round(product.rating)
                            ? "oklch(0.72 0.18 75)"
                            : "transparent"
                        }
                        stroke={
                          j < Math.round(product.rating)
                            ? "oklch(0.72 0.18 75)"
                            : "oklch(0.58 0.02 80)"
                        }
                      />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1">
                      {product.rating.toFixed(1)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-gold w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm"
                  onClick={() => handleAddToCart(product)}
                  disabled={addToCart.isPending}
                  data-ocid={`marketplace.add_to_cart.button.${i + 1}`}
                >
                  <ShoppingCart size={14} /> Add to Cart
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
