import Countdown from "@/components/Countdown";
import ReservationActions from "@/components/ReservationActions";

async function getReservation(id: string) {
  const res = await fetch(
    `http://localhost:3000/api/reservations/${id}`,
    {
      cache: "no-store",
    }
  );

  if (!res.ok) {
    return null;
  }

  return res.json();
}

export default async function ReservationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const reservation = await getReservation(id);

  if (!reservation) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#7c3aed] flex items-center justify-center">
        <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-[30px] p-12 shadow-2xl text-center">
          <h1 className="text-5xl font-bold text-white mb-4 tracking-wide">
            Reservation Not Found
          </h1>

          <p className="text-gray-300 text-xl italic">
            This reservation may have expired.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] via-[#4c1d95] to-[#7c3aed] p-10">
      <div className="max-w-4xl mx-auto backdrop-blur-2xl bg-white/10 border border-white/20 rounded-[32px] p-12 shadow-2xl">
        <h1 className="text-7xl font-bold tracking-wide text-white text-center mb-10">
          Reservation Details
        </h1>

        <div className="space-y-6">
          <div className="bg-white/10 border border-white/20 rounded-3xl p-6 hover:bg-white/15 transition">
            <p className="text-gray-300 uppercase tracking-[5px] text-sm mb-2">
              Product
            </p>

            <p className="text-white text-4xl font-semibold">
              {reservation.product.name}
            </p>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-3xl p-6 hover:bg-white/15 transition">
            <p className="text-gray-300 uppercase tracking-[5px] text-sm mb-2">
              Warehouse
            </p>

            <p className="text-white text-4xl font-semibold">
              {reservation.warehouse.name}
            </p>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-3xl p-6 hover:bg-white/15 transition">
            <p className="text-gray-300 uppercase tracking-[5px] text-sm mb-2">
              Quantity
            </p>

            <p className="text-cyan-300 text-4xl font-semibold">
              {reservation.quantity}
            </p>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-3xl p-6 hover:bg-white/15 transition">
            <p className="text-gray-300 uppercase tracking-[5px] text-sm mb-2">
              Status
            </p>

            <p
              className={`text-4xl font-semibold ${
                reservation.status === "PENDING"
                  ? "text-yellow-300"
                  : reservation.status === "CONFIRMED"
                  ? "text-green-300"
                  : "text-red-300"
              }`}
            >
              {reservation.status}
            </p>
          </div>
        </div>

        {reservation.status === "PENDING" && (
          <div className="mt-10">
            <Countdown expiresAt={reservation.expiresAt} />
            <ReservationActions reservationId={reservation.id} />
          </div>
        )}
      </div>
    </main>
  );
}