import NextAuth, { type AuthOptions } from "next-auth";
import type { Provider } from "next-auth/providers/index";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "@/lib/db";
// @ts-ignore
import bcrypt from "bcryptjs";

const providers: Provider[] = [
  CredentialsProvider({
    name: "Credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email = credentials?.email?.toLowerCase().trim();
      const password = credentials?.password || "";

      if (!email || !password) return null;

      const customer = await prisma.customer.findUnique({
        where: { email },
      });

      if (!customer?.passwordHash) return null;

      const isValid = await bcrypt.compare(password, customer.passwordHash);
      if (!isValid) return null;

      return {
        id: customer.id,
        name: customer.name || "",
        email: customer.email,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

const handler = NextAuth({
  providers,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (!user?.email) return false;

      // Upsert customer for both OAuth and credentials login
      await prisma.customer.upsert({
        where: { email: user.email },
        update: {
          name: user.name || undefined,
        },
        create: {
          email: user.email,
          name: user.name || null,
          isActive: true,
          isGuest: false,
        },
      });

      return true;
    },
    async jwt({ token, user, account }) {
      // On first sign-in (user object exists), look up the real Customer ID
      if (user?.email) {
        const customer = await prisma.customer.findUnique({
          where: { email: user.email },
          select: { id: true },
        });
        if (customer) {
          token.sub = customer.id;
          token.customerId = customer.id;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.customerId as string) || token.sub || "";
        session.user.image = null;
      }
      return session;
    },
  },
});

export { handler as GET, handler as POST };