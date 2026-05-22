import ProductCard from "@/components/ProductCard";

async function getProducts() {
  const res = await fetch("http://localhost:3000/api/products", {
    cache: "no-store",
  });

  return res.json();
}

export default async function HomePage() {
  const products = await getProducts();

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] via-[#4c1d95] to-[#7c3aed] p-10">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-7xl font-bold text-white text-center mb-4 tracking-wide">
          Inventory Reservation
        </h1>

        <p className="text-center text-gray-200 text-2xl italic mb-12">
          Reserve products instantly across multiple warehouses
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {products.map((product: any) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      </div>
    </main>
  );
}