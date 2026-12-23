/**
 * Ortak CodeEditor sözleşmesinin iki editörde de aynı davrandığını gerçek tarayıcıda sınar.
 * Her çalıştırma yalnız bir editör yükler: contract.html?suite=monaco | codemirror | samples
 */
import { loadEditorModule } from "../../src/editor/loadEditor";
import {
  type CodeEditor,
  DEFAULT_VIEW_OPTIONS,
  type EditorKind,
  type LanguageId,
  THEME_LABELS,
  type ThemeId,
} from "../../src/editor/types";
import type { YanitKaydi } from "../../src/lessons/Exercises";
import { loadProject } from "../../src/projects/catalog";
import { createRunner } from "../../src/projects/runner";
import { SAMPLES } from "../../src/prototype/samples";
import { matchesStepSource } from "../../src/prototype/step8086";

interface Check {
  name: string;
  ok: boolean;
  detail?: string;
}

const checks: Check[] = [];
const check = (name: string, ok: boolean, detail?: unknown) =>
  checks.push({ name, ok, ...(ok ? {} : { detail: JSON.stringify(detail) }) });

const frames = (n = 2) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(n);
  });

/**
 * Gerçek klavye girişi: sayfa metni ister, çalıştırıcı CDP Input.insertText ile odaktaki
 * öğeye gönderir. Monaco 0.58 girişi EditContext ile aldığından execCommand yeterli değildir.
 */
async function typeText(text: string) {
  const out = document.getElementById("result") as HTMLElement;
  const flag = window as unknown as { __pbInputDone?: boolean };
  flag.__pbInputDone = false;
  out.dataset.input = text;
  while (!flag.__pbInputDone) await new Promise((r) => setTimeout(r, 20));
  delete out.dataset.input;
  await frames();
}

/** Monaco boşlukları bölünmez boşlukla çizer; metin karşılaştırmasında eşitlenir. */
const visibleText = (el: HTMLElement) =>
  (el.textContent ?? "").replace(/\u00a0/g, " ");

const STEP_CLASS: Record<EditorKind, string> = {
  monaco: ".pb-step-line",
  codemirror: ".cm-pb-step",
};
const ERROR_CLASS: Record<EditorKind, string> = {
  monaco: ".squiggly-error",
  codemirror: ".cm-lintRange-error",
};

