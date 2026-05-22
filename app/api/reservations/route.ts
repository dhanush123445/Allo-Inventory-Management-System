import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createReservation } from "@/lib/reservation";
import {
  checkIdempotency,
  saveIdempotency,
} from "@/lib/idempotency";

const schema = z.object({
  productId: z.string(),
  warehouseId: z.string(),
  quantity: z.number().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const parsed = schema.parse(body);

    const idemKey =
      req.headers.get("Idempotency-Key");

    if (idemKey) {
      const existing =
        await checkIdempotency(idemKey, body);

      if (existing) {
        return NextResponse.json(
          existing.responseBody,
          {
            status: existing.statusCode,
          }
        );
      }
    }

    const reservation =
      await createReservation(
        parsed.productId,
        parsed.warehouseId,
        parsed.quantity
      );

    if (idemKey) {
      await saveIdempotency(
        idemKey,
        body,
        reservation,
        201
      );
    }

    return NextResponse.json(
      reservation,
      {
        status: 201,
      }
    );
  } catch (error: any) {
    if (
      error.message ===
      "IDEMPOTENCY_CONFLICT"
    ) {
      return NextResponse.json(
        {
          error:
            "Idempotency key reused with different payload",
        },
        {
          status: 409,
        }
      );
    }

    if (
      error.message ===
      "INSUFFICIENT_STOCK"
    ) {
      return NextResponse.json(
        {
          error: "Not enough stock",
        },
        {
          status: 409,
        }
      );
    }

    if (
      error.message === "RESOURCE_BUSY"
    ) {
      return NextResponse.json(
        {
          error:
            "Concurrent request, retry",
        },
        {
          status: 423,
        }
      );
    }

    return NextResponse.json(
      {
        error: "Reservation failed",
      },
      {
        status: 500,
      }
    );
  }
}