import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "CUSTOMER" | "ADMIN";
      loyaltyPoints: number;
      loyaltyTier: "SILVER" | "GOLD" | "PLATINUM";
    } & DefaultSession["user"];
  }

  interface User {
    role?: "CUSTOMER" | "ADMIN";
    loyaltyPoints?: number;
    loyaltyTier?: "SILVER" | "GOLD" | "PLATINUM";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "CUSTOMER" | "ADMIN";
    loyaltyPoints?: number;
    loyaltyTier?: "SILVER" | "GOLD" | "PLATINUM";
  }
}
