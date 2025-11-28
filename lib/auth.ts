import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { getUserByEmail, verifyPassword } from "./users";

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = credentials.email as string;
        const password = credentials.password as string;
        const user = await getUserByEmail(email);
        if (!user) {
          return null;
        }

        const isValid = await verifyPassword(password, user.password);
        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
        };
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnLoginPage = nextUrl.pathname.startsWith("/login");
      const protectedPaths = [
        "/",
        "/dashboard",
        "/new-user-onboarding",
        "/new-pc-onboarding",
        "/user-offboarding",
      ];
      const isProtectedPath = protectedPaths.some((path) =>
        nextUrl.pathname === path || nextUrl.pathname.startsWith(path + "/")
      );

      if (isProtectedPath && !isLoggedIn && !isOnLoginPage) {
        return false; // Redirect to login
      }

      if (isLoggedIn && isOnLoginPage) {
        return Response.redirect(new URL("/", nextUrl));
      }

      return true;
    },
  },
  /**
   * Allow Auth.js to trust the incoming host header so deployments
   * on preview/custom domains don't need additional env config.
   */
  trustHost: true,
};

