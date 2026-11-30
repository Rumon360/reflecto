"use client";

import { sidebarItems } from "@/lib/data";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { Podcast, Settings, type LucideIcon } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

type SidebarContentProps = {
  className?: string;
};

type NavItem = { href: string; icon: LucideIcon; title: string };

function NavSection({
  title,
  items,
  pathname,
}: {
  title: string;
  items: NavItem[];
  pathname: string;
}) {
  return (
    <div className="mb-4">
      <h3 className="text-xs font-semibold text-muted-foreground mb-1">
        {title}
      </h3>
      <ul>
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-10 items-center gap-2 -mx-2 px-2 text-sm rounded-md transition-colors duration-150 ease-out hover:bg-accent hover:text-accent-foreground",
                  active && "bg-accent text-primary"
                )}
              >
                <item.icon className="size-4" />
                {item.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SidebarContent({ className }: SidebarContentProps) {
  const params = useParams();
  const pathname = usePathname();
  const projectId = params.projectId as string | undefined;

  return (
    <div
      className={cn("text-base h-full w-full relative font-medium", className)}
    >
      <ScrollArea>
        <div className="px-2">
          {projectId && (
            <NavSection
              title="Project"
              pathname={pathname}
              items={[
                {
                  href: `/dashboard/project/${projectId}/settings`,
                  icon: Settings,
                  title: "Settings",
                },
                {
                  href: `/dashboard/project/${projectId}/reviews`,
                  icon: Podcast,
                  title: "Reviews",
                },
              ]}
            />
          )}
          {sidebarItems.map((section) => (
            <NavSection
              key={section.id}
              title={section.title}
              pathname={pathname}
              items={section.items}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

export default SidebarContent;
