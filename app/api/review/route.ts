import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { reviewFormSchema } from "@/actions/review/create/schema";
import { getClientIp, reviewSubmitRatelimit } from "@/lib/redis";
import { Role } from "@prisma/client";
import { DiscordClient } from "@/lib/discord";

function toOrigin(value: string | null | undefined) {
  if (!value) return null;
  try {
    const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    return new URL(withScheme).origin;
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    const referer = request.headers.get("referer");

    const body = await request.json();
    const result = reviewFormSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.message },
        { status: 400 }
      );
    }

    const { token, name, image, email, content, rating } = result.data;

    const project = await prisma.project.findUnique({
      where: { token, active: true, reviewForm: { active: true } },
      select: {
        id: true,
        url: true,
        title: true,
        members: {
          where: { role: Role.ADMIN },
          select: { user: { select: { discordId: true } } },
        },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const adminDiscordId = project.members[0]?.user.discordId;

    const allowedOrigins = [process.env.NEXT_PUBLIC_APP_URL, project.url]
      .map(toOrigin)
      .filter((o): o is string => Boolean(o));
    const requestOrigin = toOrigin(origin) ?? toOrigin(referer);

    if (!requestOrigin || !allowedOrigins.includes(requestOrigin)) {
      return NextResponse.json(
        { error: "Unauthorized origin" },
        { status: 403 }
      );
    }

    const { success } = await reviewSubmitRatelimit.limit(
      getClientIp(request.headers, request.ip)
    );

    if (!success) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429 }
      );
    }

    await prisma.review.create({
      data: {
        projectId: project.id,
        name,
        email,
        rating: rating ? parseInt(rating) : undefined,
        description: content,
        image: image,
      },
    });

    if (adminDiscordId) {
      try {
        const discord = new DiscordClient(process.env.DISCORD_BOT_TOKEN);
        const dmChannel = await discord.createDM(adminDiscordId);

        const stars = "⭐".repeat(parseInt(rating || "0"));
        const reviewUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/project/${project.id}/reviews`;

        await discord.sendEmbed(dmChannel.id, {
          title: "🎉 New Review Received!",
          description: `You've received a new review for **${project.title}**`,
          fields: [
            {
              name: "Reviewer",
              value: name ?? "unknown",
              inline: true,
            },
            {
              name: "Rating",
              value: rating ? `${stars}` : "No rating provided",
              inline: true,
            },
            {
              name: "Feedback",
              value: content || "No feedback provided",
            },
          ],
          footer: {
            text: "Click the title to view all reviews",
          },
          url: reviewUrl,
          timestamp: new Date().toISOString(),
          color: 0x030712,
        });
      } catch (error) {
        console.log("DISCORD NOTIFICATION ERROR", error);
      }
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Review creation error", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
