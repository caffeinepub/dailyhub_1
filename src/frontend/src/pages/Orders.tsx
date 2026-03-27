import { Badge } from "@/components/ui/badge";
import { ClipboardList, Loader2, Package } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useGetOrders, useGetProducts } from "../hooks/useQueries";

export default function Orders() {
  const { data: orders = [], isLoading } = useGetOrders();
  const { data: products = [] } = useGetProducts();

  function getProductName(productId: string) {
    return products.find((p) => p.id === productId)?.name ?? productId;
  }

  const chartData = orders
    .slice()
    .sort((a, b) => Number(a.createdAt) - Number(b.createdAt))
    .map((order) => ({
      date: new Date(Number(order.createdAt) / 1_000_000).toLocaleDateString(
        "en-US",
        { month: "short", day: "numeric" },
      ),
      amount: order.totalAmount,
    }));

  const sampleOrders = [
    {
      id: "o1",
      createdAt: BigInt(Date.now() - 2 * 86400000) * BigInt(1_000_000),
      totalAmount: 159.98,
      items: [{ productId: "p1", quantity: BigInt(2), price: 79.99 }],
    },
    {
      id: "o2",
      createdAt: BigInt(Date.now() - 5 * 86400000) * BigInt(1_000_000),
      totalAmount: 64.98,
      items: [
        { productId: "p2", quantity: BigInt(1), price: 34.99 },
        { productId: "p5", quantity: BigInt(1), price: 24.99 },
      ],
    },
    {
      id: "o3",
      createdAt: BigInt(Date.now() - 10 * 86400000) * BigInt(1_000_000),
      totalAmount: 249.99,
      items: [{ productId: "p8", quantity: BigInt(1), price: 249.99 }],
    },
  ];

  const sampleChartData = sampleOrders
    .sort((a, b) => Number(a.createdAt) - Number(b.createdAt))
    .map((order) => ({
      date: new Date(Number(order.createdAt) / 1_000_000).toLocaleDateString(
        "en-US",
        { month: "short", day: "numeric" },
      ),
      amount: order.totalAmount,
    }));

  const displayOrders = orders.length > 0 ? orders : sampleOrders;
  const displayChartData = orders.length > 0 ? chartData : sampleChartData;

  if (isLoading) {
    return (
      <div
        className="p-4 md:p-8 flex items-center gap-2 text-muted-foreground"
        data-ocid="orders.loading_state"
      >
        <Loader2 className="animate-spin" size={16} /> Loading orders...
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl">
      <div className="mb-6 md:mb-8">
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
          Order History
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {displayOrders.length} total orders
        </p>
      </div>

      {/* Spending chart */}
      {displayChartData.length > 0 && (
        <div className="holo-card rounded-2xl p-4 md:p-6 mb-4 md:mb-6">
          <h2
            className="font-display font-semibold mb-4 md:mb-5"
            style={{ color: "oklch(0.78 0.18 75)" }}
          >
            Spending Overview
          </h2>
          <div className="h-40 md:h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={displayChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.65 0.15 200 / 0.15)"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "oklch(0.58 0.02 80)" }}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "oklch(0.58 0.02 80)" }}
                  width={45}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid oklch(0.65 0.15 200 / 0.3)",
                    background: "oklch(0.16 0.025 255)",
                    color: "oklch(0.92 0.025 75)",
                    fontSize: 12,
                  }}
                  formatter={(value: number) => [
                    `$${value.toFixed(2)}`,
                    "Amount",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="oklch(0.72 0.18 75)"
                  strokeWidth={2.5}
                  dot={{ fill: "oklch(0.72 0.18 75)", r: 4 }}
                  activeDot={{ r: 6, fill: "oklch(0.65 0.22 200)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {displayOrders.length === 0 && (
        <div
          className="holo-card rounded-2xl p-16 text-center"
          data-ocid="orders.empty_state"
        >
          <ClipboardList
            size={48}
            className="mx-auto mb-4"
            style={{ color: "oklch(0.65 0.22 200)" }}
          />
          <p className="font-semibold text-foreground text-lg">No orders yet</p>
          <p className="text-muted-foreground text-sm mt-2">
            Place your first order from the marketplace
          </p>
        </div>
      )}

      <div className="space-y-3 md:space-y-4">
        {displayOrders.map((order, i) => (
          <div
            key={order.id}
            className="holo-card rounded-2xl overflow-hidden"
            data-ocid={`orders.item.${i + 1}`}
          >
            <div
              className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 border-b border-border"
              style={{
                background:
                  "linear-gradient(90deg, oklch(0.72 0.18 75 / 0.06), oklch(0.65 0.22 200 / 0.04))",
              }}
            >
              <div>
                <p className="font-semibold text-sm text-foreground">
                  Order #{order.id.slice(0, 8).toUpperCase()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(
                    Number(order.createdAt) / 1_000_000,
                  ).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div className="text-right">
                <p
                  className="font-bold"
                  style={{ color: "oklch(0.72 0.18 75)" }}
                >
                  ${order.totalAmount.toFixed(2)}
                </p>
                <span
                  className="text-xs px-2 py-0.5 rounded-full inline-block mt-1 font-medium"
                  style={{
                    background: "oklch(0.65 0.2 155 / 0.15)",
                    color: "oklch(0.65 0.2 155)",
                    border: "1px solid oklch(0.65 0.2 155 / 0.3)",
                  }}
                >
                  Completed
                </span>
              </div>
            </div>
            <div className="px-4 md:px-6 py-3 md:py-4">
              <div className="space-y-2">
                {order.items.map((item, j) => (
                  <div
                    key={`item-${String(j)}`}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Package
                        size={14}
                        className="text-muted-foreground flex-shrink-0"
                      />
                      <span className="text-foreground truncate">
                        {getProductName(item.productId)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-muted-foreground flex-shrink-0 ml-2">
                      <span>×{Number(item.quantity)}</span>
                      <span
                        className="font-medium"
                        style={{ color: "oklch(0.72 0.18 75)" }}
                      >
                        ${(item.price * Number(item.quantity)).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
