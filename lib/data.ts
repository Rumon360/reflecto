import {
  Bell,
  Blocks,
  LayoutDashboard,
  User,
} from "lucide-react";

export const sidebarItems = [
  {
    id: 1,
    title: "Navigation",
    items: [
      {
        id: 1,
        title: "Dashboard",
        icon: LayoutDashboard,
        href: "/dashboard",
      },
    ],
  },
  {
    id: 2,
    title: "Settings",
    items: [
      {
        id: 2,
        title: "Profile",
        icon: User,
        href: "/dashboard/profile",
      },
      {
        id: 4,
        title: "Integrations",
        href: `/dashboard/integrations`,
        icon: Blocks,
      },
    ],
  },
];
