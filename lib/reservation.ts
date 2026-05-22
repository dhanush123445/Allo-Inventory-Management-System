import { prisma } from "./prisma";
import { acquireLock, releaseLock } from "./lock";
import { generateLockKey, isExpired } from "./utils";

const RESERVATION_WINDOW_MINUTES = 10;

export async function createReservation(
  productId: string,
  warehouseId: string,
  quantity: number
) {
  const lockKey = generateLockKey(productId, warehouseId);

  const locked = await acquireLock(lockKey);

  if (!locked) {
    throw new Error("RESOURCE_BUSY");
  }

  try {
    const inventory = await prisma.inventory.findUnique({
      where: {
        productId_warehouseId: {
          productId,
          warehouseId,
        },
      },
    });

    if (!inventory) {
      throw new Error("INVENTORY_NOT_FOUND");
    }

    const available =
      inventory.totalUnits - inventory.reservedUnits;

    if (available < quantity) {
      throw new Error("INSUFFICIENT_STOCK");
    }

    const expiresAt = new Date(
      Date.now() + RESERVATION_WINDOW_MINUTES * 60 * 1000
    );

    return prisma.$transaction(async (tx) => {
      await tx.inventory.update({
        where: {
          productId_warehouseId: {
            productId,
            warehouseId,
          },
        },
        data: {
          reservedUnits: {
            increment: quantity,
          },
        },
      });

      return tx.reservation.create({
        data: {
          productId,
          warehouseId,
          quantity,
          status: "PENDING",
          expiresAt,
        },
      });
    });
  } finally {
    await releaseLock(lockKey);
  }
}

export async function confirmReservation(
  reservationId: string
) {
  const reservation = await prisma.reservation.findUnique({
    where: {
      id: reservationId,
    },
  });

  if (!reservation) {
    throw new Error("NOT_FOUND");
  }

  if (reservation.status !== "PENDING") {
    throw new Error("INVALID_STATE");
  }

  if (isExpired(reservation.expiresAt)) {
    await prisma.$transaction(async (tx) => {
      const inventory = await tx.inventory.findUnique({
        where: {
          productId_warehouseId: {
            productId: reservation.productId,
            warehouseId: reservation.warehouseId,
          },
        },
      });

      if (!inventory) {
        throw new Error("INVENTORY_NOT_FOUND");
      }

      if (inventory.reservedUnits < reservation.quantity) {
        throw new Error("INCONSISTENT_STATE");
      }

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

    throw new Error("EXPIRED");
  }

  return prisma.$transaction(async (tx) => {
    const inventory = await tx.inventory.findUnique({
      where: {
        productId_warehouseId: {
          productId: reservation.productId,
          warehouseId: reservation.warehouseId,
        },
      },
    });

    if (!inventory) {
      throw new Error("INVENTORY_NOT_FOUND");
    }

    if (inventory.reservedUnits < reservation.quantity) {
      throw new Error("INCONSISTENT_STATE");
    }

    if (inventory.totalUnits < reservation.quantity) {
      throw new Error("INCONSISTENT_STATE");
    }

    await tx.inventory.update({
      where: {
        productId_warehouseId: {
          productId: reservation.productId,
          warehouseId: reservation.warehouseId,
        },
      },
      data: {
        totalUnits: {
          decrement: reservation.quantity,
        },
        reservedUnits: {
          decrement: reservation.quantity,
        },
      },
    });

    return tx.reservation.update({
      where: {
        id: reservation.id,
      },
      data: {
        status: "CONFIRMED",
      },
    });
  });
}

export async function releaseReservation(
  reservationId: string
) {
  const reservation = await prisma.reservation.findUnique({
    where: {
      id: reservationId,
    },
  });

  if (!reservation) {
    throw new Error("NOT_FOUND");
  }

  if (reservation.status !== "PENDING") {
    throw new Error("INVALID_STATE");
  }

  return prisma.$transaction(async (tx) => {
    const inventory = await tx.inventory.findUnique({
      where: {
        productId_warehouseId: {
          productId: reservation.productId,
          warehouseId: reservation.warehouseId,
        },
      },
    });

    if (!inventory) {
      throw new Error("INVENTORY_NOT_FOUND");
    }

    if (inventory.reservedUnits < reservation.quantity) {
      throw new Error("INCONSISTENT_STATE");
    }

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

    return tx.reservation.update({
      where: {
        id: reservation.id,
      },
      data: {
        status: "RELEASED",
      },
    });
  });
}