import { UserRole } from "@prisma/client";

declare module "better-auth" {
  interface User {
    role: UserRole;
  }

  interface Session {
    user: User & {
      role: UserRole;
    };
  }
}

declare module "better-auth/react" {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      image?: string | null;
      emailVerified: boolean;
      createdAt: Date;
      updatedAt: Date;
      role: UserRole;
    };
  }
}
