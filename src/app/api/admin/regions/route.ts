import "server-only";

import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { handleError } from "@/lib/errors/handleErrors";
import { RegionDataUpdateAdmin } from "@/lib/zod";
import { ForbiddenError } from "@/lib/authz/errors";
import { requirePermission } from "@/lib/authz/require-permission";

export const GET = async (_req: NextRequest) => {
  try {
    const actor = await requirePermission("region.view");

    if (!actor.regionId) {
      throw new ForbiddenError("Account has no current region");
    }

    const data = await prisma.region.findUnique({
      where: { id: actor.regionId },
      select: {
        status: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        logo: true,
        website: true,
        description: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!data) {
      return NextResponse.json(
        { data, message: `Region with id: ${actor.regionId}, not found.` },
        { status: 404 },
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    const { status, message } = handleError(error);
    return NextResponse.json({ message }, { status: status });
  }
};

export const PATCH = async (req: NextRequest) => {
  try {
    const actor = await requirePermission("region.manage");

    if (!actor.regionId) {
      throw new ForbiddenError("Account has no current region");
    }

    const json = await req.json();
    const body = RegionDataUpdateAdmin.parse(json);

    if (!body || !Object.keys(body).length) {
      return NextResponse.json(
        { message: "At least one field must be provided to update." },
        { status: 400 },
      );
    }

    if (body.name === null || body.name === "") {
      return NextResponse.json(
        { message: "Name should not be empty" },
        { status: 400 },
      );
    }

    const existingRegion = await prisma.region.findUnique({
      where: { id: actor.regionId },
    });
    if (!existingRegion) {
      return NextResponse.json(
        { message: `Region with id: ${actor.regionId}, not found.` },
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
      where: { id: actor.regionId },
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
