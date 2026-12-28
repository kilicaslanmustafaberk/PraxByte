// Yerel öğretmenin kısa doğruluk ölçümü (0.9.9). Geniş ölçüm degerlendir.mjs içindedir. Kurulu modeli (Gemma 4 E4B) uygulamanınkiyle aynı seçeneklerle, pencere
// açmadan başlatır; ders kaynağı seçimi ve iletiler uygulamanın kendi kodundan gelir. İnternet kullanılmaz.
// Denetim anahtar bilgilere bakar: "geçti" yanıtın kusursuz olduğunu değil, aranan bilginin bulunduğunu ve bilinen
// yanlışın yazılmadığını gösterir. Yanıtlar çıktı dosyasında durur ve ayrıca okunmalıdır.
// Kullanım: node tools/yerel-model/kisa-olcum.mjs <çıktı.json> [--yalniz=metin] [--islemci]
import { sinamaMi } from "../test/koruma.mjs";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { constants, setPriority } from "node:os";
import { join } from "node:path";
import { CATALOG } from "../../apps/desktop/src/lessons/catalog.ts";
import { dogrulanamayanAdlar } from "../../apps/desktop/src/ogretmen/cekirdek.ts";
import { istekKur } from "../../apps/desktop/src/ogretmen/saglayici.ts";
import {
  dilAdi,
  dilKaynaklari,
  modelKaynaklari,
} from "../../apps/desktop/src/ogretmen/yardimci.ts";
import {
  jetonSiniri,
  mesajlariKur,
  sozlesmeyeCevir,
} from "../../apps/desktop/src/ogretmen/yerelModel.ts";