async function editorSuite(kind: EditorKind) {
  const host = document.getElementById("host") as HTMLElement;
  const module = await loadEditorModule(kind);
  let changes = 0;
  let lastCursor = { line: 0, column: 0 };
  const initial = "satır bir\nçğıöşü İĞÜŞÖÇ\n    girintili satır {\n    }\nson";
  const editor: CodeEditor = await module.createEditor(
    host,
    {
      value: initial,
      language: "cpp",
      theme: "praxbyte-dark",
      view: { ...DEFAULT_VIEW_OPTIONS },
      readOnly: false,
      ariaLabel: "Test editörü",
    },
    {
      onChange: () => {
        changes++;
      },
      onCursorChange: (p) => {
        lastCursor = p;
      },
    },
  );
  await frames();

  check("tür bilgisi", editor.kind === kind, editor.kind);
  check(
    "ilk içerik ve Türkçe karakterler",
    editor.getValue() === initial,
    editor.getValue(),
  );

  for (const language of [
    "javascript",
    "python",
    "sql",
    "asm8086",
    "cpp",
  ] as LanguageId[]) {
    await editor.setLanguage(language);
    check(
      `dil değişimi ${language}`,
      editor.getLanguage() === language && editor.getValue() === initial,
      editor.getLanguage(),
    );
  }

  editor.setCursor({ line: 3, column: 5 });
  await frames();
  const cursor = editor.getCursor();
  check("imleç konumu", cursor.line === 3 && cursor.column === 5, cursor);
  check("imleç olayı", lastCursor.line === 3, lastCursor);
  check(
    "seçim yokken seçili metin boş",
    editor.getSelectedText() === "",
    editor.getSelectedText(),
  );

  editor.highlightLine(2);
  await frames();
  check("satır vurgusu", host.querySelectorAll(STEP_CLASS[kind]).length === 1);
  editor.highlightLine(null);
  await frames();
  check("vurgu kaldırma", host.querySelectorAll(STEP_CLASS[kind]).length === 0);

  editor.setLineNotes([{ line: 1, text: "← test notu" }]);
  await frames();
  check("satır notu", visibleText(host).includes("← test notu"));
  editor.setLineNotes([]);
  await frames();
  check("satır notu kaldırma", !visibleText(host).includes("← test notu"));

  editor.setDiagnostics([
    { line: 2, severity: "error", message: "Örnek hata" },
  ]);
  await frames(4);
  check("hata işareti", host.querySelectorAll(ERROR_CLASS[kind]).length > 0);
  editor.setDiagnostics([]);
  await frames(4);
  check(
    "hata işareti kaldırma",
    host.querySelectorAll(ERROR_CLASS[kind]).length === 0,
  );

  editor.focus();
  await frames();
  check("odak", editor.hasFocus());

  editor.setCursor({ line: 5, column: 4 });
  const before = editor.getValue();
  changes = 0;
  await typeText(" eklendi ğş");
  const edited = editor.getValue();
  check("klavye girişi", edited === `${before} eklendi ğş`, edited);
  check("değişiklik olayı", changes > 0, changes);
  // Editörler yazılan metni farklı gruplar: adım sayısı bilgi olarak raporlanır.
  let undoSteps = 0;
  while (editor.getValue() !== before && undoSteps < 10) {
    editor.undo();
    undoSteps++;
    await frames();
  }
  check("geri alma", editor.getValue() === before, editor.getValue());
  for (let i = 0; i < undoSteps; i++) editor.redo();
  await frames();
  check("yineleme", editor.getValue() === edited, editor.getValue());

  editor.setValue(initial);
  editor.undo();
  check(
    "setValue geçmişi sıfırlar",
    editor.getValue() === initial,
    editor.getValue(),
  );

  editor.setReadOnly(true);
  check("salt okunur açık", editor.isReadOnly());
  editor.focus();
  editor.setCursor({ line: 1, column: 1 });
  await typeText("x");
  check(
    "salt okunurda giriş engellenir",
    editor.getValue() === initial,
    editor.getValue(),
  );
  editor.setReadOnly(false);
  check("salt okunur kapalı", !editor.isReadOnly());

  const lineHeightBefore =
    host.querySelector(".view-line, .cm-line")?.getBoundingClientRect()
      .height ?? 0;
  editor.configure({ ...DEFAULT_VIEW_OPTIONS, fontSize: 20 });
  await frames(3);
  const lineHeightAfter =
    host.querySelector(".view-line, .cm-line")?.getBoundingClientRect()
      .height ?? 0;
  check("yazı boyutu", lineHeightAfter > lineHeightBefore, [
    lineHeightBefore,
    lineHeightAfter,
  ]);
  check("ayar değişimi belgeyi korur", editor.getValue() === initial);
  editor.configure({ ...DEFAULT_VIEW_OPTIONS, lineHeight: 2 });
  await frames(3);
  const tall =
    host.querySelector(".view-line, .cm-line")?.getBoundingClientRect()
      .height ?? 0;
  check("satır yüksekliği", Math.abs(tall - 28) <= 1, tall);

  // Satır numaraları ve parantez renkleri ayarla açılıp kapanır.
  const numbers = () =>
    host.querySelectorAll(".line-numbers, .cm-lineNumbers .cm-gutterElement")
      .length;
  editor.configure({ ...DEFAULT_VIEW_OPTIONS, lineNumbers: false });
  await frames(3);
  check("satır numaraları kapanır", numbers() === 0, numbers());
  editor.configure({ ...DEFAULT_VIEW_OPTIONS });
  await frames(3);
  check("satır numaraları açılır", numbers() > 0, numbers());
  const brackets = () =>
    host.querySelectorAll(
      "[class*='bracket-highlighting-'], .cm-pb-bracket-1, .cm-pb-bracket-2",
    ).length;
  check("renkli parantez", brackets() > 0, brackets());
  editor.configure({ ...DEFAULT_VIEW_OPTIONS, bracketColors: false });
  await frames(3);
  check("renkli parantez kapanır", brackets() === 0, brackets());
  editor.configure({ ...DEFAULT_VIEW_OPTIONS });

  for (const theme of Object.keys(THEME_LABELS) as ThemeId[]) {
    editor.setTheme(theme);
    await frames();
  }
  check("beş tema uygulanır", editor.getValue() === initial);
  editor.setTheme("praxbyte-dark");

  // Editör değişiminde taşınan konum: imleç, seçim ve kaydırma.
  editor.setViewState({
    anchor: { line: 2, column: 1 },
    head: { line: 2, column: 7 },
    scrollTop: 0,
  });
  await frames();
  const vs = editor.getViewState();
  check(
    "seçim konumu taşınır",
    vs.anchor.line === 2 &&
      vs.anchor.column === 1 &&
      vs.head.column === 7 &&
      editor.getSelectedText() === "çğıöşü",
    [vs, editor.getSelectedText()],
  );
  check("satır metni", editor.getLineText(2) === "çğıöşü İĞÜŞÖÇ");

  editor.setValue(
    Array.from({ length: 600 }, (_, i) => `// satır ${i + 1}`).join("\n"),
  );
  await frames();
  editor.setScrollTop(2000);
  await frames(3);
  check(
    "kaydırma",
    Math.abs(editor.getScrollTop() - 2000) < 2,
    editor.getScrollTop(),
  );
  editor.revealLine(10);
  await frames(3);
  check("satırı göster", editor.getScrollTop() < 2000, editor.getScrollTop());
  editor.setViewState({
    anchor: { line: 300, column: 1 },
    head: { line: 300, column: 1 },
    scrollTop: 1500,
  });
  await frames(4);
  check(
    "kaydırma konumu taşınır",
    Math.abs(editor.getScrollTop() - 1500) < 2,
    editor.getScrollTop(),
  );

  editor.dispose();
  await frames();
  check(
    "kapatınca DOM bırakılır",
    host.childElementCount === 0,
    host.innerHTML.slice(0, 120),
  );

  // 0.6C.14H laboratuvar oluğu: kesme noktası, sıradaki komut ve oluk tıklaması.
  {
    let clicked = 0;
    const dbg = await module.createEditor(
      host,
      {
        value: "org 100h\nmov ax, 1\nmov bx, 2\nhlt",
        language: "asm8086",
        theme: "praxbyte-dark",
        view: { ...DEFAULT_VIEW_OPTIONS },
        readOnly: false,
        ariaLabel: "Laboratuvar editörü",
        debugGutter: true,
      },
      { onGutterClick: (line) => (clicked = line) },
    );
    dbg.setDebugMarkers({ breakpoints: [3], current: 2, previous: null });
    await frames();
    const sel =
      kind === "monaco"
        ? { bp: ".pb-dbg-bp", cur: ".pb-dbg-current", gutter: ".pb-dbg-bp" }
        : {
            bp: ".cm-pb-dbg-bp",
            cur: ".cm-pb-dbg-current",
            gutter: ".cm-pb-dbg-bp",
          };
    check(
      "laboratuvar: kesme noktası ve sıradaki komut işareti",
      !!host.querySelector(sel.bp) && !!host.querySelector(sel.cur),
      host.innerHTML.length,
    );
    const g = host.querySelector(sel.gutter) as HTMLElement | null;
    if (g) {
      const r = g.getBoundingClientRect();
      const opts = {
        bubbles: true,
        clientX: r.left + r.width / 2,
        clientY: r.top + r.height / 2,
        button: 0,
      };
      g.dispatchEvent(new PointerEvent("pointerdown", opts));
      g.dispatchEvent(new MouseEvent("mousedown", opts));
      g.dispatchEvent(new PointerEvent("pointerup", opts));
      g.dispatchEvent(new MouseEvent("mouseup", opts));
    }
    await frames();
    check(
      "laboratuvar: oluk tıklaması satırı bildirir",
      clicked === 3,
      clicked,
    );
    dbg.setDebugMarkers({ breakpoints: [], current: null, previous: null });
    await frames();
    check(
      "laboratuvar: işaretler kaldırılır",
      !host.querySelector(sel.bp) && !host.querySelector(sel.cur),
      "",
    );
    dbg.dispose();
    await frames();
  }

  // 30 açma/kapama sonrasında artık DOM kalmamalı.
  for (let i = 0; i < 30; i++) {
    const e = await module.createEditor(
      host,
      {
        value: "a",
        language: "cpp",
        theme: "praxbyte-dark",
        view: { ...DEFAULT_VIEW_OPTIONS },
        readOnly: false,
        ariaLabel: "t",
      },
      {},
    );
    e.dispose();
  }
  await frames();
  check(
    "30 açma/kapama sonrası temiz",
    host.childElementCount === 0,
    host.childElementCount,
  );

  return {
    workers: {
      created: module.createdWorkerCount(),
      active: module.activeWorkerCount(),
    },
    undoSteps,
  };
}

