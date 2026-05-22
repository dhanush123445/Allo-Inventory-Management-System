import { prisma } from "./prisma";

export async function expireReservation(reservationId: string) {
  const reservation = await prisma.reservation.findUnique({
    where: {
      id: reservationId,
    },
  });

  if (!reservation) return;

  if (reservation.status !== "PENDING") return;

  if (reservation.expiresAt > new Date()) return;

  await prisma.$transaction(async (tx) => {
    await tx.inventory.update({
      where: {
        productId_warehouseId: {
          productId: reservation.productId,
          warehouseId: reservation.warehouseId,
        },
      },
      data: {
        reservedUnits: {
          decrement: reservation.quantity,
        },
      },
    });

    await tx.reservation.update({
      where: {
        id: reservation.id,
      },
      data: {
        status: "EXPIRED",
      },
    });
  });
}

export async function expireAllReservations() {
  const expiredReservations = await prisma.reservation.findMany({
    where: {
      status: "PENDING",
      expiresAt: {
        lt: new Date(),
      },
    },
  });

  for (const reservation of expiredReservations) {
    await expireReservation(reservation.id);
  }
}