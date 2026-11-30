import React from "react";
import ProjectCard from "../_components/cards/project-card";
import CreateProjectWrapper from "../_components/wrapper/create-project";
import { getProjects } from "@/actions/project/get";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FolderPlus, Plus } from "lucide-react";

async function DashboardPage() {
  const { data, error } = await getProjects();

  if (error) {
    return redirect("/login");
  }

  return (
    <main className="h-full w-full relative">
      <h2 className="pt-4 text-2xl font-semibold tracking-tight first:mt-0">
        My Projects
      </h2>
      {data && data.length > 0 ? (
        <div className="pt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-16 text-center">
          <FolderPlus className="size-8 text-muted-foreground" />
          <h3 className="text-lg font-semibold text-balance">
            You don&apos;t have any projects yet
          </h3>
          <p className="max-w-sm text-sm text-muted-foreground text-pretty">
            Create a project to get a review link you can share with your
            customers.
          </p>
          <CreateProjectWrapper>
            <Button className="mt-2">
              <Plus />
              Create a project
            </Button>
          </CreateProjectWrapper>
        </div>
      )}
    </main>
  );
}

export default DashboardPage;
