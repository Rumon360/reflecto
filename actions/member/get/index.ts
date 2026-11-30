import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export async function getMembers(projectId: string) {
  const session = await auth();

  if (!session) {
    return { error: "Unauthorized" };
  }

  try {
    const members = await prisma.member.findMany({
      where: {
        projectId,
        project: { members: { some: { userId: session.user.id } } },
      },
      include: {
        user: {
          select: { id: true, username: true, email: true, image: true },
        },
      },
    });

    return { data: members };
  } catch (error) {
    console.log("Error fetching members", error);
    return { error: "Internal server error" };
  }
}
