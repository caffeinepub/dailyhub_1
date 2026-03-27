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

  // Chart data: group orders by date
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

  // Sample orders for initial display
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
        className="p-8 flex items-center gap-2 text-muted-foreground"
        data-ocid="orders.loading_state"
      >
        <Loader2 className="animate-spin" size={16} /> Loading orders...
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Order History</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {displayOrders.length} total orders
        </p>
      </div>

      {/* Spending chart */}
      {displayChartData.length > 0 && (
        <div className="bg-card rounded-2xl shadow-card p-6 mb-6">
          <h2 className="font-semibold text-foreground mb-5">
            Spending Overview
          </h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={displayChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.905 0.012 245)"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "oklch(0.545 0.038 240)" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "oklch(0.545 0.038 240)" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid oklch(0.905 0.012 245)",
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
                  stroke="oklch(0.55 0.195 262)"
                  strokeWidth={2.5}
                  dot={{ fill: "oklch(0.55 0.195 262)", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {displayOrders.length === 0 && (
        <div
          className="bg-card rounded-2xl shadow-card p-16 text-center"
          data-ocid="orders.empty_state"
        >
          <ClipboardList
            size={48}
            className="text-muted-foreground mx-auto mb-4"
          />
          <p className="font-semibold text-foreground text-lg">No orders yet</p>
          <p className="text-muted-foreground text-sm mt-2">
            Place your first order from the marketplace
          </p>
        </div>
      )}

      <div className="space-y-4">
        {displayOrders.map((order, i) => (
          <div
            key={order.id}
            className="bg-card rounded-2xl shadow-card overflow-hidden"
            data-ocid={`orders.item.${i + 1}`}
          >
            <div className="flex items-center justify-between px-6 py-4 bg-muted/20 border-b border-border">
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
                <p className="font-bold text-foreground">
                  ${order.totalAmount.toFixed(2)}
                </p>
                <Badge className="bg-green-100 text-green-600 border-0 text-xs mt-1">
                  Completed
                </Badge>
              </div>
            </div>
            <div className="px-6 py-4">
              <div className="space-y-2">
                {order.items.map((item, j) => (
                  <div
                    key={`item-${String(j)}`}
                    className="flex items-center justify-between text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <Package size={14} className="text-muted-foreground" />
                      <span className="text-foreground">
                        {getProductName(item.productId)}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-muted-foreground">
                      <span>×{Number(item.quantity)}</span>
                      <span className="font-medium text-foreground">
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
