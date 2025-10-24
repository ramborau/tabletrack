import { PrismaClient } from "@prisma/client";
import { verifyPassword } from "better-auth/crypto";

const prisma = new PrismaClient();

async function verifyStoredPassword() {
  // Get the account from database
  const account = await prisma.account.findFirst({
    where: {
      accountId: "admin@noelclub.com",
      providerId: "credential",
    },
  });

  if (!account || !account.password) {
    console.log("❌ Account or password not found");
    await prisma.$disconnect();
    return;
  }

  console.log("Found account:", account.accountId);
  console.log("Stored hash:", account.password);

  // Try to verify with different passwords
  const testPasswords = ["admin123", "Ramborau46**"];

  for (const pwd of testPasswords) {
    try {
      const isValid = await verifyPassword({
        password: pwd,
        hash: account.password,
      });
      console.log(`\nPassword "${pwd}": ${isValid ? "✅ VALID" : "❌ INVALID"}`);
    } catch (error) {
      console.log(`\nPassword "${pwd}": ❌ ERROR -`, error);
    }
  }

  await prisma.$disconnect();
}

verifyStoredPassword().catch(console.error);
