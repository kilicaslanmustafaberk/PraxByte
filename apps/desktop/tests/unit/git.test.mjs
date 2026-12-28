/** Git eğitimi (0.9.6): dersler, laboratuvar görevleri, sorular ve hata rehberi sanal depoda yürütülerek sınanır. */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  HATA_DENETIMI,
  TAHMIN_DENETIMI,
  yurut,
} from "../../../../tools/egitim/git-sorular.mjs";
import { cizgeKur } from "../../src/gitdepo/cizge.ts";
import {
  adimIsle,
  bosDepo,
  calistir,
  GIT_KOMUTLARI,
  isle,
} from "../../src/gitdepo/depo.ts";
import { etki, resetKarsilastir } from "../../src/gitdepo/etki.ts";
import { GOREVLER } from "../../src/gitdepo/gorevler.ts";
import { GIT_HATALARI, gitHatasi } from "../../src/gitdepo/hataRehberi.ts";
import { komutAcikla, YARDIM } from "../../src/gitdepo/komutlar.ts";
import { depoMu, depoOku } from "../../src/gitdepo/tasi.ts";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { HATALAR, TAHMINLER } from "../../src/sorular/git.ts";
import { duzelt } from "../../src/sorular/tip.ts";

const DERSLER = CATALOG.filter((l) => l.course.id === "git");
const kimlikler = new Set(DERSLER.map((l) => l.id));

test("sorular: yalnız ilk düzeltme amacı sağlar, hatalı komut sağlamaz", () => {
  assert.deepEqual(
    HATALAR.map((h) => h.id.slice(9)).sort(),
    Object.keys(HATA_DENETIMI).sort(),
  );
  for (const h of HATALAR) {
    const [once, tamam] = HATA_DENETIMI[h.id.slice(9)];
    const dene = (kod) => {
      try {
        return !!tamam(yurut(once, kod).depo);
      } catch {
        return false;
      }
    };
    assert.equal(dene(h.kod), false, `${h.id}: hatalı kod amacı sağlıyor`);
    h.duzeltmeler.forEach((d, i) => {
      assert.equal(dene(duzelt(h, d)), i === 0, `${h.id}: ${d}`);
    });
  }
});

test("sorular: tahminin doğru seçeneği depodan çıkar", () => {
  assert.deepEqual(
    TAHMINLER.map((t) => t.id.slice(11)).sort(),
    Object.keys(TAHMIN_DENETIMI).sort(),
  );
  for (const t of TAHMINLER) {
    const [once, f] = TAHMIN_DENETIMI[t.id.slice(11)];
    const { depo, cikti } = yurut(once, t.kod);
    const v = f(depo, cikti);
    if (typeof v === "string") assert.equal(v, t.secenekler[0], t.id);
    else assert.equal(v, true, t.id);
  }
});

test("laboratuvar görevleri başta eksik, çözüm betiğinden sonra tamamdır", () => {
  for (const g of GOREVLER) {
    assert.ok(kimlikler.has(g.ders), g.id);
    let d = isle(g.once);
    assert.ok(!g.kosullar.every(([, f]) => f(d)), `${g.id}: baştan tamam`);
    for (const k of g.cozum) d = adimIsle(d, k).depo;
    for (const [metin, f] of g.kosullar) assert.ok(f(d), `${g.id}: ${metin}`);
  }
});

test("görevlerdeki koşullar, komut sırasının hiçbir yerinde hata vermez", () => {
  for (const g of GOREVLER)
    for (const kom of [[], ...g.cozum.map((_, i) => g.cozum.slice(0, i + 1))])
      for (const bas of [bosDepo(), isle(g.once)]) {
        const d = kom.reduce((x, k) => adimIsle(x, k).depo, bas);
        for (const [, f] of g.kosullar) assert.equal(typeof f(d), "boolean");
      }
});

test("çizge: her commit bir kez, ebeveyn solda; iki dal iki sırada", () => {
  const d = isle([
    "git init",
    "echo a > a.txt",
    "git add .",
    "git commit -m A",
    "git switch -c b",
    "echo b > b.txt",
    "git add .",
    "git commit -m B",
    "git switch main",
    "echo c > c.txt",
    "git add .",
    "git commit -m C",
    "git merge --no-edit b",
  ]);
  const { noktalar, sira } = cizgeKur(d);
  assert.equal(noktalar.length, 4);
  assert.equal(sira, 2);
  const x = new Map(noktalar.map((n) => [n.kimlik, n.x]));
  for (const n of noktalar)
    for (const e of n.ebeveyn) assert.ok(x.get(e) < n.x);
  assert.equal(noktalar.find((n) => n.mesaj === "B").y, 1);
  assert.equal(noktalar.at(-1).etiketler[0].ad, "HEAD → main");
  assert.deepEqual(cizgeKur(bosDepo()), { noktalar: [], sira: 0 });
});

