import { DefaultSession } from "next-auth";
import { JWT } from "next-auth/jwt";

declare module "next-auth" {
  /**
   * Returned by `useSession`, `auth`, etc.
   */
  interface Session {
    user: {
      /** The user's role. */
      role: "ADMIN" | "MEMBER";
      /** The user's ID. */
      id: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: "ADMIN" | "MEMBER";
  }
}

declare module "next-auth/jwt" {
  /** Returned by the `jwt` callback and `auth`, when using JWT sessions */
  interface JWT {
    /** The user's role. */
    role?: "ADMIN" | "MEMBER";
  }
}
