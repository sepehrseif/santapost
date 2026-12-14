/** Provides the stationery layout used by account screens. */
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Art } from "./Art";
import { Logo, SoundToggle } from "./Shell";

const TROUBLE: Record<string, string> = {
  invalid_credentials: "That email and password are not on our list. Check them and try again.",
  email_not_confirmed: "Please confirm your email first. The letter is in your inbox.",
  user_already_exists: "That email already has a spot under the tree. Try signing in.",
  weak_password: "That password is a little too easy to guess. Try a longer one.",
  over_email_send_rate_limit: "The Post Bird needs a rest. Please try again in a few minutes.",
  over_request_rate_limit: "Too many tries in a row. Please wait a moment.",
  same_password: "That is your old password. Choose a new one.",
};
export const authTrouble = (error: { code?: string | undefined }) => TROUBLE[error.code ?? ""] ?? "The elves dropped something. Please try again.";

export function GoogleG() {
  return (
    <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
  );
}

/** The stationery every account screen is written on. */
export function AccountLetter({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-svh max-w-3xl flex-col overflow-x-clip px-4">
      <header className="flex items-center justify-between py-3">
        <Logo small />
        <SoundToggle />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center py-6">
        <article className="paper-sheet relative w-full max-w-lg -rotate-[0.4deg]">
          <div className="airmail h-2" aria-hidden="true" />
          <div className="px-6 pt-5 pb-7 sm:px-9">
            <div className="border-ink/30 flex items-center justify-between gap-3 border-b border-dashed pb-3">
              <p className="type-label">North Pole · Membership Office<br />Window 3, mind the reindeer</p>
              <Art name="santa" alt="" className="w-14 rotate-6" />
            </div>
            <h1 className="text-primary mt-5 text-4xl leading-[0.95] font-black sm:text-5xl">{title}</h1>
            <p className="font-hand mt-2 text-2xl leading-tight">{lead}</p>
            {children}
          </div>
          <Art name="st-postmark" className="pointer-events-none absolute -right-3 bottom-3 w-24 -rotate-12 opacity-50 mix-blend-multiply" />
          <Art name="obj-mouse-letter" className="anim-peek pointer-events-none absolute -top-10 right-10 -z-10 w-16" />
        </article>
        <p className="mt-6 text-center text-sm">Only here to look around? <Link to="/" className="link-ink">The demo needs no account</Link></p>
      </main>
    </div>
  );
}
