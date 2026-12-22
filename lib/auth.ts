import "server-only";
import { getServerSession, type NextAuthOptions } from "next-auth";
import Google from "next-auth/providers/google";
import { account } from "./store";

export const authOptions: NextAuthOptions = {
  providers: [Google({ clientId: process.env.GOOGLE_ID ?? "", clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "" })],
  session: { strategy: "jwt" },
  pages: { signIn: "/me", error: "/me" },
  callbacks: {
    signIn: ({ profile }) => !!profile?.email && (profile as { email_verified?: boolean }).email_verified !== false,
    async jwt({ token }) {
      // Once per sign-in, tie the cookie to an account on this site
      if (!token.uid && token.email) {
        const user = await account(token.email, token.name ?? "", token.picture ?? undefined);
        token.uid = user.id;
        token.name = user.name;
      }
      return token;
    },
    session: ({ session, token }) => ({ expires: session.expires, user: { id: token.uid as string, name: token.name } }),
  },
};

export type Me = { id: string; name: string };

export async function me(): Promise<Me | null> {
  const session = (await getServerSession(authOptions)) as { user?: Partial<Me> } | null;
  return session?.user?.id ? { id: session.user.id, name: session.user.name ?? "" } : null;
}
