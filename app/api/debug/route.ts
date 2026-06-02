import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const result = await prisma.product.findMany();
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      {
        message: error.message,
        stack: error.stack,
      },
      { status: 500 }
    );
  }
}