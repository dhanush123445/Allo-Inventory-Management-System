import { NextRequest, NextResponse } from "next/server";
import { releaseReservation } from "@/lib/reservation";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const reservation = await releaseReservation(id);

    return NextResponse.json(reservation);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}