test("kayıt: depo JSON'dan aynen okunur, bozuk kayıt reddedilir", () => {
  const d = isle(GOREVLER.at(-1).once);
  assert.ok(depoMu(JSON.parse(JSON.stringify(d))));
  for (const k of [null, {}, 3, "x", { ...d, bas: null }, { ...d, saat: "1" }])
    assert.equal(depoMu(k), false);
});

test("komut açıklaması: yardımdaki her Git komutu ve derslerdeki her satır açıklanır", async () => {
  for (const [k] of YARDIM)
    if (k.startsWith("git ")) {
      const ad = k.split(" ")[1];
      assert.ok(GIT_KOMUTLARI.includes(ad), ad);
      assert.ok(komutAcikla(k.replace(/[[\]]/g, "").replace("|--hard", "")), k);
    }
  for (const l of DERSLER) {
    const c = await l.load();
    for (const s of [...c.intro, ...c.details])
      for (const a of s.git?.komutlar ?? [])
        if (typeof a === "string" && a.startsWith("git ")) {
          const x = komutAcikla(a);
          assert.ok(x, `${l.id}: ${a}`);
          assert.ok(kimlikler.has(x.ders), x.ders);
        }
  }
});

test("hata rehberi sanal deponun gerçek iletilerini tanır", () => {
  const kur = ["git init", "echo a > a.txt", "git add .", "git commit -m A"];
  const uzak = [
    "git remote add origin https://github.com/ornek/proje.git",
    "git push -u origin main",
  ];
  const cakis = [
    ...kur,
    "git switch -c m",
    "echo m > a.txt",
    "git commit -am M",
    "git switch main",
    "echo y > a.txt",
    "git commit -am Y",
  ];
  for (const [once, komut, id] of [
    [[], "git status", "depo-degil"],
    [["git init", "echo a > a"], "git commit -m x", "hazir-yok"],
    [kur, "git commit -m x", "degisiklik-yok"],
    [kur, "git add yok.txt", "dosya-yok"],
    [
      [...kur, "echo '.env' > .gitignore", "echo x > .env"],
      "git add .env",
      "yok-sayilan",
    ],
    [cakis, "git merge m", "cakisma"],
    [[...cakis, "git merge m"], "git switch m", "bitmeyen-birlestirme"],
    [kur, "git switch yok", "dal-yok"],
    [[...cakis], "git branch -d m", "dal-birlesmedi"],
    [[...kur, ...uzak, "git switch -c yeni"], "git push", "ust-dal-yok"],
    [kur, "git push", "uzak-yok"],
    [[...kur, ...uzak], uzak[0], "uzak-var"],
    [
      [
        ...kur,
        ...uzak,
        { arkadas: ["b.txt", "b\n", "B"] },
        "echo c > a.txt",
        "git commit -am C",
      ],
      "git push",
      "push-red",
    ],
    [
      [
        ...kur,
        ...uzak,
        { arkadas: ["b.txt", "b\n", "B"] },
        "echo c > a.txt",
        "git commit -am C",
      ],
      "git pull",
      "ayrisik",
    ],
    [["git init"], "git log", "commit-yok"],
    [[...cakis, "echo z > a.txt"], "git switch m", "gecis-engeli"],
  ]) {
    const s = calistir(isle(once), komut);
    const m = s.cikti.join("\n");
    assert.equal(gitHatasi(m)?.id, `git-${id}`, `${komut}: ${m}`);
  }
  assert.equal(
    gitHatasi("git: 'comit' is not a git command. See 'git --help'.")?.id,
    "git-komut-yok",
  );
  for (const h of GIT_HATALARI) assert.ok(kimlikler.has(h.ders), h.id);
});

test("eski sürümün kaydı etiket ve stash alanları olmadan da açılır", () => {
  const { etiketler, zula, ...eski } = isle([
    "git init",
    "echo a > a.txt",
    "git add .",
    "git commit -m A",
    "git remote add origin https://github.com/ornek/proje.git",
    "git push -u origin main",
  ]);
  delete eski.sunucu.etiketler;
  const d = depoOku(JSON.parse(JSON.stringify(eski)));
  assert.deepEqual([d.etiketler, d.zula, d.sunucu.etiketler], [{}, [], {}]);
  assert.equal(cizgeKur(d).noktalar.length, 1);
  assert.equal(depoOku({ kurulu: true }), null);
});

test("sürüm etiketi çizgide görünür; dal ilerlese de yerinde kalır", () => {
  const d = isle([
    "git init",
    "echo a > a.txt",
    "git add .",
    "git commit -m A",
    "git tag v1.0.0",
    "echo b >> a.txt",
    "git commit -am B",
  ]);
  const { noktalar } = cizgeKur(d);
  assert.deepEqual(noktalar[0].etiketler, [{ ad: "v1.0.0", tur: "surum" }]);
  assert.equal(noktalar[1].etiketler[0].tur, "bas");
});

