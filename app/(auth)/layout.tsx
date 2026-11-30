import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

async function AuthLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (session) redirect("/dashboard");

  return (
    <main
      style={{
        backgroundImage:
          "radial-gradient(110% 110% at 50% 0%, hsl(var(--background)) 50%, hsl(var(--primary)))",
      }}
      className="flex justify-center items-center min-h-screen py-8"
    >
      {children}
    </main>
  );
}

export default AuthLayout;