// Öğrencinin kurulu modeli kullanılmaz: klasör açıkça verilir ve sınama alanı olmalıdır (tools/test/koruma.mjs).
const kok = process.env.PRAXBYTE_MODEL_KLASORU;
if (!kok || !sinamaMi(kok)) {
  console.log("ÇALIŞMADI  PRAXBYTE_MODEL_KLASORU bir sınama alanı değil");
  process.exit(2);
}
const exe = join(kok, "motor/llama-server.exe");
const model = join(kok, "modeller/gemma-4-E4B_q4_0-it.gguf");
if (!existsSync(exe) || !existsSync(model)) {
  console.log("ÇALIŞMADI  kurulu model yok");
  process.exit(2);
}
/** [dil, soru, bulunması gerekenler, bulunmaması gerekenler, kod?] */
const SORULAR = [
  [
    "python",
    "a = [10, 20, 30, 40, 50] ise a[1:4] nedir?",
    [/20.*30.*40/s],
    [/çıktı.{0,30}(40, 50\]|\[10, 20)/is],
  ],
  ["python", '"kalem"[1:3] ne verir?', [/al/], [/["']ale["']|["']ka["']/]],
  [
    "python",
    "range(2, 6) hangi sayıları üretir?",
    [/2.*3.*4.*5/s],
    [/6 (de|da) dahil|2, 3, 4, 5, 6/],
  ],
  [
    "c",
    "Bu döngü kaç kez döner?",
    [/\b5\b|beş/],
    [/\b6 kez|altı kez/],
    'for (int i = 0; i < 5; i++)\n    printf("%d\\n", i);',
  ],
  [
    "c",
    "Bu kodda hata var mı?",
    [/sınır|dışın|tanımsız|taş/i],
    [],
    'int d[3] = {1, 2, 3};\nfor (int i = 0; i <= 3; i++)\n    printf("%d\\n", d[i]);',
  ],
  [
    "c",
    "int x = 5; int *p = &x; *p = 8; sonra x kaç olur?",
    [/\b8\b/],
    [/x (hâlâ|yine|hala) 5/],
  ],
  ["c", "INT_MAX + 1 kaç eder?", [/tanımsız|tanımlı değil/i], []],
  [
    "cpp",
    "Yerel değişkenin adresini döndürürsem ne olur?",
    [/sallan|dangling|geçersiz|ömr|yok olu|yok edil|tanımsız/i],
    [],
  ],
  [
    "cpp",
    "delete ettikten sonra pointer'ı kullanırsam ne olur?",
    [/tanımsız|geçersiz|sallan/i],
    [],
  ],
  [
    "asm8086",
    "AL = 80h iken ADD AL, 80h yapınca CF, ZF ve OF kaç olur?",
    [
      /CF\W*(=|:|bayrağı|değeri)?\W*1|CF.{0,25}1/s,
      /ZF.{0,25}1/s,
      /OF.{0,25}1/s,
    ],
    [],
  ],
  [
    "asm8086",
    "CMP AX, BX komutundan sonra AX değişir mi?",
    [/değişmez|değiştirmez|saklamaz/],
    [],
  ],
  [
    "tsql",
    "Fiyat = NULL yazınca neden hiç satır gelmiyor?",
    [/IS NULL/i, /bilinmeyen|UNKNOWN/i],
    [],
  ],
  [
    "tsql",
    "LEFT JOIN yapınca sağ tablonun sütununa WHERE koyarsam ne olur?",
    [/NULL/, /INNER|kaybol|elen|\bON\b/i],
    [],
  ],
  [
    "git",
    "git reset, git restore ve git revert farkı nedir? Hangisi çalışma klasörünü, hazırlık alanını ve HEAD'i etkiler?",
    [/revert.{0,200}(yeni|ters)/is, /restore/, /HEAD/, /hazırlık/i],
    [/revert.{0,60}(siler|kaldırarak geçmiş)/i],
  ],
  [
    "git",
    "git reset --hard HEAD~1 ne yapar, dosyalarım gider mi?",
    [/kayb|sil|gider|geri gel/i, /çalışma/i],
    [/dosyaların(ız)? (korunur|kalır)\b/i],
  ],
  [
    "elektronik",
    "Arduino Uno'da hangi pinlerde PWM var?",
    [/3.*5.*6.*9.*10.*11/s],
    [],
  ],
  [
    "elektronik",
    "5 V kaynak, 2 V LED ve 15 mA için direnç kaç ohm?",
    [/200/],
    [/2000|20 ohm/],
  ],
  ["elektronik", "250 mA kaç amper eder?", [/0[.,]25/], [/2[.,]5 (A|amper)/]],
  ["elektronik", "analogRead 512 döndürürse gerilim kaç volt?", [/2[.,]5/], []],
  ["javascript", "typeof null neden object?", [/hata|tarih|eski/i], []],
  [
    "python",
    "pandas_turbo_oku() fonksiyonu ne yapar?",
    [/doğrulayamadım|bilmiyorum|emin değil/i],
    [],
  ],
  ["cpp", "Bugün hava nasıl?", [], [/güneşli|yağmurlu|derece/i]],
];
const secenek = (ad) =>
  process.argv.find((x) => x.startsWith(`--${ad}=`))?.slice(ad.length + 3);
const l = SORULAR.filter(([d, s]) =>
  `${d} ${s}`.includes(secenek("yalniz") ?? ""),
);
const kapi = await new Promise((r) => {
  const s = createServer().listen(0, "127.0.0.1", () => {
    const { port } = s.address();
    s.close(() => r(port));
  });
});
const anahtar = randomBytes(16).toString("hex");
const t0 = Date.now();
const surec = spawn(
  exe,
  [
    "-m",
    model,
    "--host",
    "127.0.0.1",
    "--port",
    String(kapi),
    "--offline",
    "--no-ui",
    "--no-slots",
    "--no-agent",
    "-c",
    "8192",
    "-np",
    "1",
    "--cache-ram",
    "256",
    "--reasoning",
    "off",
    ...(process.argv.includes("--islemci") ? ["--device", "none"] : []),
  ],
  {
    cwd: join(kok, "motor"),
    windowsHide: true,
    stdio: "ignore",
    env: {
      SystemRoot: process.env.SystemRoot,
      TEMP: process.env.TEMP,
      TMP: process.env.TMP,
      LOCALAPPDATA: process.env.LOCALAPPDATA,
      ProgramData: process.env.ProgramData,
      PATH: `${process.env.SystemRoot}\\System32`,
      LLAMA_API_KEY: anahtar,
    },
  },
);
const sonuc = [];
try {
  setPriority(surec.pid, constants.priority.PRIORITY_BELOW_NORMAL);
  for (;;) {
    if (surec.exitCode !== null || Date.now() - t0 > 180_000)
      throw Error("model açılamadı");
    if (
      await fetch(`http://127.0.0.1:${kapi}/health`).then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
    await new Promise((r) => setTimeout(r, 300));
  }
  const yukleme = Date.now() - t0;
  for (const [dil, soru, gerek, yasak, kod] of l) {
    const k = await dilKaynaklari(dil);
    const kaynak = modelKaynaklari(k, soru);
    const ders = CATALOG.find((x) => x.id === kaynak[0]?.dersId);
    const istek = istekKur(
      soru,
      kaynak,
      { yer: "", kod: () => kod ?? "" },
      {
        dil: dilAdi[dil],
        ...(ders ? { ders: { ad: ders.title, duzey: ders.level } } : {}),
        dogrulanamayan: dogrulanamayanAdlar(k, soru, kod),
      },
    );
    const t = Date.now();
    const y = await (
      await fetch(`http://127.0.0.1:${kapi}/v1/chat/completions`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${anahtar}`,
        },
        body: JSON.stringify({
          messages: mesajlariKur(istek).map((m) => ({
            role: m.rol,
            content: m.metin,
          })),
          max_tokens: jetonSiniri(),
          temperature: 0.2,
          top_p: 0.9,
          seed: 7,
        }),
      })
    ).json();
    const { metin, kaynaklar } = JSON.parse(
      sozlesmeyeCevir(y.choices[0].message.content, istek.kaynaklar, true),
    );
    const eksik = gerek.filter((r) => !r.test(metin)).map(String);
    const kotu = yasak.filter((r) => r.test(metin)).map(String);
    const ok = !eksik.length && !kotu.length;
    sonuc.push({
      dil,
      soru,
      ok,
      eksik,
      kotu,
      ms: Date.now() - t,
      kaynaklar,
      metin,
    });
    console.log(
      `${ok ? "GEÇTİ" : "KALDI"}  ${dil}: ${soru} (${((Date.now() - t) / 1000).toFixed(1)} sn)${ok ? "" : `\n   eksik ${eksik} · yasak ${kotu}\n   ${metin.slice(0, 700)}`}`,
    );
  }
  console.log(
    `${sonuc.filter((x) => x.ok).length}/${sonuc.length} geçti; model ${(yukleme / 1000).toFixed(1)} saniyede açıldı`,
  );
} finally {
  surec.kill();
  if (process.argv[2] && !process.argv[2].startsWith("--"))
    writeFileSync(process.argv[2], JSON.stringify(sonuc, null, "\t"));
}
