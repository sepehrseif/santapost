/** Provides helpers for handling operations that can fail. */
import { toast } from "sonner";
import { trouble } from "@/content/club";

type Outcome = { ok: true } | { ok: false; code: string };
/** Runs a server action; on refusal or failure shows a friendly line and returns null. */
export async function attempt<T extends Outcome>(call: () => Promise<T>): Promise<Extract<T, { ok: true }> | null> {
  try {
    const result = await call();
    if (result.ok) return result as Extract<T, { ok: true }>;
    toast(trouble(result.code));
  } catch {
    toast(trouble("error"));
  }
  return null;
}
export const inviteLink = (token: string) => `${window.location.origin}/invite/open#${token}`;
export async function copyText(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast(`${what} copied.`);
  } catch {
    toast(text);
  }
}
