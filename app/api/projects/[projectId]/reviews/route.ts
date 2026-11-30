import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { getClientIp, reviewsApiRatelimit } from "@/lib/redis";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const objectIdRegex = /^[a-f\d]{24}$/i;

export async function GET(
  req: NextRequest,
  { params }: { params: { projectId: string } }
) {
  try {
    const { success } = await reviewsApiRatelimit.limit(
      getClientIp(req.headers, req.ip)
    );
    if (!success) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429 }
      );
    }

    const authHeader = req.headers.get("authorization");
    const apiKey = authHeader?.startsWith("Bearer ")
      ? authHeader.slice("Bearer ".length).trim()
      : "";
    if (!apiKey) {
      return NextResponse.json(
        { error: "Missing or invalid authorization header" },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { apiKey },
      select: { id: true },
    });
    if (!user) {
      return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
    }

    if (!objectIdRegex.test(params.projectId)) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const membership = await prisma.member.findFirst({
      where: { projectId: params.projectId, userId: user.id },
      select: { id: true },
    });
    if (!membership) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const parsed = querySchema.safeParse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid page or limit" },
        { status: 400 }
      );
    }
    const { page, limit } = parsed.data;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { projectId: params.projectId },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.review.count({
        where: { projectId: params.projectId },
      }),
    ]);

    return NextResponse.json({
      reviews,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit,
      },
    });
  } catch (error) {
    console.error("[REVIEWS_GET]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
