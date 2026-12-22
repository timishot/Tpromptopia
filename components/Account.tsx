"use client";

import { signIn, signOut } from "next-auth/react";

export const SignOut = () => <button type="button" onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button>;

export function SignIn({ to, title, failed }: { to: string; title: string; failed?: boolean }) {
  return (
    <div className="page">
      <h1>{title}</h1>
      <p>Your Google name goes next to the prompts you add. Your email address is never shown to anyone.</p>
      {failed && <p role="alert"><strong>That sign-in didn’t go through. Try it again.</strong></p>}
      <button className="button" type="button" onClick={() => signIn("google", { callbackUrl: to })}>Sign in with Google</button>
    </div>
  );
}
