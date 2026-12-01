import { UserWhereInput } from "@/generated/models";
import { handleError } from "@/lib/errors/handleErrors";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/serverAuth";
import { NextRequest, NextResponse } from "next/server";
import "server-only";

export const GET = async (_req: NextRequest) => {
  try {
    const thisUser = await requireRole("ADMIN");

    const whereClause: UserWhereInput = {
      ownAllowance: { regionId: thisUser.user?.regionId },
    };

    const data = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        image: true,
      },
      orderBy: {
        name: "desc",
      },
    });

    if (!data || data.length === 0) {
      return NextResponse.json({
        data,
        message: "Users for your region not found!",
      });
    }

    return NextResponse.json({ records: data }, { status: 200 });
  } catch (error) {
    const { status, message } = handleError(error);
    return NextResponse.json({ message: message }, { status: status });
  }
};
