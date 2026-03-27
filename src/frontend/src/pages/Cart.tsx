import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Loader2,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { Page } from "../App";
import {
  useAddToCart,
  useGetCart,
  useGetProducts,
  usePlaceOrder,
  useRemoveFromCart,
} from "../hooks/useQueries";

export default function Cart({
  onNavigate,
}: { onNavigate: (p: Page) => void }) {
  const { data: cart = [], isLoading } = useGetCart();
  const { data: products = [] } = useGetProducts();
  const removeFromCart = useRemoveFromCart();
  const placeOrder = usePlaceOrder();
  const addToCart = useAddToCart();

  function getProduct(productId: string) {
    return products.find((p) => p.id === productId);
  }

  const total = cart.reduce((sum, item) => {
    const product = getProduct(item.productId);
    return sum + (product?.price ?? 0) * Number(item.quantity);
  }, 0);

  async function handleRemove(productId: string) {
    try {
      await removeFromCart.mutateAsync(productId);
      toast.success("Item removed");
    } catch {
      toast.error("Failed to remove item");
    }
  }

  async function handleIncrease(productId: string) {
    try {
      await addToCart.mutateAsync({ productId, quantity: BigInt(1) });
    } catch {
      toast.error("Failed to update quantity");
    }
  }

  async function handlePlaceOrder() {
    try {
      await placeOrder.mutateAsync();
      toast.success("Order placed successfully! 🎉");
      onNavigate("orders");
    } catch {
      toast.error("Failed to place order");
    }
  }

  if (isLoading) {
    return (
      <div
        className="p-8 flex items-center gap-2 text-muted-foreground"
        data-ocid="cart.loading_state"
      >
        <Loader2 className="animate-spin" size={16} /> Loading cart...
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-foreground mb-8">Cart</h1>
        <div
          className="bg-card rounded-2xl shadow-card p-16 text-center"
          data-ocid="cart.empty_state"
        >
          <ShoppingCart
            size={48}
            className="text-muted-foreground mx-auto mb-4"
          />
          <p className="font-semibold text-foreground text-lg">
            Your cart is empty
          </p>
          <p className="text-muted-foreground text-sm mt-2">
            Browse the marketplace to find great products
          </p>
          <Button
            className="mt-6 bg-primary text-primary-foreground"
            onClick={() => onNavigate("marketplace")}
            data-ocid="cart.browse.button"
          >
            Browse Marketplace
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-2xl font-bold text-foreground mb-8">
        Cart ({cart.length} items)
      </h1>

      <div className="space-y-4 mb-6">
        {cart.map((item, i) => {
          const product = getProduct(item.productId);
          const subtotal = (product?.price ?? 0) * Number(item.quantity);
          return (
            <div
              key={item.productId}
              className="bg-card rounded-2xl shadow-card p-5 flex items-center gap-4"
              data-ocid={`cart.item.${i + 1}`}
            >
              <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                <Package size={22} className="text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground truncate">
                  {product?.name ?? item.productId}
                </p>
                <p className="text-sm text-muted-foreground">
                  {product?.category}
                </p>
                <p className="text-sm font-medium text-foreground mt-1">
                  ${(product?.price ?? 0).toFixed(2)} each
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="w-7 h-7 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors"
                  onClick={() =>
                    Number(item.quantity) > 1
                      ? handleRemove(item.productId)
                      : handleRemove(item.productId)
                  }
                  data-ocid={`cart.decrease.button.${i + 1}`}
                >
                  <Minus size={12} />
                </button>
                <span className="w-8 text-center font-semibold text-sm">
                  {Number(item.quantity)}
                </span>
                <button
                  type="button"
                  className="w-7 h-7 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors"
                  onClick={() => handleIncrease(item.productId)}
                  data-ocid={`cart.increase.button.${i + 1}`}
                >
                  <Plus size={12} />
                </button>
              </div>
              <div className="text-right min-w-[60px]">
                <p className="font-bold text-foreground">
                  ${subtotal.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(item.productId)}
                className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                disabled={removeFromCart.isPending}
                data-ocid={`cart.delete_button.${i + 1}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Order summary */}
      <div className="bg-card rounded-2xl shadow-card p-6">
        <h2 className="font-semibold text-foreground mb-4">Order Summary</h2>
        <div className="space-y-2 mb-4">
          {cart.map((item) => {
            const product = getProduct(item.productId);
            const subtotal = (product?.price ?? 0) * Number(item.quantity);
            return (
              <div
                key={item.productId}
                className="flex justify-between text-sm"
              >
                <span className="text-muted-foreground">
                  {product?.name ?? item.productId} × {Number(item.quantity)}
                </span>
                <span className="text-foreground">${subtotal.toFixed(2)}</span>
              </div>
            );
          })}
          <div className="border-t border-border pt-3 flex justify-between font-bold">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>
        <Button
          className="w-full bg-primary text-primary-foreground h-12 text-sm font-semibold"
          onClick={handlePlaceOrder}
          disabled={placeOrder.isPending}
          data-ocid="cart.place_order.button"
        >
          {placeOrder.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Placing Order...
            </>
          ) : (
            <>
              Place Order <ArrowRight className="ml-2" size={16} />
            </>
          )}
        </Button>
        <button
          type="button"
          className="w-full text-center mt-3 text-sm text-accent hover:underline"
          onClick={() => onNavigate("marketplace")}
          data-ocid="cart.continue_shopping.button"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
