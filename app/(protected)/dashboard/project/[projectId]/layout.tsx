import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";

type Props = {
  children: React.ReactNode;
  params: {
    projectId: string;
  };
};

const objectIdRegex = /^[a-f\d]{24}$/i;

async function ProjectIDLayout({ children, params }: Props) {
  const session = await auth();
  if (!session) return redirect("/login");

  if (!objectIdRegex.test(params.projectId)) return redirect("/dashboard");

  const project = await prisma.project.findUnique({
    where: {
      id: params.projectId,
      members: { some: { userId: session.user.id } },
    },
    select: { id: true },
  });

  if (!project) return redirect("/dashboard");

  return <>{children}</>;
}

export default ProjectIDLayout;
