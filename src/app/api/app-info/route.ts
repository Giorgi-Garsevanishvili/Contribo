import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    releaseName: process.env.APP_RELEASE_NAME ?? "Contribo",
  });
}
