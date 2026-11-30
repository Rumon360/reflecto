"use server";

import { prisma } from "@/lib/db";

import { auth } from "@/auth";
import { createProjectSchema } from "./schema";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Role } from "@prisma/client";

export async function createProject(data: z.infer<typeof createProjectSchema>) {
  const session = await auth();

  if (!session) {
    return { error: "Unauthorized" };
  }

  const result = createProjectSchema.safeParse(data);

  if (!result.success) {
    return {
      error: result.error.message,
    };
  }

  const { title, description, url } = result.data;

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isProfileCompleted: true },
    });

    if (!user?.isProfileCompleted) {
      return { error: "You must complete your profile to create a project" };
    }

    await prisma.project.create({
      data: {
        title,
        description,
        url,
        members: {
          create: {
            userId: session.user.id,
            role: Role.ADMIN,
          },
        },
        reviewForm: { create: {} },
      },
    });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Project creation error:", error);
    return { error: "Internal server error" };
  }
}
