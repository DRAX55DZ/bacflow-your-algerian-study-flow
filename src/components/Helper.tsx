import { useEffect, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { X, ChevronRight } from "lucide-react";
import nova from "@/assets/helper-nova.webp";
import { addTarget, streak, studiedOn, studyActivity, today, useAppState } from "@/lib/store";
import { configureTimer, toggleTimer, useFocusTimer } from "@/lib/focus-timer";
import { HELPER_NAME, MOTIVATION, SHORTCUTS, TIPS, daysToBac, greeting, todaysChallenge, type Line, type ShortcutAction } from "@/lib/helper";
import { calcEvaluate, calcFormat } from "@/lib/calc";

type Tab = "today" | "tip" | "motivation" | "calc" | "shortcuts";
const TABS: { id: Tab; label: Line }[] = [
  { id: "today", label: { en: "Today", ar: "اليوم" } },
  { id: "tip", label: { en: "Tips", ar: "نصائح" } },
  { id: "motivation", label: { en: "Motivation", ar: "تحفيز" } },
  { id: "calc", label: { en: "Calc", ar: "حاسبة" } },
  { id: "shortcuts", label: { en: "Shortcuts", ar: "اختصارات" } },
];
const GREETED = "bacflow-helper-greeted";
const KEYS: { k: string; lbl: string; wide?: boolean }[] = [
  { k: "C", lbl: "C" }, { k: "del", lbl: "⌫" }, { k: "%", lbl: "%" }, { k: "/", lbl: "÷" },
  { k: "7", lbl: "7" }, { k: "8", lbl: "8" }, { k: "9", lbl: "9" }, { k: "*", lbl: "×" },
  { k: "4", lbl: "4" }, { k: "5", lbl: "5" }, { k: "6", lbl: "6" }, { k: "-", lbl: "−" },
  { k: "1", lbl: "1" }, { k: "2", lbl: "2" }, { k: "3", lbl: "3" }, { k: "+", lbl: "+" },
  { k: "0", lbl: "0" }, { k: ".", lbl: "." }, { k: "=", lbl: "=", wide: true },
];

/** Nova, a hand-written (no AI) study buddy with tips, motivation and shortcuts. */
export function Helper({ onNotes }: { onNotes: () => void }) {
  const s = useAppState();
  const path = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("today");
  const [i, setI] = useState(0);
  const [bubble, setBubble] = useState(false);
  const L = (l: Line) => (s.lang === "ar" ? l.ar : l.en);
  const days = streak(s.activity, s.allDone, s.focus);
  const studied = studiedOn(studyActivity(s.activity, s.focus), s.allDone, today());

  // Say hi once a day, until the student taps or dismisses it.
  useEffect(() => {
    try { if (localStorage.getItem(GREETED) !== today()) setBubble(true); } catch { /* */ }
  }, []);
  const dismissBubble = () => { setBubble(false); try { localStorage.setItem(GREETED, today()); } catch { /* */ } };

  const run = (a: ShortcutAction) => {
    if (a === "notes") { setOpen(false); onNotes(); }
    else if (a === "timer") toggleTimer();
    else if (a === "helper") setOpen((o) => !o);
    else { void navigate({ to: a }); }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      if (e.key === "Escape") { setOpen(false); return; }
      if (open && tab === "calc") return; // typing on the calculator, not a shortcut
      const sc = SHORTCUTS.find((x) => x.key === e.key.toUpperCase()) ?? (e.key === "?" ? SHORTCUTS.find((x) => x.action === "helper") : undefined);
      if (!sc) return;
      e.preventDefault();
      run(sc.action);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tips = TIPS[path] ?? TIPS["/"] ?? [];
  const list = tab === "tip" ? tips : MOTIVATION;
  const line = list.length ? list[i % list.length] : undefined;
  const next = () => setI((n) => n + 1);
  const timer = useFocusTimer();
  const challenge = todaysChallenge();
  const challengeAdded = s.targets.some((x) => x.text === L(challenge));
  const doneTargets = s.targets.filter((x) => x.done).length;
  const focusToday = s.focus[today()] ?? 0;
  const [expr, setExpr] = useState("");
  const [res, setRes] = useState<string | null>(null);
  const [err, setErr] = useState(false);
  const press = (k: string) => {
    setErr(false);
    if (k === "C") { setExpr(""); setRes(null); return; }
    if (k === "del") { setExpr((e) => e.slice(0, -1)); setRes(null); return; }
    if (k === "=") {
      const v = calcEvaluate(expr);
      if (v === null) { setErr(true); return; }
      setRes(calcFormat(v)); setExpr(""); return;
    }
    const isOp = "+-*/".includes(k);
    if (k === "%") {
      const v = calcEvaluate(res ?? expr);
      if (v !== null) { setRes(null); setExpr(calcFormat(v / 100)); }
      return;
    }
    if (res !== null) {
      setExpr(isOp ? res + k : k === "." ? "0." : k);
      setRes(null);
      return;
    }
    if (isOp) {
      if (!expr) { if (k === "-") setExpr("-"); return; }
      setExpr(/[+\-*/]$/.test(expr) ? expr.slice(0, -1) + k : expr + k);
      return;
    }
    const last = expr.split(/[+\-*/]/).pop() ?? "";
    if (k === "." && last.includes(".")) return;
    if (k === "0" && last === "0") return;
    setExpr(expr + k);
  };
  const undone = s.targets.find((x) => !x.done);
  const mood = focusToday >= 60 ? { e: "✌️😏", t: { en: "Smug mode: 60+ min. Too easy.", ar: "وضع الغرور: +60 دقيقة. سهلة جداً." } }
    : focusToday >= 10 ? { e: "🤓📚", t: { en: "Only that much? *adjusts librarian glasses*", ar: "فقط هذا؟ *تعدّل نظارة أمينة المكتبة*" } }
    : { e: "😱🌀", t: { en: "Zero focus… existential dread intensifies.", ar: "صفر تركيز… الرعب الوجودي يتصاعد." } };
  const nextStep: { text: Line; act?: () => void; btn?: Line } = !studied && focusToday === 0
    ? { text: { en: "You haven't studied yet today. One 25-min session saves your streak.", ar: "لم تراجع اليوم بعد. جلسة 25 دقيقة تحفظ سلسلتك." } }
    : undone
    ? { text: { en: `Next target: ${undone.text}`, ar: `الهدف التالي: ${undone.text}` } }
    : s.targets.length === 0
    ? { text: { en: "No targets yet. Add today's challenge below!", ar: "لا أهداف بعد. أضف تحدي اليوم!" } }
    : { text: { en: "All targets done! Log a formula or mistake to lock it in.", ar: "أنجزت كل الأهداف! دوّن قانونًا أو خطأ لتثبيته." }, act: () => { setOpen(false); onNotes(); }, btn: { en: "Open log", ar: "افتح السجل" } };
  const startFocus = () => { if (!timer.run) { configureTimer(25, 5, true); toggleTimer(); } setOpen(false); void navigate({ to: "/focus" }); };

  return (
    <>
      <AnimatePresence>
        {bubble && !open && (
          <motion.button
            key="bubble"
            initial={{ opacity: 0, y: 8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}
            onClick={() => { dismissBubble(); setOpen(true); }}
            className="fixed rounded-2xl border bg-popover/95 text-popover-foreground shadow-lg z-40 bottom-[10.5rem] end-4 max-w-[15rem] px-3 py-2 text-start text-sm md:bottom-28 md:end-6"
            dir="auto"
          >
            {L(greeting(s.name, days, studied))}
          </motion.button>
      <motion.span key={mood.e} title={L(mood.t)} initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: [0, -12, 12, 0] }} transition={{ rotate: { repeat: Infinity, duration: 2.4 } }} className="pointer-events-none fixed z-40 bottom-[8.5rem] end-2 rounded-full border bg-popover px-1.5 py-0.5 text-sm shadow-lg md:bottom-[4.5rem] md:end-4">{mood.e}</motion.span>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => { dismissBubble(); setOpen((o) => !o); }}
        aria-label={L(HELPER_NAME)}
        title={`${L(HELPER_NAME)} (H)`}
        whileHover={{ y: -3 }} whileTap={{ scale: 0.94 }}
        className="fixed z-40 bottom-24 end-4 size-16 overflow-hidden rounded-full border-2 border-primary bg-gradient-brand glow-violet md:bottom-6 md:end-6"
      >
        <img src={nova} alt="" width={64} height={64} className="size-full object-cover object-top scale-125 translate-y-2" />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.aside
            key="panel"
            initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: "spring", damping: 24, stiffness: 300 }}
            className="fixed rounded-2xl border bg-popover/95 text-popover-foreground shadow-xl z-50 bottom-44 end-3 w-[min(22rem,calc(100%-1.5rem))] p-4 md:bottom-26 md:end-6"
            aria-label={L(HELPER_NAME)}
          >
            <div className="flex items-end gap-3">
              <img src={nova} alt={L(HELPER_NAME)} width={96} height={96} className="size-24 shrink-0 -mt-14 drop-shadow-[0_0_18px_var(--violet)]" />
              <div className="min-w-0 flex-1">
                <div className="font-bold text-gradient">{L(HELPER_NAME)}</div>
                <div className="text-xs text-muted-foreground">{s.lang === "ar" ? "رفيقتك في المراجعة" : "Your study buddy"}</div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="size-8 shrink-0 flex items-center justify-center rounded-full hover:bg-muted"><X className="size-4" /></button>
            </div>

            <div className="mt-3 flex gap-1 rounded-full bg-muted p-1">
              {TABS.map((x) => (
                <button key={x.id} onClick={() => { setTab(x.id); setI(0); }} className="relative flex-1 rounded-full px-2 py-1.5 text-xs font-medium">
                  {tab === x.id && <motion.span layoutId="helper-tab" className="absolute inset-0 rounded-full bg-gradient-brand" />}
                  <span className={`relative ${tab === x.id ? "text-primary-foreground" : "text-muted-foreground"}`}>{L(x.label)}</span>
                </button>
              ))}
            </div>

            {tab === "today" ? (
              <div className="mt-3 grid gap-2">
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { v: `🔥 ${days}`, l: s.lang === "ar" ? "سلسلة" : "streak" },
                    { v: `${doneTargets}/${s.targets.length}`, l: s.lang === "ar" ? "أهداف" : "targets" },
                    { v: `${focusToday}′`, l: s.lang === "ar" ? "تركيز" : "focus" },
                  ].map((x) => (
                    <div key={x.l} className="rounded-xl bg-muted/60 p-2"><div className="font-bold">{x.v}</div><div className="text-[10px] text-muted-foreground">{x.l}</div></div>
                  ))}
                </div>
                <div className="rounded-2xl border bg-muted/60 p-3 text-sm" dir="auto">
                  <div className="text-xs font-bold text-mint">{s.lang === "ar" ? "💜 نوفا تتابع تركيزك" : "💜 Nova checks your focus"}</div>
                  <div className="mt-1">{focusToday === 0 ? (s.lang === "ar" ? "لم تركز اليوم بعد… 25 دقيقة فقط وسأكون فخورة بك!" : "No focus yet today… just 25 minutes and I'll be proud of you!") : focusToday < 60 ? (s.lang === "ar" ? `${focusToday} دقيقة تركيز — بداية رائعة! حاول الوصول إلى ساعة.` : `${focusToday} min focused — great start! Try to reach 1 hour.`) : focusToday < 180 ? (s.lang === "ar" ? `${focusToday} دقيقة! أنت في المسار الصحيح، لا تنسَ شرب الماء 💧` : `${focusToday} min! You're on track — don't forget to drink water 💧`) : (s.lang === "ar" ? `${focusToday} دقيقة! عمل بطولي — خذ استراحة حقيقية وارتح 😴` : `${focusToday} min! Heroic work — take a real break and rest 😴`)}</div>
                </div>
                <div className="rounded-2xl border border-primary/40 bg-primary/10 p-3 text-sm" dir="auto">
                  <div className="text-xs font-bold text-primary">{s.lang === "ar" ? "🎯 خطوتك التالية" : "🎯 Your next step"}</div>
                  <div className="mt-1">{L(nextStep.text)}</div>
                  {nextStep.act && nextStep.btn && <button onClick={nextStep.act} className="mt-2 rounded-full bg-gradient-brand px-3 py-1 text-xs font-bold text-primary-foreground">{L(nextStep.btn)}</button>}
                </div>
                <p className="text-center text-xs text-muted-foreground">{s.lang === "ar" ? `باقي ${daysToBac()} يوم على البكالوريا 📅` : `${daysToBac()} days left until the Bac 📅`}</p>
                <div className="rounded-2xl bg-muted/60 p-3" dir="auto">
                  <div className="text-xs font-bold text-flame">{s.lang === "ar" ? "⚡ تحدي اليوم" : "⚡ Today's challenge"}</div>
                  <div className="mt-1 text-sm">{L(challenge)}</div>
                  <button disabled={challengeAdded} onClick={() => void addTarget(L(challenge))} className="mt-2 rounded-full bg-gradient-brand px-3 py-1 text-xs font-bold text-primary-foreground disabled:opacity-60">
                    {challengeAdded ? (s.lang === "ar" ? "✓ أضيف إلى أهدافك" : "✓ Added to your targets") : (s.lang === "ar" ? "+ أضفه إلى أهداف اليوم" : "+ Add to today's targets")}
                  </button>
                </div>
                <button onClick={startFocus} className="rounded-xl border px-3 py-2 text-sm font-medium hover:bg-muted">
                  {timer.run ? (s.lang === "ar" ? "⏱️ المؤقت يعمل — افتحه" : "⏱️ Timer running — open it") : (s.lang === "ar" ? "▶️ ابدأ 25 دقيقة تركيز الآن" : "▶️ Start a 25-min focus now")}
                </button>
              </div>
            ) : tab === "calc" ? (
              <div className="mt-3 grid gap-2">
                <div className="rounded-2xl bg-muted/60 p-3" dir="ltr">
                  <div className="min-h-4 truncate text-end text-xs text-muted-foreground">{expr ? expr.replace(/\*/g, "×").replace(/\//g, "÷") : res ? "=" : " "}</div>
                  <div className={`truncate text-end text-2xl font-bold tabular-nums ${err ? "text-destructive" : ""}`} dir="auto">
                    {err ? (s.lang === "ar" ? "خطأ" : "Error") : res ?? (expr ? expr.replace(/\*/g, "×").replace(/\//g, "÷") : "0")}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {KEYS.map((x) => (
                    <button key={x.k} onClick={() => press(x.k)} aria-label={x.k} className={`rounded-xl px-2 py-2 text-sm font-bold tabular-nums ${x.k === "=" ? "col-span-2 bg-gradient-brand text-primary-foreground" : x.k === "C" || x.k === "del" || x.k === "%" ? "bg-muted text-muted-foreground" : "border hover:bg-muted"}`}>
                      {x.lbl}
                    </button>
                  ))}
                </div>
                <p className="text-center text-xs text-muted-foreground">{"\n"}</p>
              </div>
            ) : tab !== "shortcuts" ? (
              <div className="mt-3">
                <AnimatePresence mode="wait">
                  <motion.p key={`${tab}-${i}`} dir="auto" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} className="min-h-16 rounded-2xl bg-muted/60 p-3 text-sm leading-relaxed">
                    {line ? L(line) : ""}
                  </motion.p>
                </AnimatePresence>
                <button onClick={next} className="mt-2 ms-auto flex items-center gap-1 rounded-full bg-gradient-brand px-3 py-1.5 text-xs font-bold text-primary-foreground">
                  {tab === "tip" ? (s.lang === "ar" ? "نصيحة أخرى" : "Another tip") : (s.lang === "ar" ? "واحدة أخرى" : "One more")} <ChevronRight className="size-3 rtl:rotate-180" />
                </button>
              </div>
            ) : (
              <ul className="mt-3 grid max-h-64 gap-1 overflow-auto">
                {SHORTCUTS.map((x) => (
                  <li key={x.key}>
                    <button onClick={() => run(x.action)} className="flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-sm hover:bg-muted">
                      <kbd className="hidden md:inline-flex size-6 shrink-0 items-center justify-center rounded-md border bg-muted font-mono text-xs">{x.key}</kbd>
                      <span className="min-w-0 flex-1 text-start">{L(x.label)}</span>
                      <ChevronRight className="size-3 shrink-0 text-muted-foreground rtl:rotate-180" />
                    </button>
                  </li>
                ))}
                <li className="hidden md:block px-2 pt-1 text-xs text-muted-foreground">{s.lang === "ar" ? "اضغط الحرف على لوحة المفاتيح في أي صفحة." : "Press the letter on your keyboard from any page."}</li>
              </ul>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
