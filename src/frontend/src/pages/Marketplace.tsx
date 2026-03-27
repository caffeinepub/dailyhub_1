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

const CATEGORY_BG: Record<string, string> = {
  Electronics: "bg-blue-50",
  Clothing: "bg-purple-50",
  Home: "bg-green-50",
  Books: "bg-amber-50",
  Sports: "bg-rose-50",
};

const CATEGORY_ICON_STYLE: Record<string, string> = {
  Electronics: "bg-blue-100 text-blue-600",
  Clothing: "bg-purple-100 text-purple-600",
  Home: "bg-green-100 text-green-600",
  Books: "bg-amber-100 text-amber-600",
  Sports: "bg-rose-100 text-rose-600",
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
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Marketplace</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Discover and shop products
          </p>
        </div>
        <div className="flex items-center gap-3">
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
              Load Products
            </Button>
          )}
          {isLoggedIn && (
            <Button
              onClick={() => onNavigate("cart")}
              className="bg-primary text-primary-foreground"
              data-ocid="marketplace.cart.button"
            >
              <ShoppingCart size={16} className="mr-2" /> View Cart
            </Button>
          )}
        </div>
      </div>

      {/* Search + filters */}
      <div className="bg-card rounded-2xl shadow-card p-5 mb-6">
        <div className="relative mb-4">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder="Search products by name or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background"
            data-ocid="marketplace.search_input"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                category === cat
                  ? "bg-accent text-accent-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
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
          className="bg-card rounded-2xl shadow-card p-12 text-center"
          data-ocid="marketplace.empty_state"
        >
          <ShoppingBag
            size={40}
            className="text-muted-foreground mx-auto mb-3"
          />
          <p className="font-semibold text-foreground">No products found</p>
          <p className="text-muted-foreground text-sm mt-1">
            Try a different search or category
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((product, i) => {
          const Icon = CATEGORY_ICONS[product.category] ?? ShoppingBag;
          const bgClass = CATEGORY_BG[product.category] ?? "bg-gray-50";
          const iconStyle =
            CATEGORY_ICON_STYLE[product.category] ??
            "bg-gray-100 text-gray-600";
          return (
            <div
              key={product.id}
              className="bg-card rounded-2xl shadow-card overflow-hidden hover:shadow-card-md transition-shadow group"
              data-ocid={`marketplace.product.item.${i + 1}`}
            >
              <div
                className={`h-32 flex items-center justify-center ${bgClass}`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center ${iconStyle} group-hover:scale-110 transition-transform`}
                >
                  <Icon size={26} />
                </div>
              </div>
              <div className="p-4">
                <Badge variant="outline" className="text-xs mb-2">
                  {product.category}
                </Badge>
                <h3 className="font-semibold text-sm text-foreground leading-tight mb-1">
                  {product.name}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                  {product.description}
                </p>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-foreground">
                    ${product.price.toFixed(2)}
                  </span>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, j) => (
                      <Star
                        key={`star-${String(j)}`}
                        size={11}
                        fill={
                          j < Math.round(product.rating)
                            ? "#F2C94C"
                            : "transparent"
                        }
                        stroke={
                          j < Math.round(product.rating) ? "#F2C94C" : "#9ca3af"
                        }
                      />
                    ))}
                    <span className="text-xs text-muted-foreground ml-1">
                      {product.rating.toFixed(1)}
                    </span>
                  </div>
                </div>
                <Button
                  className="w-full bg-primary text-primary-foreground text-sm h-9"
                  onClick={() => handleAddToCart(product)}
                  disabled={addToCart.isPending}
                  data-ocid={`marketplace.add_to_cart.button.${i + 1}`}
                >
                  <ShoppingCart size={14} className="mr-2" /> Add to Cart
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
