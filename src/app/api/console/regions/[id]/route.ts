import "server-only";

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/serverAuth";
import { NextRequest, NextResponse } from "next/server";
import { handleError } from "@/lib/errors/handleErrors";
import { RegionDataUpdate } from "@/lib/zod";
import { Context } from "@/types/general-types";

export const GET = async (_req: NextRequest, context: Context) => {
  try {
    await requireRole("QIRVEX");
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json(
        { message: "Region ID is missing" },
        { status: 400 },
      );
    }

    const data = await prisma.region.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json(
        { data, message: `Region with id: ${id}, not found.` },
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
      return NextResponse.json(
        { message: "Region ID is missing" },
        { status: 400 },
      );
    }

    const json = await req.json();
    const body = RegionDataUpdate.parse(json);

    if (!body || !Object.keys(body).length) {
      return NextResponse.json(
        { message: "At least one field must be provided to update." },
        { status: 400 },
      );
    }

    const existingRegion = await prisma.region.findUnique({ where: { id } });
    if (!existingRegion) {
      return NextResponse.json(
        { message: `Region with id: ${id}, not found.` },
        { status: 404 },
      );
    }

    const isChanged = Object.entries(body).some(([key, value]) => {
      return existingRegion[key as keyof typeof existingRegion] !== value;
    });

    if (!isChanged) {
      return NextResponse.json(
        { message: `No Changes Detected, update skipped.` },
        { status: 400 },
      );
    }

    const region = await prisma.region.update({
      where: { id },
      data: body,
    });

    return NextResponse.json(
      { message: `Region: ${region.name} updated successfully`, data: region },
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
      return NextResponse.json(
        { message: "Region ID is missing" },
        { status: 400 },
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const count = await tx.region.count();

      if (count === 1) {
        return { canDelete: false, deletedData: null };
      }

      const deletedData = await tx.region.delete({
        where: { id },
      });

      return { canDelete: true, deletedData };
    });

    if (!result.canDelete) {
      return NextResponse.json(
        {
          message: "You cannot delete. At least one region must be present.",
          data: null,
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        message: `Region: ${result.deletedData?.name}, deleted successfully`,
        data: result.deletedData,
      },
      { status: 200 },
    );
  } catch (error) {
    const { status, message } = handleError(error);
    return NextResponse.json({ message }, { status: status });
  }
};
