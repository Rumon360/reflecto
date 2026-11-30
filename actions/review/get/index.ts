"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export async function getReviews(
  projectId: string,
  query?: string,
  page: number = 1,
  perPage: number = 8
) {
  const session = await auth();

  if (!session) {
    return { error: "Unauthorized" };
  }

  try {
    const search = query?.trim();
    const rating = Number(search);
    const searchFilters: Prisma.ReviewWhereInput[] = search
      ? [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          ...(Number.isInteger(rating) ? [{ rating: { equals: rating } }] : []),
        ]
      : [];

    const whereClause: Prisma.ReviewWhereInput = {
      projectId,
      project: {
        members: {
          some: {
            userId: session.user.id,
          },
        },
      },
      ...(searchFilters.length > 0 && { OR: searchFilters }),
    };

    const [reviews, totalReviews] = await Promise.all([
      prisma.review.findMany({
        where: whereClause,
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.review.count({
        where: whereClause,
      }),
    ]);

    const hasNextPage = totalReviews > page * perPage;
    const totalPages = Math.ceil(totalReviews / perPage);

    return { reviews, hasNextPage, totalPages };
  } catch (error) {
    console.log(error);

    return { error: "Failed to fetch reviews" };
  }
}
