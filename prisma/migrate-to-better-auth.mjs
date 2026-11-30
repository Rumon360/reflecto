// One-off migration, safe to re-run: node prisma/migrate-to-better-auth.mjs
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  const users = await prisma.$runCommandRaw({
    update: "User",
    updates: [
      {
        q: { email_verified: { $exists: false }, emailVerified: { $type: "date" } },
        u: { $set: { email_verified: true } },
        multi: true,
      },
      {
        q: { email_verified: { $exists: false } },
        u: { $set: { email_verified: false } },
        multi: true,
      },
    ],
  });
  console.log("Users updated:", users.nModified ?? users);

  const projects = await prisma.$runCommandRaw({
    update: "Project",
    updates: [{ q: { active: false }, u: { $set: { active: true } }, multi: true }],
  });
  console.log("Projects reactivated:", projects.nModified ?? projects);

  const dupes = await prisma.$runCommandRaw({
    aggregate: "Member",
    pipeline: [
      { $sort: { role: 1, createdAt: 1 } },
      {
        $group: {
          _id: { userId: "$userId", projectId: "$projectId" },
          ids: { $push: "$_id" },
          count: { $sum: 1 },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ],
    cursor: {},
  });
  const extraIds = dupes.cursor.firstBatch.flatMap((group) => group.ids.slice(1));
  if (extraIds.length > 0) {
    await prisma.$runCommandRaw({
      delete: "Member",
      deletes: [{ q: { _id: { $in: extraIds } }, limit: 0 }],
    });
  }
  console.log("Duplicate memberships removed:", extraIds.length);

  const { cursor } = await prisma.$runCommandRaw({
    listCollections: 1,
    filter: { name: "Subscription" },
  });
  if (cursor.firstBatch.length > 0) {
    await prisma.$runCommandRaw({ drop: "Subscription" });
    console.log("Dropped Subscription collection");
  }
} finally {
  await prisma.$disconnect();
}