async function recoverySuite() {
  const { createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { flushSync } = await import("react-dom");
  const { DraftDialog } = await import("../../src/prototype/DraftDialog");
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  let copied = "";
  let actions = 0;
  const text = "\tDeneme İğne\r\n";
  // Yalnız bu yalıtılmış test sayfasında. Sistem panosuna dokunulmaz.
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: {
      writeText: async (value: string) => {
        copied = value;
      },
    },
  });
  const count = () => {
    actions++;
  };
  try {
    flushSync(() =>
      root.render(
        createElement(DraftDialog, {
          file: "ornek.py",
          lostFiles: ["ornek.py", "ornek.cpp"],
          code: () => text,
          restore: false,
          profile: true,
          onCancel: count,
          onRetry: count,
          onDiscard: count,
        }),
      ),
    );
    const press = (name: string) => {
      const button = Array.from(host.querySelectorAll("button")).find(
        (b) => b.textContent === name,
      );
      if (!button) throw Error("Düğme yok");
      flushSync(() => button.click());
    };
    check(
      "Hata odağı Vazgeç",
      document.activeElement?.textContent === "Vazgeç",
    );
    press("Kodu panoya kopyala");
    await new Promise((r) => setTimeout(r, 100));
    check("Kopya metin ile birebir aynı", copied === text);
    check(
      "Kopyalama asıl kaydı tamamlamaz",
      actions === 0 && !!host.textContent?.includes("Asıl kayıt hâlâ bekliyor"),
    );
    press("Kaydetmeden çık");
    check(
      "İkinci onay tüm kayıp adlarını gösterir",
      !!host.textContent?.includes("ornek.py, ornek.cpp") && actions === 0,
    );
    check(
      "İkinci onay odağı Vazgeç",
      document.activeElement?.textContent === "Vazgeç",
    );
  } finally {
    root.unmount();
    host.remove();
    Reflect.deleteProperty(navigator, "clipboard");
  }
  return {};
}

