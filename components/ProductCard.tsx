"use client";

import { useRouter } from "next/navigation";
import { Package } from "lucide-react";

export default function ProductCard({
  product,
}: {
  product: any;
}) {
  const router = useRouter();

  async function reserve(warehouseId: string) {
    const res = await fetch("/api/reservations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productId: product.id,
        warehouseId,
        quantity: 1,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    router.push(`/reservation/${data.id}`);
  }

  return (
    <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl hover:scale-105 transition duration-300">
      <div className="flex items-center gap-4 mb-6">
        <div className="bg-purple-500 p-4 rounded-2xl">
          <Package className="text-white" size={30} />
        </div>

        <div>
          <h2 className="text-4xl font-bold text-white tracking-wide">
            {product.name}
          </h2>

          <p className="text-gray-200 text-xl italic">
            SKU: {product.sku}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {product.warehouses.map((warehouse: any) => (
          <div
            key={warehouse.warehouseId}
            className="bg-white/10 border border-white/20 rounded-3xl p-5 flex justify-between items-center hover:bg-white/15 transition"
          >
            <div>
              <p className="text-white text-2xl font-semibold">
                {warehouse.warehouseName}
              </p>

              <span className="inline-block mt-2 px-4 py-1 bg-green-500 text-white rounded-full text-lg">
                Available: {warehouse.availableStock}
              </span>
            </div>

            <button
              onClick={() =>
                reserve(warehouse.warehouseId)
              }
              className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl text-xl font-semibold hover:scale-105 transition"
            >
              Reserve
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}