const IKI = [
  "git init",
  "echo a > a.txt",
  "git add .",
  "git commit -m A",
  "echo b >> a.txt",
  "git commit -am B",
];
const degisen = (once, komut) =>
  etki(once, calistir(once, komut).depo)
    .filter((e) => e.degisti)
    .map((e) => e.alan);

test("komutun etkisi iki durumun farkından çıkar; reset, restore ve revert ayrışır", () => {
  const d = isle([...IKI, "echo c >> a.txt", "git add a.txt"]);
  assert.deepEqual(degisen(d, "git reset --soft HEAD~1"), ["bas", "dallar"]);
  assert.deepEqual(degisen(d, "git reset HEAD~1"), [
    "hazirlik",
    "bas",
    "dallar",
  ]);
  assert.deepEqual(degisen(d, "git reset --hard HEAD~1"), [
    "calisma",
    "hazirlik",
    "bas",
    "dallar",
  ]);
  assert.deepEqual(degisen(d, "git restore --staged a.txt"), ["hazirlik"]);
  assert.deepEqual(
    degisen(isle([...IKI, "echo c >> a.txt"]), "git restore a.txt"),
    ["calisma"],
  );
  assert.deepEqual(degisen(isle(IKI), "git revert HEAD"), [
    "calisma",
    "hazirlik",
    "bas",
    "dallar",
  ]);
  // Hata veren ve yalnız bakan komutlar hiçbir alanı değişti göstermez.
  assert.deepEqual(degisen(d, "git status"), []);
  assert.deepEqual(degisen(d, "git switch yok"), []);
});

test("reset karşılaştırması öğrencinin deposunu değiştirmez; tek commit'te yapılamaz", () => {
  const d = isle([...IKI, "echo yeni > n.txt"]);
  const kopya = JSON.stringify(d);
  const l = resetKarsilastir(d);
  assert.equal(JSON.stringify(d), kopya);
  assert.deepEqual(
    l.map((s) => s.etkiler.filter((e) => e.degisti).map((e) => e.alan)),
    [["bas"], ["hazirlik", "bas"], ["calisma", "hazirlik", "bas"]],
  );
  // İzlenmeyen dosyaya --hard da dokunmaz.
  assert.deepEqual(l[2].kaybolan, ["a.txt"]);
  assert.equal(resetKarsilastir(isle(IKI.slice(0, 4))), null);
});

test("pull --rebase ve cherry-pick yeni commit yazar; yazar korunur", () => {
  const d = isle([
    ...IKI,
    "git remote add origin https://github.com/ornek/proje.git",
    "git push -u origin main",
    { arkadas: ["d.txt", "d\n", "Deniz"] },
    "echo k > k.txt",
    "git add .",
    "git commit -m K",
    "git pull --rebase",
    "git push",
  ]);
  const son = d.commitler[d.dallar.main];
  assert.equal(son.ebeveyn.length, 1);
  assert.equal(d.sunucu.dallar.main, son.kimlik);
  assert.equal(d.commitler[son.ebeveyn[0]].mesaj, "Deniz");
  const e = isle(["git switch -c oz HEAD~2", "git cherry-pick main~1"], d);
  const secilen = e.commitler[e.dallar.oz];
  assert.equal(secilen.yazar.ad, "Deniz");
  assert.equal(e.dosyalar["k.txt"], undefined);
  assert.equal(e.dallar.main, d.dallar.main);
});

test("Git derslerindeki bütün örnekler ve sorular sanal deponun tanıdığı komutlarla yazılmıştır", async () => {
  const hatalar = [];
  const dene = (l, ad) => {
    let d = bosDepo();
    for (const a of l) {
      const s = adimIsle(d, a);
      if (s.bilgi) hatalar.push(`${ad}: ${a}: ${s.cikti.join(" ")}`);
      d = s.depo;
    }
  };
  for (const m of CATALOG.filter((x) => x.course.id === "git")) {
    const l = await m.load();
    for (const b of [...l.intro, ...l.details])
      if (b.git) dene([...(b.git.once ?? []), ...b.git.komutlar], m.id);
    for (const u of l.exercises)
      for (let s = 0; s < u.families.length; s++) {
        const a = u.make(s);
        if (!a.git) continue;
        let n = 0;
        dene(
          [
            ...a.git.once,
            ...a.git.komutlar.map((k) =>
              typeof k === "string" && a.accept
                ? k.replace(/___/g, () => a.accept[n++].at(-1))
                : k,
            ),
          ],
          a.id,
        );
      }
  }
  assert.deepEqual(hatalar, []);
});