function samplesSuite() {
  for (const s of SAMPLES) {
    const lines = s.source.split("\n").length;
    const refs = [
      ...Object.keys(s.lineNotes).map(Number),
      ...s.diagnostics.map((d) => d.line),
    ];
    check(
      `${s.fileName} satır başvuruları`,
      refs.every((l) => l >= 1 && l <= lines),
      refs,
    );
    check(`${s.fileName} CRLF yok`, !s.source.includes("\r"));
    for (const d of s.diagnostics) {
      check(
        `${s.fileName} örnek mesaj etiketi`,
        d.message.startsWith("Örnek "),
        d.message,
      );
    }
  }
  const step = SAMPLES.find((s) => s.stepDemo);
  check(
    "adım örneği eşleşir",
    step !== undefined && matchesStepSource(step.source),
  );
  const perf = SAMPLES.find((s) => s.id === "performans-cpp");
  const perfLines = perf?.source.split("\n").length ?? 0;
  check(
    "performans dosyası yaklaşık 500 satır",
    perfLines >= 480 && perfLines <= 560,
    perfLines,
  );
  return {};
}

/** Proje değerlendiricisi gerçek Web Worker içinde: sonuç, iptal, eski yanıt, temizlik. */
async function projectSuite() {
  const project = await loadProject("asm8086.proje.otopark");
  const solution = project.help.solution.join("\n");
  const runner = createRunner();
  const t0 = performance.now();
  const ok = await runner.run(project.id, solution, "full");
  check("işçi: örnek çözüm geçer", ok.status === "passed", ok.message);
  check(
    "işçi: gizli sınamalar çalıştı",
    ok.cases.some((c) => c.hidden),
  );
  // Sonsuz döngü adım sınırında durur; arayüz iş parçacığı bu sırada serbesttir.
  // Ana iş parçacığı serbest kalmalı: zamanlayıcı adımları arasındaki en büyük boşluk ölçülür.
  const stamps = [performance.now()];
  const timer = setInterval(() => stamps.push(performance.now()), 10);
  const loop = await runner.run(project.id, "dur: JMP dur", "full");
  clearInterval(timer);
  stamps.push(performance.now());
  const maxGap = Math.max(
    ...stamps.slice(1).map((t, i) => t - (stamps[i] ?? t)),
  );
  check(
    "işçi: sonsuz döngü sınırda durur",
    loop.status === "failed" && loop.cases.every((c) => c.error !== null),
    loop.status,
  );
  check(
    "işçi: değerlendirirken arayüz donmaz",
    maxGap < 250 && stamps.length > 2,
    { maxGap, n: stamps.length },
  );
  // Yeni istek eskisini iptal eder; eski sonuç yeni sonucun üzerine yazılmaz.
  const first = runner.run(project.id, "dur: JMP dur", "full");
  const second = runner.run(project.id, solution, "examples");
  const [a, b] = await Promise.all([first, second]);
  check("işçi: eski istek iptal edilir", a.status === "cancelled", a.status);
  check(
    "işçi: yeni istek sonucu doğru",
    b.status === "passed" && b.mode === "examples" && b.runId > a.runId,
    b,
  );
  const third = runner.run(project.id, "dur: JMP dur", "full");
  runner.cancel();
  check("işçi: durdur", (await third).status === "cancelled");
  check("işçi: durdurunca işçi kapanır", runner.workers() === 0);
  runner.dispose();
  check("işçi: kapatınca işçi kalmaz", runner.workers() === 0);
  return { projectMs: Math.round(performance.now() - t0) };
}

