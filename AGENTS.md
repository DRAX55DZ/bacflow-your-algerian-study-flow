<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the focus clock in a browser-safe external store mounted in AppShell, with account-scoped timestamp snapshots, so navigation cannot reset or duplicate sessions.
- Derive focus study days from positive completed focus minutes for every streak view and the leaderboard; skipped and zero-duration sessions earn no credit.
- Sign-in survival: keep a refresh-token backup in localStorage (src/lib/session.ts) and only clear it on the sign-out button, because the browser's own copy was being lost between visits.
- Keep Nova visibility in a browser-safe device preference shared by Settings and AppShell so hiding her also disables her shortcuts.
