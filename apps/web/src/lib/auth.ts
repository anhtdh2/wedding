import bcrypt from "bcryptjs";
import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { prisma, type UserRole } from "@happywed/database";
import { z } from "zod";
import { authConfig } from "./auth.config";
import { resolveCurrentRole } from "./current-role";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
    } & DefaultSession["user"];
  }

  interface User {
    role?: UserRole;
  }
}

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mật khẩu", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase().trim() },
        });
        if (!user?.passwordHash) return null;

        const isValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const normalizedEmail = user.email.toLowerCase().trim();
        const existing = await prisma.user.upsert({
          where: { email: normalizedEmail },
          update: {
            name: user.name ?? undefined,
            image: user.image ?? undefined,
          },
          create: {
            email: normalizedEmail,
            name: user.name,
            image: user.image,
            role: "USER",
          },
        });
        user.id = existing.id;
        user.role = existing.role;
      }
      return true;
    },
  },
});

async function loadRole(id: string): Promise<UserRole | null> {
  const user = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  return user?.role ?? null;
}

/** The signed-in user, or null. An "ADMIN" role here is always confirmed by the database. */
export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  const role = await resolveCurrentRole(session.user, loadRole);
  return { ...session, user: { ...session.user, role } };
}

export async function requireAdminSession() {
  const session = await requireSession();
  if (!session || session.user.role !== "ADMIN") {
    return null;
  }
  return session;
}
