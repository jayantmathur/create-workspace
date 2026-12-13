import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { username } from "better-auth/plugins";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { getRequest } from "@tanstack/react-start/server";
import { pg as prisma } from "#/db";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  plugins: [username(), tanstackStartCookies()], // make sure tanstackStartCookies() is the last plugin in the array],
  //   socialProviders: {
  //     github: {
  //       clientId: process.env.GITHUB_CLIENT_ID as string,
  //       clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
  //     },
  //   },
  advanced: {
    database: { joins: true },
  },
});

export async function getUser() {
  const session = await auth.api.getSession({
    headers: getRequest().headers,
  });

  if (!session) {
    throw new Error("Unauthorized");
  }

  return session.user;
}
