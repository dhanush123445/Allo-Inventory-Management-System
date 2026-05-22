import { NextResponse } from "next/server";
import { expireAllReservations } from "@/lib/expiry";

export async function POST() {
  try {
    await expireAllReservations();

    return NextResponse.json({
      success: true,
      message: "Expired reservations cleaned",
    });
  } catch {
    return NextResponse.json(
      { error: "Cleanup failed" },
      { status: 500 }
    );
  }
}