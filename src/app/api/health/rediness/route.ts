import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({
      status: "ok",
      checks: {
        database: "connected",
      },
    });
  } catch {
    return NextResponse.json(
      {
        status: "unhealthy",
        checks: {
          database: "disconnected",
        },
      },
      { status: 503 },
    );
  }
}
