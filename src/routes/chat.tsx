import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, FileText, Image, Mic, Paperclip, Send, Square } from "lucide-react";
import { Card } from "@/components/AppShell";
import { useAppState } from "@/lib/store";
import { fetchFriends, type Friend } from "@/lib/friends";
import { useT } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Study Chat — BacFlow" },
      { name: "description", content: "Group and direct chats with classmates, share units, PDFs and images." },
      { property: "og:title", content: "Study Chat — BacFlow" },
      { property: "og:description", content: "Study groups and direct messages for Bac students." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Chat,
});

interface Msg { id: string; room: string; sender_id: string; sender_name: string; text: string; attach_kind: string | null; attach_label: string | null; attach_path: string | null }
const MAX = 20 * 1024 * 1024;
const dmRoom = (a: string, b: string) => `dm-${[a, b].sort().join("_")}`;

function fmt(t: string) {
  return t.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((p, i) =>
    p.startsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith("_") && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em> : p);
}

function Chat() {
  const s = useAppState();
  const uid = s.userId ?? "";
  const [friends, setFriends] = useState<Friend[]>([]);
  const [room, setRoom] = useState("group");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const { t, lang } = useT();
  const [err, setErr] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchFriends(uid).then(setFriends); }, [uid]);
  useEffect(() => {
    let alive = true;
    supabase.from("messages").select("*").eq("room", room).order("created_at").limit(200).then(({ data }) => { if (alive) setMsgs((data ?? []) as Msg[]); });
    const ch = supabase.channel(room === "group" ? "global_study_chat" : `room-${room}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `room=eq.${room}` },
      (p) => {
        const n = p.new as Msg;
        setMsgs((m) => (m.some((x) => x.id === n.id) ? m : [...m, n]));
        try {
          if (n.sender_id !== uid && document.visibilityState !== "visible" && "Notification" in window && Notification.permission === "granted")
            new Notification(`💬 ${n.sender_name}`, { body: n.text || n.attach_label || "📎", icon: "/favicon.png" });
        } catch { /* unsupported */ }
      }).subscribe();
    try { if ("Notification" in window && Notification.permission === "default") void Notification.requestPermission(); } catch { /* */ }
    return () => { alive = false; supabase.removeChannel(ch); };
  }, [room]);
  useEffect(() => {
    const scroller = end.current?.parentElement;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [msgs]);

  const send = async (extra: Partial<Msg> = {}, body = text) => {
    if (!body.trim() && !extra.attach_kind) return;
    setText(""); setErr("");
    const { data, error } = await supabase.from("messages").insert({ room, sender_name: s.name, text: body, ...extra }).select().single();
    if (error) return setErr(error.message);
    setMsgs((m) => (m.some((x) => x.id === data.id) ? m : [...m, data as Msg]));
  };
  const upload = async (f: File) => {
    if (f.size > MAX) return setErr("Files must be 20 MB or smaller");
    const path = `${uid}/${crypto.randomUUID()}-${f.name.replace(/[^\w.-]/g, "_")}`;
    const { error } = await supabase.storage.from("chat-files").upload(path, f);
    if (error) return setErr(error.message);
    send({ attach_kind: f.type.includes("pdf") ? "pdf" : "image", attach_label: f.name, attach_path: path }, "");
  };
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const voice = async () => {
    if (rec) { rec.stop(); setRec(null); return; }
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(st); const parts: Blob[] = [];
      r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = async () => {
        st.getTracks().forEach((t) => t.stop());
        const b = new Blob(parts, { type: r.mimeType || "audio/webm" });
        const path = `${uid}/${crypto.randomUUID()}-voice.webm`;
        const { error } = await supabase.storage.from("chat-files").upload(path, b, { contentType: b.type });
        if (error) return setErr(error.message);
        send({ attach_kind: "voice", attach_label: "🎤 Voice", attach_path: path }, "");
      };
      r.start(); setRec(r);
    } catch { setErr("Microphone not available"); }
  };
  const open = async (path: string) => {
    const { data } = await supabase.storage.from("chat-files").createSignedUrl(path, 600);
    if (data) window.open(data.signedUrl, "_blank");
  };
  const icon: Record<string, typeof FileText> = { pdf: FileText, image: Image, unit: BookOpen };
  const rooms = [{ id: "group", name: "Global Study Chat", ar: "دردشة الجميع" }, ...friends.map((f) => ({ id: dmRoom(uid, f.id), name: f.name, ar: "" }))];

  return (
    <div className="grid min-w-0 h-[calc(100dvh-21rem)] min-h-72 grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] gap-3 md:grid-cols-[16rem_minmax(0,1fr)] md:grid-rows-1 md:h-[calc(100dvh-11rem)]">
      <Card className="min-w-0 p-2 overflow-auto flex md:block gap-1">
        {rooms.map((r) => (
          <button key={r.id} onClick={() => setRoom(r.id)} className={`shrink-0 max-w-56 md:max-w-none md:w-full rounded-xl p-3 text-start text-sm ${room === r.id ? "bg-accent" : "hover:bg-muted"}`}>
            <div className="font-medium truncate">{lang === "ar" && r.ar ? r.ar : r.name}</div>{r.ar && lang !== "ar" && <div className="ar text-xs text-muted-foreground">{r.ar}</div>}
          </button>
        ))}
        {friends.length === 0 && <p className="p-3 text-xs text-muted-foreground">{t("Add friends to see their messages.")}</p>}
      </Card>
       <Card className="min-w-0 min-h-0 flex flex-col p-0 h-full overflow-hidden">
        <div className="min-h-0 flex-1 overflow-auto overscroll-contain p-3 sm:p-4 space-y-3">
          {msgs.length === 0 && <p className="text-sm text-muted-foreground">{t("No messages yet — say hi 👋")}</p>}
          {msgs.map((m) => {
            const mine = m.sender_id === uid; const I = m.attach_kind ? icon[m.attach_kind] ?? FileText : null;
            return (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} key={m.id} className={`flex ${mine ? "justify-end" : ""}`}>
                <div className={`min-w-0 max-w-[85%] sm:max-w-[75%] rounded-2xl px-3 py-2 text-sm [overflow-wrap:anywhere] ${mine ? "bg-gradient-brand text-primary-foreground" : "bg-muted"}`}>
                  {!mine && <div className="text-xs font-bold text-cyan mb-0.5">{m.sender_name}</div>}
                  {m.text && <div dir="auto">{fmt(m.text)}</div>}
                  {m.attach_kind === "voice" && m.attach_path ? <ChatVoice path={m.attach_path} /> : m.attach_kind === "image" && m.attach_path ? <ChatImage path={m.attach_path} alt={m.attach_label ?? ""} onOpen={() => open(m.attach_path!)} /> : I && (
                    <button disabled={!m.attach_path} onClick={() => m.attach_path && open(m.attach_path)} className="mt-2 flex max-w-full items-center gap-2 rounded-xl bg-background/30 p-2 text-xs text-start whitespace-normal [overflow-wrap:anywhere]">
                      <I className="size-4 shrink-0" />{m.attach_label}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
          <div ref={end} />
        </div>
        {err && <p className="px-4 text-xs text-flame">{err}</p>}
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="grid shrink-0 grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-2 border-t p-2 sm:p-3">
          <input ref={file} type="file" accept="application/pdf,image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ""; }} />
          <button type="button" title="Attach PDF or image (max 20 MB)" onClick={() => file.current?.click()} className="size-9 flex items-center justify-center rounded-lg hover:bg-muted"><Paperclip className="size-4" /></button>
          <button type="button" title="Voice message" onClick={voice} className={`size-9 flex items-center justify-center rounded-lg ${rec ? "bg-flame text-white animate-pulse" : "hover:bg-muted"}`}>{rec ? <Square className="size-4" /> : <Mic className="size-4" />}</button>
          <input dir="auto" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Message… (**bold**, _italic_)")} className="flex-1 min-w-0 rounded-xl bg-muted px-3 py-2 text-sm outline-none" />
          <button className="size-9 flex items-center justify-center rounded-lg bg-gradient-brand text-primary-foreground"><Send className="size-4" /></button>
        </form>
      </Card>
    </div>
  );
}

function ChatImage({ path, alt, onOpen }: { path: string; alt: string; onOpen: () => void }) {
  const [url, setUrl] = useState("");
  useEffect(() => { let on = true; void supabase.storage.from("chat-files").createSignedUrl(path, 3600).then(({ data }) => { if (on && data) setUrl(data.signedUrl); }); return () => { on = false; }; }, [path]);
  return (
    <button onClick={onOpen} className="mt-2 block overflow-hidden rounded-xl bg-background/30">
      {url ? <img src={url} alt={alt} loading="lazy" className="max-h-64 w-auto max-w-full object-contain" /> : <div className="h-40 w-48 animate-pulse" />}
    </button>
  );
}

function ChatVoice({ path }: { path: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => { let on = true; void supabase.storage.from("chat-files").createSignedUrl(path, 3600).then(({ data }) => { if (on && data) setUrl(data.signedUrl); }); return () => { on = false; }; }, [path]);
  return url ? <audio controls src={url} className="mt-2 h-10 max-w-full" /> : <div className="mt-2 h-10 w-48 animate-pulse rounded-xl bg-background/30" />;
}
