import { isAuthRetryableFetchError, type Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { savedUserId } from "./store";

const BACKUP = "bacflow-session-backup";
const SIGNED_OUT = "bacflow-signed-out";
type Backup = { refresh_token: string; user_id: string };

const read = (): Backup | null => {
  try { const b = JSON.parse(localStorage.getItem(BACKUP) || "null") as Backup | null; return b?.refresh_token && b.user_id ? b : null; } catch { return null; }
};

/** Keep our own copy of the latest sign-in so a lost browser copy can be revived. */
export function rememberSession(session: Session | null | undefined) {
  if (!session) return;
  try {
    localStorage.setItem(BACKUP, JSON.stringify({ refresh_token: session.refresh_token, user_id: session.user.id }));
    localStorage.removeItem(SIGNED_OUT);
  } catch { /* storage blocked */ }
}

/** Only the sign-out button ends the account on this device. */
export async function signOutForReal() {
  try { localStorage.setItem(SIGNED_OUT, "1"); localStorage.removeItem(BACKUP); } catch { /* */ }
  await supabase.auth.signOut();
}

let pending: Promise<string | null> | null = null;
/** The account to show: the live session, one revived from the backup, or (connection trouble) the last account. */
export function resolveAccount(): Promise<string | null> {
  pending ??= (async () => {
    let session: Session | null = null;
    // On wake-up the client may still be refreshing; reusing the old backup token at the same time revokes the sign-in.
    for (let i = 0; i < 3 && !session; i++) {
      try { session = (await supabase.auth.getSession()).data.session; } catch { /* lock or storage hiccup */ }
      if (!session && i < 2) await new Promise((r) => setTimeout(r, 1200));
    }
    if (session) { rememberSession(session); return session.user.id; }
    try { if (localStorage.getItem(SIGNED_OUT)) return null; } catch { /* */ }
    const b = read();
    if (b) {
      try {
        const r = await supabase.auth.refreshSession({ refresh_token: b.refresh_token });
        if (r.data.session) { rememberSession(r.data.session); return r.data.session.user.id; }
        if (r.error && !isAuthRetryableFetchError(r.error)) {
          const again = (await supabase.auth.getSession()).data.session;
          if (again) { rememberSession(again); return again.user.id; }
          try { localStorage.removeItem(BACKUP); } catch { /* */ } return null;
        }
      } catch { /* network */ }
      return b.user_id; // can't reach the server: keep the saved progress, retry later
    }
    return typeof navigator !== "undefined" && !navigator.onLine ? savedUserId() : null;
  })().finally(() => { pending = null; });
  return pending;
}
