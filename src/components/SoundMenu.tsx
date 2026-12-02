import { useEffect, useState } from "react";
import { Music2, Pause, Volume2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n";
import { AMBIENCE, MUSIC, RECITERS, SURAHS, playQuran, playSynth, setVolume, stopSound, type SoundDef } from "@/lib/sounds";

type Playing = { id: string; title: string } | null;

export function SoundMenu() {
  const { t, lang } = useT();
  const ar = lang === "ar";
  const [playing, setPlaying] = useState<Playing>(null);
  const [vol, setVol] = useState(60);
  const [reciter, setReciter] = useState<string>(RECITERS[0]!.id);
  const [err, setErr] = useState("");
  useEffect(() => () => stopSound(), []);
  useEffect(() => setVolume(vol / 100), [vol]);

  const synth = (s: SoundDef) => { setErr(""); playSynth(s.id); setPlaying({ id: s.id, title: `${s.emoji} ${ar ? s.ar : s.label}` }); };
  const quran = (n: string, name: string) => { setErr(""); playQuran(reciter, n, () => { setErr(t("Couldn't load the recitation. Check your connection.")); setPlaying(null); }); setPlaying({ id: `q${n}`, title: `📖 ${name}` }); };
  const stop = () => { stopSound(); setPlaying(null); };

  const tile = (active: boolean) => `flex min-w-0 items-center gap-2 rounded-xl border px-3 py-2.5 text-start text-sm transition-colors ${active ? "border-primary bg-accent text-foreground" : "border-transparent bg-muted hover:bg-muted/70"}`;
  const grid = (list: SoundDef[]) => (
    <div className="grid grid-cols-2 gap-2">
      {list.map((s) => (
        <button key={s.id} onClick={() => (playing?.id === s.id ? stop() : synth(s))} className={tile(playing?.id === s.id)}>
          <span className="shrink-0 text-lg">{s.emoji}</span><span className="truncate">{ar ? s.ar : s.label}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="mt-6 flex w-full max-w-sm items-center gap-2 px-2">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-full bg-muted px-4 py-2.5 text-sm">
            <Music2 className="size-4 shrink-0" /><span className="truncate text-start">{playing ? playing.title : t("Sounds & Quran")}</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="mx-auto max-h-[85vh] max-w-lg overflow-y-auto rounded-t-3xl">
          <SheetHeader><SheetTitle>{t("Focus sounds")}</SheetTitle></SheetHeader>
          <div className="mt-2 flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2">
            <Volume2 className="size-4 shrink-0 text-muted-foreground" />
            <Slider aria-label={t("Volume")} value={[vol]} min={0} max={100} step={1} onValueChange={(v) => setVol(v[0] ?? 0)} />
            {playing && <Button variant="ghost" size="sm" onClick={stop} className="shrink-0 rounded-full"><Pause className="size-4" />{t("Stop")}</Button>}
          </div>
          {err && <p className="mt-2 text-xs text-flame">{err}</p>}
          <Tabs defaultValue="quran" className="mt-3">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="quran">📖 {t("Quran")}</TabsTrigger>
              <TabsTrigger value="music">🎵 {t("Music")}</TabsTrigger>
              <TabsTrigger value="ambience">🌧️ {t("Ambience")}</TabsTrigger>
            </TabsList>
            <TabsContent value="quran" className="mt-3 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {RECITERS.map((r) => (
                  <button key={r.id} onClick={() => setReciter(r.id)} className={`rounded-full px-3 py-1 text-xs ${reciter === r.id ? "bg-gradient-brand text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{ar ? r.ar : r.label}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2" dir="rtl">
                {SURAHS.map(([n, name]) => (
                  <button key={n} onClick={() => (playing?.id === `q${n}` ? stop() : quran(n, `سورة ${name}`))} className={`${tile(playing?.id === `q${n}`)} ar`}>
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">{+n}</span><span className="truncate">سورة {name}</span>
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{t("Recitations need an internet connection.")}</p>
            </TabsContent>
            <TabsContent value="music" className="mt-3">{grid(MUSIC)}</TabsContent>
            <TabsContent value="ambience" className="mt-3">{grid(AMBIENCE)}</TabsContent>
          </Tabs>
        </SheetContent>
      </Sheet>
      {playing && <Button variant="ghost" onClick={stop} title={t("Stop")} className="shrink-0 rounded-full bg-muted p-3"><Pause className="size-4" /></Button>}
    </div>
  );
}