/** C++ alıştırma kartı (0.7.1): çıktı ve boşluk doldurma alıştırmaları gerçek DOM'da. */
async function cppSuite() {
  // C++ laboratuvarı servisi (0.7.3A): tarayıcıda Tauri yoktur; her istek açıkça reddedilir.
  {
    const { CppServisi } = await import("../../src/cpplab/api");
    const s = new CppServisi();
    const tur = (p: Promise<unknown>) =>
      p.then(
        () => "basarili",
        (e: { tur?: string }) => e?.tur ?? "bilinmeyen",
      );
    const sonuc = {
      durum: await tur(s.durum()),
      ac: await tur(s.ac({ profileId: "p", epoch: 1 })),
      derle: await tur(s.derle("int main() {}\n")),
      calistir: await tur(s.calistir()),
      oturum: s.oturum,
    };
    check(
      "C++ servisi Tauri dışında başarılıymış gibi davranmaz",
      sonuc.durum === "kullanilamaz" &&
        sonuc.ac === "kullanilamaz" &&
        sonuc.derle === "eskiOturum" &&
        sonuc.calistir === "eskiOturum" &&
        sonuc.oturum === null,
      sonuc,
    );
  }
  // C++ laboratuvarı ekranı (0.7.3B): Tauri ve profil yokken sahte çıktı, örnek ya da etkin
  // düğme göstermez; nedeni açıkça yazar.
  {
    const { createElement } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { default: CppEkrani } = await import("../../src/cpplab/CppEkrani");
    const host = document.body.appendChild(document.createElement("div"));
    const root = createRoot(host);
    root.render(createElement(CppEkrani, { editor: "codemirror" }));
    const t0 = performance.now();
    while (!host.querySelector(".cpp-serit") && performance.now() - t0 < 5000)
      await new Promise((r) => setTimeout(r, 50));
    const durum = {
      uyari: host.querySelector(".cpp-serit")?.textContent ?? "",
      dugmeler: ["derle", "calistir", "durdur"].map((islem) =>
        host
          .querySelector(`[data-islem="${islem}"]`)
          ?.getAttribute("aria-disabled"),
      ),
      cikti: host.querySelector(".cpp-stdout, .cpp-stderr") !== null,
      ornek: host.querySelectorAll(".cpp-ornek").length,
      sekmeler: host.querySelectorAll("[role=tab]").length,
    };
    check(
      "C++ laboratuvarı Tauri dışında çalışıyormuş gibi görünmez",
      durum.uyari.includes("Derleme ve çalıştırma şu an yapılamaz") &&
        durum.dugmeler.every((d) => d === "true") &&
        !durum.cikti &&
        durum.ornek === 0 &&
        durum.sekmeler === 3,
      durum,
    );
    root.unmount();
    host.remove();
  }
  const { createElement } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { flushSync } = await import("react-dom");
  const { ExerciseCard } = await import("../../src/lessons/Exercises");
  const { CATALOG } = await import("../../src/lessons/catalog");
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const load = async (id: string) => {
    const meta = CATALOG.find((m) => m.id === id);
    if (!meta) throw Error(`Ders yok: ${id}`);
    return meta.load();
  };
  const press = (name: string) => {
    const b = Array.from(host.querySelectorAll("button")).find(
      (x) => x.textContent === name,
    );
    if (!b) throw Error(`Düğme yok: ${name}`);
    flushSync(() => b.click());
  };
  // React denetimli alanına gerçek kullanıcı girişi gibi değer verir.
  const setValue = (el: HTMLInputElement | HTMLTextAreaElement, v: string) => {
    const proto = Object.getPrototypeOf(el);
    Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, v);
    flushSync(() => el.dispatchEvent(new Event("input", { bubbles: true })));
  };
  const status = () =>
    host.querySelector<HTMLElement>("[role=status]")?.className ?? "";
  const denemeler: YanitKaydi[] = [];
  const mount = (gen: unknown) =>
    flushSync(() =>
      root.render(
        createElement(ExerciseCard, {
          // biome-ignore lint/suspicious/noExplicitAny: test sayfası
          gen: gen as any,
          initialSeed: 0,
          fromReview: false,
          onAttempt: (y: YanitKaydi) => denemeler.push(y),
          key: Math.random(),
        }),
      ),
    );
  try {
    // Çıktı alıştırması: saniye → dakika (Orta, tohum 0: 135 sn).
    const arit = await load("cpp.c03-aritmetik");
    const orta = arit.exercises[1];
    mount(orta);
    const ta = host.querySelector("textarea");
    check("çıktı: metin alanı var", !!ta);
    if (ta) {
      setValue(ta, "2 dk 25 sn");
      press("Kontrol et");
      check("çıktı: yanlış cevap açıklanır", status().includes("pb-ex-wrong"));
      check(
        "çıktı: yanlış cevap nedeniyle kaydedilir",
        denemeler.at(-1)?.seed === 0 &&
          denemeler.at(-1)?.ok === false &&
          !!denemeler.at(-1)?.reason,
      );
      press("Kontrol et");
      check("çıktı: aynı yanıt ikinci kez sayılmaz", denemeler.length === 1);
      setValue(ta, "2 dk 15 sn\n");
      press("Kontrol et");
      check("çıktı: doğru cevap kabul", status().includes("pb-ex-ok"));
      check(
        "çıktı: doğru cevap yardımsız kaydedilir",
        denemeler.at(-1)?.ok === true && denemeler.at(-1)?.helped === false,
      );
    }
    press("Çözümü göster");
    check(
      "çözüm: açıklamalı çözüm görünür",
      !!host.querySelector("[aria-label='Açıklamalı çözüm']"),
    );
    // Boşluk doldurma: öncelik dersi, ortalama parantezi (Zor, tohum 0).
    const onc = await load("cpp.c03-oncelik");
    mount(onc.exercises[2]);
    const blank = host.querySelector<HTMLInputElement>("input.pb-code-blank");
    check("boşluk: kod içinde giriş alanı", !!blank);
    if (blank) {
      setValue(blank, "a + b / 2");
      press("Kontrol et");
      const msg = host.querySelector("[role=status]")?.textContent ?? "";
      check(
        "boşluk: öncelik tuzağı açıklanır",
        /Bölme toplamadan önce/.test(msg),
        msg,
      );
      setValue(blank, "(a+b)/2");
      press("Kontrol et");
      check(
        "boşluk: farklı boşluklu doğru yazım kabul",
        status().includes("pb-ex-ok"),
      );
    }
    // Yeni örneğin tohumu rastgeledir; hangi kurgu ailesine düşeceği belli değildir. Bu yüzden
    // belirli bir alıştırma türü değil, kartın yeni soruyla ve sıfırlanmış sonuçla çizildiği denetlenir.
    press("Soruyu değiştir");
    check(
      "yeni örnek: kart yeniden çizilir",
      !status().includes("pb-ex-ok") &&
        Array.from(host.querySelectorAll("button")).some(
          (x) => x.textContent === "Soruyu değiştir",
        ),
      status(),
    );
  } finally {
    root.unmount();
    host.remove();
  }
  return {};
}

const suite = new URLSearchParams(location.search).get("suite") ?? "samples";
const output = document.getElementById("result") as HTMLElement;
(async () => {
  let extra: Record<string, unknown> = {};
  try {
    extra =
      suite === "monaco" || suite === "codemirror"
        ? await editorSuite(suite)
        : suite === "recovery"
          ? await recoverySuite()
          : suite === "projects"
            ? await projectSuite()
            : suite === "cpp"
              ? await cppSuite()
              : samplesSuite();
  } catch (error) {
    check("beklenmeyen hata", false, String(error));
  }
  output.textContent = JSON.stringify({ suite, checks, ...extra });
  output.dataset.done = "1";
})();
