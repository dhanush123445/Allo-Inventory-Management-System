import { NextResponse } from "next/server";
import { confirmReservation } from "@/lib/reservation";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const reservation = await confirmReservation(id);

    return NextResponse.json(reservation);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: error.message === "EXPIRED" ? 410 : 500 }
    );
  }
}