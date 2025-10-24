import { PrismaClient } from "@prisma/client";
import { hashSync } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Adding Account records...");

  // Get all users
  const users = await prisma.user.findMany();

  const passwords: Record<string, string> = {
    "admin@noelclub.com": "admin123",
    "gatekeeper@noelclub.com": "gatekeeper123",
    "gatekeeper2@noelclub.com": "gatekeeper123",
    "waiter@noelclub.com": "waiter123",
    "waiter2@noelclub.com": "waiter123",
    "waiter3@noelclub.com": "waiter123",
  };

  for (const user of users) {
    if (!user.email) continue;
    const password = passwords[user.email];
    if (password) {
      // Check if account already exists
      const existing = await prisma.account.findFirst({
        where: {
          userId: user.id,
          providerId: "credential",
        },
      });

      if (!existing) {
        await prisma.account.create({
          data: {
            userId: user.id,
            accountId: user.email,
            providerId: "credential",
            password: hashSync(password, 10),
          },
        });
        console.log(`✅ Created account for ${user.email}`);
      } else {
        console.log(`⏭️  Account already exists for ${user.email}`);
      }
    }
  }

  console.log("✨ Done!");
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
