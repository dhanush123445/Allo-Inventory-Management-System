"use client";

import { useRouter } from "next/navigation";

export default function ReservationActions({
  reservationId,
}: {
  reservationId: string;
}) {
  const router = useRouter();

  async function confirm() {
    await fetch(
      `/api/reservations/${reservationId}/confirm`,
      {
        method: "POST",
      }
    );

    router.refresh();
  }

  async function cancel() {
    await fetch(
      `/api/reservations/${reservationId}/release`,
      {
        method: "POST",
      }
    );

    router.refresh();
  }

  return (
    <div className="flex gap-4 mt-8 justify-center">
      <button
        onClick={confirm}
        className="px-8 py-4 bg-green-500 text-white rounded-2xl text-xl font-bold hover:scale-105 transition"
      >
        Confirm Purchase
      </button>

      <button
        onClick={cancel}
        className="px-8 py-4 bg-red-500 text-white rounded-2xl text-xl font-bold hover:scale-105 transition"
      >
        Cancel Reservation
      </button>
    </div>
  );
}