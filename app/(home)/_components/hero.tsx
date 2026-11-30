import { auth } from "@/auth";
import MaxWidthWrapper from "@/components/maxwidth-wrapper";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import React from "react";

async function Hero() {
  const session = await auth();
  const isAuthenticated = !!session;

  return (
    <MaxWidthWrapper className="py-20">
      <div className="max-w-2xl mx-auto scroll-m-20 space-y-6 flex flex-col items-center">
        <h1 className="text-center text-4xl font-extrabold tracking-tight text-balance md:text-5xl">
          Capture Real-Time Feedback with Reflecto
        </h1>
        <p className="text-lg md:text-xl text-center text-muted-foreground text-pretty">
          Empower your brand with actionable insights by collecting feedback in
          the most intuitive way. Reflecto helps you connect, improve, and grow.
        </p>
        <div>
          {isAuthenticated ? (
            <Button
              asChild
              size={"lg"}
              className="text-base md:text-lg font-semibold"
            >
              <Link href={"/dashboard"}>Go to Dashboard</Link>
            </Button>
          ) : (
            <Button
              asChild
              size={"lg"}
              className="text-base md:text-lg font-semibold"
            >
              <Link href={"/sign-up"}>Try it for free</Link>
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          Free to use. No credit card needed.
        </p>
      </div>
    </MaxWidthWrapper>
  );
}

export default Hero;
