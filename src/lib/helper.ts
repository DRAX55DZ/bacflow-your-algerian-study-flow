/** Hand-written helper lines (no AI): page tips, motivation and shortcuts, in English and Arabic. */
export type Line = { en: string; ar: string };

export const HELPER_NAME: Line = { en: "Nova", ar: "نوفا" };

export const TIPS: Record<string, Line[]> = {
  "/": [
    { en: "Tick one syllabus item or finish all today's targets to keep your streak alive.", ar: "أنجز عنصرًا من المنهاج أو أتمم كل أهداف اليوم للحفاظ على سلسلتك." },
    { en: "Your consistency map gets brighter the more you focus. 25 minutes = one level up!", ar: "خريطتك تزداد إشراقًا كلما ركزت أكثر. 25 دقيقة = مستوى إضافي!" },
    { en: "Missed a day? You get 2 streak savers every week, they kick in by themselves.", ar: "فاتك يوم؟ لديك منقذان للسلسلة كل أسبوع، يعملان تلقائيًا." },
    { en: "Keep daily targets small and specific: \"3 exercises on limits\" beats \"study maths\".", ar: "اجعل أهدافك صغيرة ودقيقة: \"3 تمارين في النهايات\" أفضل من \"راجع الرياضيات\"." },
  ],
  "/subjects": [
    { en: "High-coefficient subjects move your overall % the most. Start there.", ar: "المواد ذات المعامل الكبير ترفع نسبتك أكثر. ابدأ بها." },
    { en: "Do the official exercises before ticking a unit test, it's the real check.", ar: "حل التمارين الرسمية قبل أن تؤشر على اختبار الوحدة، فهو الاختبار الحقيقي." },
    { en: "Past Bac papers are gold: solve one under exam timing every week.", ar: "مواضيع البكالوريا السابقة كنز: حل موضوعًا في توقيت الامتحان كل أسبوع." },
  ],
  "/guide": [
    { en: "Feeling lost? Follow the 7-day restart plan, one small step a day.", ar: "تشعر بالضياع؟ اتبع خطة البداية في 7 أيام، خطوة صغيرة كل يوم." },
    { en: "Active recall: close the book and write what you remember. It feels hard, that's why it works.", ar: "الاسترجاع النشط: أغلق الكتاب واكتب ما تتذكره. صعوبته هي سر فعاليته." },
  ],
  "/friends": [
    { en: "Share your invite code with classmates, studying together keeps you honest.", ar: "شارك رمز الدعوة مع زملائك، المراجعة معًا تبقيك ملتزمًا." },
    { en: "Send a nudge to a friend who's slipping. One tap can save their streak!", ar: "أرسل تنبيهًا لصديق متأخر. لمسة واحدة قد تنقذ سلسلته!" },
  ],
  "/chat": [
    { en: "Stuck on an exercise? Share it in the Global Study Chat and ask for a hint.", ar: "عالق في تمرين؟ شاركه في الدردشة العامة واطلب تلميحًا." },
  ],
  "/focus": [
    { en: "Phone face down, one task, start the timer. The first 5 minutes are the hardest.", ar: "الهاتف مقلوب، مهمة واحدة، ابدأ المؤقت. أول 5 دقائق هي الأصعب." },
    { en: "Try a Quran recitation or rain sounds from the sounds menu to block out noise.", ar: "جرّب تلاوة أو صوت المطر من قائمة الأصوات لعزل الضجيج." },
    { en: "During breaks, stand up and drink water. Don't open social media!", ar: "في الاستراحة، قف واشرب الماء. لا تفتح مواقع التواصل!" },
  ],
  "/settings": [
    { en: "Pick a theme you love, a nice place makes studying easier.", ar: "اختر مظهرًا تحبه، المكان الجميل يسهّل المراجعة." },
  ],
};

