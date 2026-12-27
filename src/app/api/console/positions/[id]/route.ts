import "server-only";
import { handleError } from "@/lib/errors/handleErrors";
import { requireRole } from "@/lib/serverAuth";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DefaultSystemValuesUpdate } from "@/lib/zod";
import z from "zod";
import { Context } from "@/types/general-types";
import { POSITION_NAMES } from "@/lib/authz/position-presets";

export const GET = async (_req: NextRequest, context: Context) => {
  try {
    await requireRole("QIRVEX");
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ message: "Id is missing!" }, { status: 400 });
    }

    const data = await prisma.position.findUnique({ where: { id } });

    if (!data) {
      return NextResponse.json(
        { data, message: `Position with id: ${id}, not found` },
        { status: 404 },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    const { status, message } = handleError(error);
    return NextResponse.json({ message }, { status: status });
  }
};

export const PUT = async (req: NextRequest, context: Context) => {
  try {
    await requireRole("QIRVEX");
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ message: "Id is missing" }, { status: 400 });
    }

    const json = (await req.json()) as z.infer<
      typeof DefaultSystemValuesUpdate
    >;
    const body = DefaultSystemValuesUpdate.parse(json);

    if (!body || !Object.keys(body).length) {
      return NextResponse.json(
        { message: "Fields must be provided" },
        { status: 400 },
      );
    }

    if (!body.name) {
      return NextResponse.json(
        { message: "name must be provided" },
        { status: 400 },
      );
    }

    const updatedPosition = await prisma.position.update({
      where: { id },
      data: body,
    });

    if (!updatedPosition) {
      return NextResponse.json(
        { message: "something went wrong" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { message: `Position Updated as: ${updatedPosition.name}` },
      { status: 200 },
    );
  } catch (error) {
    const { status, message } = handleError(error);
    return NextResponse.json({ message }, { status: status });
  }
};

export const DELETE = async (_req: NextRequest, context: Context) => {
  try {
    await requireRole("QIRVEX");
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json({ message: "Id is missing" }, { status: 400 });
    }

    const positionData = await prisma.position.findUnique({
      where: { id },
      select: { name: true },
    });

    const declinedDeletion = Object.values(POSITION_NAMES);

    if (
      positionData &&
      declinedDeletion.includes(
        positionData.name as (typeof declinedDeletion)[number],
      )
    ) {
      return NextResponse.json(
        { message: "Default value declined to delete" },
        { status: 500 },
      );
    }

    const deletedPosition = await prisma.position.delete({ where: { id } });

    return NextResponse.json({
      message: `Position: ${deletedPosition.name}, successfully deleted`,
    });
  } catch (error) {
    const { status, message } = handleError(error);
    return NextResponse.json({ message }, { status: status });
  }
};
