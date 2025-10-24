import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";

const prisma = new PrismaClient();

async function setSimplePassword() {
  // Use a simple password without special characters
  const password = "admin123";
  const hash = await hashPassword(password);

  console.log("Setting simple password:", password);
  console.log("Hash:", hash);

  // Update admin account
  await prisma.account.updateMany({
    where: {
      accountId: "admin@noelclub.com",
      providerId: "credential",
    },
    data: {
      password: hash,
    },
  });

  console.log("✅ Admin password updated to:", password);

  await prisma.$disconnect();
}

setSimplePassword().catch(console.error);