export const MOTIVATION: Line[] = [
  { en: "Small steps every day beat one big push the night before.", ar: "خطوات صغيرة كل يوم أفضل من جهد كبير ليلة الامتحان." },
  { en: "You don't need to feel ready. You just need to start.", ar: "لا تحتاج أن تشعر بالاستعداد. تحتاج فقط أن تبدأ." },
  { en: "Every exercise you solve now is one less surprise in June.", ar: "كل تمرين تحله الآن مفاجأة أقل في جوان." },
  { en: "Discipline is choosing what you want most over what you want now.", ar: "الانضباط هو اختيار ما تريده أكثر بدل ما تريده الآن." },
  { en: "وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ — effort is never wasted.", ar: "وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ — الجهد لا يضيع أبدًا." },
  { en: "Mistakes are data. Log them, fix them, never repeat them.", ar: "الأخطاء معلومات. دوّنها، صححها، ولا تكررها." },
  { en: "Future you, holding that Bac result, is cheering for you right now.", ar: "أنت في المستقبل، وأنت تحمل نتيجة البكالوريا، تشجعك الآن." },
];

export type ShortcutAction = "/" | "/subjects" | "/guide" | "/friends" | "/chat" | "/focus" | "/settings" | "notes" | "timer" | "helper";
export const SHORTCUTS: { key: string; action: ShortcutAction; label: Line }[] = [
  { key: "D", action: "/", label: { en: "Dashboard", ar: "الرئيسية" } },
  { key: "S", action: "/subjects", label: { en: "Syllabus", ar: "المنهاج" } },
  { key: "G", action: "/guide", label: { en: "Study Guide", ar: "دليل المراجعة" } },
  { key: "F", action: "/focus", label: { en: "Focus timer", ar: "مؤقت التركيز" } },
  { key: "P", action: "timer", label: { en: "Start / pause timer", ar: "تشغيل / إيقاف المؤقت" } },
  { key: "L", action: "/friends", label: { en: "Leaderboard", ar: "لوحة الصدارة" } },
  { key: "C", action: "/chat", label: { en: "Chat", ar: "الدردشة" } },
  { key: "N", action: "notes", label: { en: "Formula & mistake log", ar: "سجل القوانين والأخطاء" } },
  { key: "H", action: "helper", label: { en: "Open / close Nova", ar: "فتح / إغلاق نوفا" } },
];

/** Greeting that reacts to the student's streak. */
export function greeting(name: string, streak: number, studiedToday: boolean): Line {
  const n = name || "";
  if (studiedToday) return { en: `Nice work today${n ? `, ${n}` : ""}! Your ${streak}-day streak is safe 🔥`, ar: `عمل رائع اليوم${n ? ` يا ${n}` : ""}! سلسلتك (${streak} يوم) محفوظة 🔥` };
  if (streak > 0) return { en: `Hey${n ? ` ${n}` : ""}! Don't break your ${streak}-day streak, one small task is enough ✨`, ar: `مرحبا${n ? ` ${n}` : ""}! لا تقطع سلسلتك (${streak} يوم)، مهمة صغيرة تكفي ✨` };
  return { en: `Hi${n ? ` ${n}` : ""}! I'm Nova. Let's start a new streak today 💜`, ar: `مرحبا${n ? ` ${n}` : ""}! أنا نوفا. لنبدأ سلسلة جديدة اليوم 💜` };
}

export const BAC_DAY = new Date("2027-06-13T08:00:00+01:00");
export const daysToBac = (now = new Date()) => Math.max(0, Math.ceil((BAC_DAY.getTime() - now.getTime()) / 86400000));

export const CHALLENGES: Line[] = [
  { en: "Solve 1 full past Bac exercise without notes", ar: "حل تمرين بكالوريا كامل بدون مراجع" },
  { en: "Write 10 formulas from memory", ar: "اكتب 10 قوانين من الذاكرة" },
  { en: "Explain one lesson out loud in 5 minutes", ar: "اشرح درسًا بصوت عالٍ في 5 دقائق" },
  { en: "Redo 2 exercises you got wrong before", ar: "أعد حل تمرينين أخطأت فيهما سابقًا" },
  { en: "Two 25-minute focus sessions, phone in another room", ar: "جلستا تركيز 25 دقيقة والهاتف في غرفة أخرى" },
  { en: "Summarize one unit on a single page", ar: "لخّص وحدة كاملة في صفحة واحدة" },
  { en: "Learn 5 new definitions and test yourself", ar: "احفظ 5 تعاريف جديدة واختبر نفسك" },
];
/** Same challenge all day, a new one each day. */
export const todaysChallenge = (now = new Date()) => {
  const d = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 86400000);
  return CHALLENGES[d % CHALLENGES.length]!;
};
