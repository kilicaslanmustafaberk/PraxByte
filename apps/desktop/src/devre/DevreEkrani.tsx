import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { hataMetni } from "../app/hataMetni";
import { useLabKisayollari } from "../app/labKisayol";
import { type Screen, Shell } from "../app/Shell";
import { editorViewOptions } from "../app/settings";
import { getSettings } from "../app/settingsStore";
import { BilesenDugmesi } from "../bilesen/BilesenDugmesi";
import { hataMaddesi } from "../cpplab/hataRehberi";
import { tuzakAciklamasi } from "../cpplab/tuzak";
import type { Tani } from "../cpplab/types";
import { cev } from "../dil";
import { loadEditorModule } from "../editor/loadEditor";
import type { CodeEditor, EditorModule, EditorOptions } from "../editor/types";
import * as K from "../jslab/kayit";
import { useYardimBaglami } from "../ogretmen/baglam";
import { useSonYazim } from "../profile/sonYazim";
import { useProfileState } from "../profile/store";
import { EditorHost } from "../prototype/EditorHost";
import { readSession, readUnsaved, writeSession } from "../session";
import { Icon } from "../ui/icons";
import { Ayar, BulguListesi } from "./Ayar";
import { bulgular, parcaAdi } from "./bulgular";
import { yankilar } from "./cozucu";
import { BOY, cogalt, EN, topluSil } from "./duzen";
import { KabloAyari, KabloEtiketi, RenkSecici } from "./KabloAyari";
import { ayniHat, kabloGorunumu, kabloTuru, yeniKablo } from "./kablo";
import { OlcuAleti } from "./OlcuAleti";
import {
  BilesenKarti,
  ParcaOlcumu,
  ProgramDurumu,
  RobotEl,
  ZamanCizelgesi,
} from "./Olcum";
import { Osiloskop } from "./Osiloskop";
import { LED_RENKLERI, PARCA_GRUPLARI, PARCALAR, sayiYaz } from "./parcalar";
import { parcaDurumu, Sema } from "./Sema";
import { SeriCizici } from "./SeriCizici";
import { SAHNELER, sahne } from "./sahneler";
import { devreCoz, kayipDevre, kopyaEkle, tanimadigi } from "./surum";
import { Tahta } from "./Tahta";
import { tasinanDevre } from "./tasi";
import type { Bacaklar, Devre, LedRengi, Parca, ParcaTuru } from "./tip";
import { useArduino } from "./useArduino";
import { useDevreCozumu } from "./useDevre";
import "../prototype/prototype.css";
import "../jslab/jslab.css";

const AILE = "devre-kayit" as const;
const YOK: Bacaklar = {};
const GORUNUM = "praxbyte.devrelab-gorunum";
const BOS_TASLAK = `void setup() {
  // Bir kez çalışır.
}

void loop() {
  // Durmadan yinelenir.
}
`;
const devreOku = (d: K.JsDosyasi): Devre =>
  // Bozuk kayıt hazır devreyle ya da boş alanla açılır; özgün metnin korunması için bkz. surum.ts.
  devreCoz(d.html) ?? sahne(d.girdi)?.devre ?? { parcalar: [], kablolar: [] };

function Tanilar(p: {
  l: Tani[];
  onSatir: (n: number) => void;
  onDers: (id: string) => void;
}) {
  return p.l
    .filter((t) => t.tur !== "not")
    .slice(0, 4)
    .map((t) => {
      const kurulum = /undefined symbol: (setup|loop)\(\)/.exec(t.ileti)?.[1];
      const m = hataMaddesi(t.ileti);
      return (
        <div
          key={`${t.satir}-${t.sutun}-${t.ileti}`}
          className="pb-js-hata"
          data-uyari={t.tur !== "hata"}
        >
          <h3>
            {kurulum
              ? cev("{0} fonksiyonu yok", `${kurulum}()`)
              : (m?.ad ??
                (t.tur === "hata"
                  ? cev("Derleyici bu satırı kabul etmedi")
                  : cev("Derleyici uyarısı")))}
            {t.satir !== null && (
              <button
                type="button"
                className="pb-button"
                onClick={() => p.onSatir(t.satir as number)}
              >
                {cev("{0}. satıra git", t.satir)}
              </button>
            )}
          </h3>
          {kurulum ? (
            <p>
              {cev(
                "Her Arduino programında setup() ve loop() bulunur. Yapacak işin olmasa da boş gövdeyle yaz.",
              )}
            </p>
          ) : (
            m && (
              <p>
                {m.anlam} {m.neden}
              </p>
            )
          )}
          <p className="pb-js-ozgun">
            {cev("Derleyicinin iletisi")}: <code lang="en">{t.ileti}</code>
          </p>
          {kurulum && (
            <button
              type="button"
              className="pb-metin-dugme"
              onClick={() => p.onDers("elektronik.e05-setup-ve-loop")}
            >
              {cev("Bu konunun dersini aç")}
            </button>
          )}
        </div>
      );
    });
}

const aramaMetni = (s: string) =>
  s
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ı", "i");

/** Uygulamanın ölçütleri, isteyince açılan ipuçları ve beklenen davranış. */
function Uygulama(p: { u: NonNullable<ReturnType<typeof sahne>>["uygulama"] }) {
  const [ipucu, setIpucu] = useState(0);
  if (!p.u) return null;
  return (
    <details className="pb-dv-uygulama">
      <summary>{cev("Ne zaman tamam sayılır?")}</summary>
      <ul>
        {p.u.olcut.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <p>
        <b>{cev("Beklenen davranış:")}</b> {p.u.beklenen}
      </p>
      {p.u.ipuclari.slice(0, ipucu).map((x) => (
        <p key={x} className="pb-dv-varsayim">
          {x}
        </p>
      ))}
      {ipucu < p.u.ipuclari.length && (
        <button
          type="button"
          className="pb-button"
          onClick={() => setIpucu(ipucu + 1)}
        >
          <Icon name="lightbulb" size={15} />
          {ipucu ? cev("Bir ipucu daha") : cev("İpucu")}
        </button>
      )}
    </details>
  );
}

/** Devre ve Arduino laboratuvarı (0.9.7). Devreyi benzetim çözer, taslağı gerçek derleyici derler. */
export default function DevreEkrani(props: {
  onNavigate: (s: Screen) => void;
  onDers: (id: string) => void;
}) {
  // Profil ekran açıkken değişirse son yazılanlar yine açılan profile gider.
  const etkin = useProfileState().active?.id ?? "";
  const [profil] = useState(etkin);
  const sakla = (d: K.JsDosyasi) => K.sakla(profil, d, undefined, AILE);
  const yeni = (ad: string, sahneId: string, devre: Devre, kod: string) => ({
    id: K.yeniKimlik(),
    ad,
    kod,
    html: JSON.stringify(devre),
    ...kopyaEkle(JSON.stringify(devre)),
    girdi: sahneId,
    yerel: {},
    zaman: Date.now(),
  });
  const [ilk] = useState(() => {
    const liste = K.dosyalar(profil, undefined, AILE);
    const i = tasinanDevre();
    const s = i && sahne(i.sahne);
    if (s) {
      const kod = i.kod ? `${i.kod.trimEnd()}\n` : (s.kod ?? "");
      const ayni = liste.find((x) => x.girdi === s.id && x.kod === kod);
      if (ayni) return { liste, acik: ayni };
      const d = yeni(
        i.kod
          ? K.bosAd(
              cev("{0} (ders)", s.ad),
              liste.map((x) => x.ad),
            )
          : s.ad,
        s.id,
        s.devre,
        kod,
      );
      return { liste: [d, ...liste], acik: d, hata: !sakla(d) };
    }
    if (liste[0]) return { liste, acik: liste[0] };
    const b = SAHNELER[0] as (typeof SAHNELER)[0];
    const d = yeni(b.ad, b.id, b.devre, b.kod ?? "");
    return { liste: [d], acik: d, hata: !sakla(d) };
  });
  const [liste, setListe] = useState(ilk.liste);
  const [dosya, setDosya] = useState(ilk.acik);
  const [devre, setDevre] = useState(() => devreOku(ilk.acik));
  const [gecmis, setGecmis] = useState<Devre[]>([]);
  const [ileri, setIleri] = useState<Devre[]>([]);
  const [gorunum, setGorunum] = useState<"sema" | "tahta">(() =>
    readSession(GORUNUM) === "tahta" ? "tahta" : "sema",
  );
  const [olcek, setOlcek] = useState(1);
  /** Seçili kabloların sırası; sonuncusu güzergâhı düzenlenen kablodur. */
  const [kabloSecim, setKabloSecim] = useState<number[]>([]);
  const [yeniRenk, setYeniRenk] = useState("");
  const kabloSec = (i: number | null, ekle = false) =>
    setKabloSecim((l) =>
      i === null
        ? []
        : !ekle
          ? [i]
          : l.includes(i)
            ? l.filter((x) => x !== i)
            : [...l, i],
    );
  const [aranan, setAranan] = useState("");
  const [cizici, setCizici] = useState(false);
  const [osilo, setOsilo] = useState(false);
  const [satirIzle, setSatirIzle] = useState(true);
  const [acik, setAcik] = useState(false);
  const [secili, setSecili] = useState<string | null>(null);
  const [grup, setGrup] = useState<string[]>([]);
  const [olcu, setOlcu] = useState<string[] | null>(null);
  const [kabloA, setKabloA] = useState("");
  const [kabloB, setKabloB] = useState("");
  const [seriYazi, setSeriYazi] = useState("");
  const [module, setModule] = useState<EditorModule | null>(null);
  const [editorHatasi, setEditorHatasi] = useState<string | null>(null);
  const editor = useRef<CodeEditor | null>(null);
  const kodRef = useRef(ilk.acik.kod);
  const seriKutu = useRef<HTMLPreElement>(null);

  const kart = devre.parcalar.find((p) => p.tur === "arduino")?.id ?? null;
  const [bacaklar, setBacaklar] = useState<Bacaklar>(YOK);
  const devreRef = useRef(devre);
  devreRef.current = devre;
  const { cozum, anlik } = useDevreCozumu(devre, acik, bacaklar);
  const ino = useArduino(anlik, kart, (c) =>
    yankilar(devreRef.current, kart ?? "", c),
  );
  const { d: a } = ino;
  useEffect(() => setBacaklar(a.bacaklar), [a.bacaklar]);
  // Program bitince ya da derlenmeyince devre de durur.
  useEffect(() => {
    if (a.durum === "bitti") setAcik(false);
    if (a.durum === "calisiyor") setAcik(true);
  }, [a.durum]);
  useEffect(() => {
    loadEditorModule("codemirror").then(setModule, (e) =>
      setEditorHatasi(hataMetni(e)),
    );
  }, []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: yeni metin gelince sona kayar
  useEffect(() => {
    seriKutu.current?.scrollTo({ top: seriKutu.current.scrollHeight });
  }, [a.seri]);

  const dosyaRef = useRef(dosya);
  dosyaRef.current = dosya;
  const yazildi = useRef(!ilk.hata);
  const [yazilamadi, setYazilamadi] = useState(!!ilk.hata);
  const yaz = useCallback(
    (d: Devre, kod: string, damga = true) => {
      const once = dosyaRef.current;
      // Daha yeni bir sürümün devresi okunamıyorsa özgün metni aynen kalır; yalnız kod kaydedilir.
      const html = tanimadigi(once.html).length ? once.html : JSON.stringify(d);
      const n = {
        ...once,
        kod,
        html,
        // Geri getirilebilecek kopya, kullanıcı karar verene kadar yerinde kalır.
        ...(kayipDevre(once) ? {} : kopyaEkle(html, once.sayfalar)),
        zaman: damga ? Date.now() : dosyaRef.current.zaman,
      };
      dosyaRef.current = n;
      setDosya(n);
      setListe((l) => l.map((x) => (x.id === n.id ? n : x)));
      yazildi.current = K.sakla(profil, n, undefined, AILE);
      setYazilamadi(!yazildi.current);
      return yazildi.current;
    },
    [profil],
  );
  const yabanci = tanimadigi(dosya.html);
  const kayip = kayipDevre(dosya);
  const sonGorunum = useRef<string | null>(null);
  const degis = (d: Devre, geri = true) => {
    sonGorunum.current = null;
    if (tanimadigi(dosyaRef.current.html).length) return;
    if (geri) {
      const once = devreRef.current;
      setGecmis((g) => [...g.slice(-29), once]);
      setIleri([]);
    }
    setKabloSecim([]);
    devreRef.current = d;
    setDevre(d);
    yaz(d, kodRef.current);
  };
  const geriAl = () => {
    const d = gecmis.at(-1);
    if (!d) return;
    setGecmis(gecmis.slice(0, -1));
    setIleri([...ileri, devreRef.current]);
    degis(d, false);
  };
  const yinele = () => {
    const d = ileri.at(-1);
    if (!d) return;
    setIleri(ileri.slice(0, -1));
    setGecmis([...gecmis, devreRef.current]);
    degis(d, false);
  };
  const kodZamani = useRef(0);
  const koduYaz = () => {
    window.clearTimeout(kodZamani.current);
    const kod = editor.current?.getValue();
    // Metin aynı olsa bile başarısız kalan yazım yeniden denenir.
    if (kod === undefined || kod === kodRef.current)
      return yazildi.current || yaz(devreRef.current, kodRef.current, false);
    kodRef.current = kod;
    return yaz(devreRef.current, kod);
  };
  const koduYazRef = useRef(koduYaz);
  koduYazRef.current = koduYaz;
  useSonYazim(koduYaz, () =>
    yazildi.current
      ? []
      : [
          {
            kimlik: `${AILE}-${profil}/${dosyaRef.current.id}`,
            ad: dosyaRef.current.ad,
            metin: `${dosyaRef.current.kod}\n\n/* Devre kaydı:\n${dosyaRef.current.html}\n*/`,
          },
        ],
  );
  const parca = (id: string, y: Partial<Parca>) =>
    degis(
      {
        ...devreRef.current,
        parcalar: devreRef.current.parcalar.map((x) =>
          x.id === id ? { ...x, ...y } : x,
        ),
      },
      false,
    );
  const durdur = () => {
    ino.durdur();
    setAcik(false);
  };
  const temizle = () => {
    ino.sifirla();
    setAcik(false);
    setBacaklar(YOK);
    setSecili(null);
    setGrup([]);
    setOlcu(null);
  };
  const ac = (d: K.JsDosyasi) => {
    window.clearTimeout(kodZamani.current);
    temizle();
    setGecmis([]);
    setIleri([]);
    setKabloSecim([]);
    dosyaRef.current = d;
    kodRef.current = d.kod;
    setDosya(d);
    const x = devreOku(d);
    devreRef.current = x;
    setDevre(x);
    editor.current?.setValue(d.kod);
    yazildi.current = sakla(d);
    setYazilamadi(!yazildi.current);
  };
  /** Eski sürümün bozduğu devrede karar: kopya geri gelir ya da şimdiki devre kalır ve kopya bırakılır. */
  const surumKarari = (kopya: string | null) => {
    const html = kopya ?? dosyaRef.current.html;
    if (!koduYaz()) return;
    const d = {
      ...dosyaRef.current,
      html,
      ...kopyaEkle(html, dosyaRef.current.sayfalar),
    };
    setListe((l) => l.map((x) => (x.id === d.id ? d : x)));
    ac(d);
  };
  const sahneAc = (id: string) => {
    const s = sahne(id);
    if (!s) return;
    const eski = liste.find((x) => x.girdi === id && x.ad === s.ad);
    if (eski) return ac(eski);
    const d = yeni(s.ad, id, s.devre, s.kod ?? "");
    setListe([d, ...liste]);
    ac(d);
  };
  const bosAc = () => {
    if (!koduYaz()) return;
    const d = yeni(
      K.bosAd(
        cev("Devrem"),
        liste.map((x) => x.ad),
      ),
      "",
      { parcalar: [], kablolar: [] },
      BOS_TASLAK,
    );
    setListe([d, ...liste]);
    ac(d);
  };
  const s = sahne(dosya.girdi);
  const kendi = liste.filter((x) => sahne(x.girdi)?.ad !== x.ad);
  // Başlangıca dönmek yazılan kodu da siler; değişiklik varsa ikinci basış istenir.
  const [basaOnay, setBasaOnay] = useState(false);
  useEffect(() => {
    if (!basaOnay) return;
    const z = window.setTimeout(() => setBasaOnay(false), 5000);
    return () => window.clearTimeout(z);
  }, [basaOnay]);
  const basaDon = () => {
    if (!basaOnay && kodRef.current !== (s?.kod ?? BOS_TASLAK))
      return setBasaOnay(true);
    setBasaOnay(false);
    temizle();
    kodRef.current = s?.kod ?? BOS_TASLAK;
    degis(s?.devre ?? { parcalar: [], kablolar: [] });
    editor.current?.setValue(kodRef.current);
  };
  const dosyaSil = () => {
    K.sil(profil, dosya.id, undefined, AILE);
    const l = liste.filter((x) => x.id !== dosya.id);
    setListe(l);
    if (l[0]) ac(l[0]);
    else sahneAc(SAHNELER[0]?.id ?? "");
  };
  const ekle = (tur: ParcaTuru) => {
    const b = PARCALAR[tur];
    let n = 1;
    while (devre.parcalar.some((p) => p.id === `${b.on}${n}`)) n++;
    // Dolu olmayan ilk yer.
    let [x, y] = [40, 40];
    const dolu = () =>
      devre.parcalar.some((p) => {
        const k = PARCALAR[p.tur];
        return (
          x < p.x + k.w + 20 &&
          p.x < x + b.w + 20 &&
          y < p.y + k.h + 20 &&
          p.y < y + b.h + 20
        );
      });
    while (dolu() && y < BOY - b.h - 40) {
      x += 20;
      if (x > EN - b.w - 40) {
        x = 40;
        y += 20;
      }
    }
    degis({
      ...devre,
      parcalar: [
        ...devre.parcalar,
        {
          id: `${b.on}${n}`,
          tur,
          x,
          y,
          deger: b.deger?.ilk ?? 0,
          ...(tur === "led" ? { renk: "kirmizi" as const } : {}),
        },
      ],
    });
    setSecili(`${b.on}${n}`);
  };
  const baslat = () => {
    if (!kart) return setAcik(true);
    if (editor.current) kodRef.current = editor.current.getValue();
    yaz(devreRef.current, kodRef.current);
    void ino.baslat(kodRef.current);
  };
  const calisiyor = acik || ino.calisiyor;
  useLabKisayollari({ calistir: baslat, durdur, calisiyor });
  const baslatRef = useRef(baslat);
  baslatRef.current = baslat;

  const olcuSec = (u: string) =>
    setOlcu((l) => (l?.length === 1 && l[0] !== u ? [l[0] as string, u] : [u]));

  const bulgu = useMemo(
    () => (cozum ? bulgular(devre, cozum, bacaklar) : []),
    [devre, cozum, bacaklar],
  );
  const secilen = devre.parcalar.find((p) => p.id === secili);
  const uclar = devre.parcalar.flatMap((p) =>
    PARCALAR[p.tur].uclar.map((u) => ({
      id: `${p.id}.${u.ad}`,
      ad: `${parcaAdi(p)}: ${u.uzun}`,
    })),
  );
  const ucAdi = (id: string) => uclar.find((u) => u.id === id)?.ad ?? id;
  const ilkBulgu = bulgu.find((b) => b.tur !== "bilgi");
  const ilkTani = a.derleme?.tanilar.find((t) => t.tur === "hata");
  const git = (n: number) => {
    editor.current?.revealLine(n);
    editor.current?.focus();
  };
  useYardimBaglami(
    () => ({
      yer: cev("Devre laboratuvarı"),
      dil: "elektronik",
      kod: () => (kart ? (editor.current?.getValue() ?? "") : ""),
      satir: () => editor.current?.getCursor().line ?? 1,
      secim: () => editor.current?.getSelectedText() ?? "",
      hata: () => ilkTani?.ileti ?? ilkBulgu?.ad ?? null,
      hataSatiri: () => ilkTani?.satir,
      olgu: () =>
        !ilkTani && ilkBulgu
          ? {
              neden: `${ilkBulgu.ad}. ${ilkBulgu.neden}`,
              duzeltme: ilkBulgu.oneri,
              ders: ilkBulgu.ders,
            }
          : null,
      cikti: () => a.seri || null,
    }),
    [kart, ilkTani, ilkBulgu, a.seri],
  );
  // Çalışan satır en çok saniyede üç kez değişir; hızlı döngüde editör titremez.
  const satirRef = useRef(0);
  satirRef.current = a.satir;
  const izleniyor = satirIzle && a.durum === "calisiyor";
  useEffect(() => {
    if (!izleniyor) return;
    const z = setInterval(
      () => editor.current?.highlightLine(satirRef.current || null),
      350,
    );
    return () => {
      clearInterval(z);
      editor.current?.highlightLine(null);
    };
  }, [izleniyor]);
  const bacakNo = (id: string) => {
    const n = [`${id}.s`];
    for (const u of n)
      for (const k of devre.kablolar) {
        const o = k.a === u ? k.b : k.b === u ? k.a : "";
        const m = /\.(\d+|A\d)$/.exec(o)?.[1];
        if (m && o.split(".")[0] === kart)
          return m[0] === "A" ? 14 + Number(m[1]) : Number(m);
        if (o && !n.includes(o)) n.push(o);
      }
    return -1;
  };
  // Hazır devrelerde başparmak 10, öteki parmaklar 9 numaralı bacaktadır.
  const servolar = devre.parcalar
    .filter((x) => x.tur === "servo")
    .sort((x, y) => bacakNo(y.id) - bacakNo(x.id));
  const kablo = devre.kablolar[kabloSecim.at(-1) ?? -1];
  // Görünüm değişince seçim kalır; bağlantı değişince (degis) kalkar.
  const kabloGorunumunuDegistir = (g: Parameters<typeof kabloGorunumu>[2]) => {
    // Ad yazarken ve renk sürüklenirken her ara değer ayrı bir "geri al" adımı olmaz.
    const is =
      g.ad !== undefined || g.renk?.startsWith("#")
        ? `${g.ad === undefined ? "renk" : "ad"}:${kabloSecim}`
        : null;
    degis(
      kabloGorunumu(devre, kabloSecim, g),
      !is || is !== sonGorunum.current,
    );
    sonGorunum.current = is;
    setKabloSecim(kabloSecim);
  };
  const secenekler = useCallback(
    (): EditorOptions => ({
      value: kodRef.current,
      language: "cpp",
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: false,
      ariaLabel: cev("Arduino programı"),
    }),
    [],
  );
  const paketHatasi =
    a.hata ?? (ino.acik && ino.acik !== true ? ino.acik : null);
  const tuzak = a.tuzak && tuzakAciklamasi(a.tuzak);

  return (
    <Shell
      screen="devrelab"
      trail={[cev("Devre ve Arduino laboratuvarı"), dosya.ad]}
      unsavedFiles={readUnsaved}
      onNavigate={props.onNavigate}
      status={
        <span role={yazilamadi ? "alert" : undefined}>
          {yazilamadi
            ? cev("Devre kaydedilemedi. Ctrl+S ile yeniden dene.")
            : cev(
                "Eğitim amaçlı benzetim: değerler hesaplanır, gerçek karta ve seri porta bağlanılmaz.",
              )}
        </span>
      }
    >
      {(yabanci.length > 0 || kayip) && (
        <div className="pb-dv-surum" role="alert">
          {kayip ? (
            <>
              <p>
                <b>{cev("Bu devre eski bir sürümde değişmiş.")}</b>{" "}
                {cev(
                  "Eski sürüm yeni parçaları tanımadığı için devreyi eksik kaydetmiş. Özgün devrenin kopyası duruyor.",
                )}
              </p>
              <button
                type="button"
                className="pb-button"
                onClick={() => surumKarari(kayip)}
              >
                {cev("Özgün devreyi geri getir")}
              </button>
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => surumKarari(null)}
              >
                {cev("Şimdikini kullan")}
              </button>
            </>
          ) : (
            <p>
              <b>
                {cev("Bu devre daha yeni bir PraxByte sürümünde kurulmuş.")}
              </b>{" "}
              {cev(
                "Tanınmayan parçalar: {0}. Devren silinmedi; burada yalnız kodu değiştirebilirsin.",
                yabanci.join(", "),
              )}
            </p>
          )}
        </div>
      )}
      <div className="pb-dv" data-kart={kart ? "" : undefined}>
        <aside className="pb-dv-sol">
          <h1>{cev("Devre laboratuvarı")}</h1>
          <label>
            {cev("Devre")}
            <select
              className="pb-input"
              value={s && s.ad === dosya.ad ? `s:${s.id}` : `d:${dosya.id}`}
              onChange={(e) => {
                if (!koduYaz()) return;
                const [t, id = ""] = e.target.value.split(":");
                if (t === "s") sahneAc(id);
                else {
                  const d = liste.find((x) => x.id === id);
                  if (d) ac(d);
                }
              }}
            >
              {kendi.length > 0 && (
                <optgroup label={cev("Kendi devrelerin")}>
                  {kendi.map((x) => (
                    <option key={x.id} value={`d:${x.id}`}>
                      {x.ad}
                    </option>
                  ))}
                </optgroup>
              )}
              {(
                [
                  ["temel", cev("Temel devreler")],
                  ["arduino", cev("Arduino örnekleri")],
                  ["proje", cev("Bitirme projesi devreleri")],
                ] as const
              ).map(([g, ad]) => (
                <optgroup key={g} label={ad}>
                  {SAHNELER.filter((x) => x.grup === g).map((x) => (
                    <option key={x.id} value={`s:${x.id}`}>
                      {x.ad}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <div className="pb-dv-dosya">
            <button type="button" className="pb-button" onClick={bosAc}>
              <Icon name="plus" size={15} />
              {cev("Boş devre")}
            </button>
            {s?.ad !== dosya.ad && (
              <button type="button" className="pb-button" onClick={dosyaSil}>
                {cev("Sil")}
              </button>
            )}
          </div>
          <h2>{cev("Parça ekle")}</h2>
          <input
            type="search"
            className="pb-input pb-dv-ara"
            aria-label={cev("Parça ara")}
            placeholder={cev("Parça ara")}
            value={aranan}
            onChange={(e) => setAranan(e.target.value)}
          />
          {PARCA_GRUPLARI.map(([grup, turler]) => {
            const l = turler.filter((t) =>
              aramaMetni(`${PARCALAR[t].ad} ${PARCALAR[t].ne}`).includes(
                aramaMetni(aranan.trim()),
              ),
            );
            return l.length ? (
              <div key={grup}>
                <h3 className="pb-dv-grup">{grup}</h3>
                <ul className="pb-dv-palet">
                  {l.map((t) => (
                    <li key={t}>
                      <button
                        type="button"
                        title={PARCALAR[t].ne}
                        disabled={t === "arduino" && !!kart}
                        onClick={() => ekle(t)}
                      >
                        {PARCALAR[t].ad}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null;
          })}
          {aranan.trim() &&
            !Object.values(PARCALAR).some((b) =>
              aramaMetni(`${b.ad} ${b.ne}`).includes(aramaMetni(aranan.trim())),
            ) && <p role="status">{cev("Bu adla bir parça yok.")}</p>}
          <RenkSecici
            ad={cev("Yeni kablonun rengi")}
            renk={yeniRenk}
            onRenk={setYeniRenk}
          />
          <details className="pb-dv-kablo-ekle">
            <summary>{cev("Kablolar ({0})", devre.kablolar.length)}</summary>
            <label>
              {cev("Nereden")}
              <select
                className="pb-input"
                value={kabloA}
                onChange={(e) => setKabloA(e.target.value)}
              >
                <option value="">{cev("Uç seç")}</option>
                {uclar.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.ad}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {cev("Nereye")}
              <select
                className="pb-input"
                value={kabloB}
                onChange={(e) => setKabloB(e.target.value)}
              >
                <option value="">{cev("Uç seç")}</option>
                {uclar.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.ad}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="pb-button"
              disabled={!kabloA || !kabloB || kabloA === kabloB}
              onClick={() => {
                degis({
                  ...devre,
                  kablolar: [
                    ...devre.kablolar,
                    yeniKablo(kabloA, kabloB, yeniRenk),
                  ],
                });
                setKabloA("");
                setKabloB("");
              }}
            >
              {cev("Kabloyu bağla")}
            </button>
            <ul>
              {devre.kablolar.map((k, i) => (
                <li key={`${k.a}-${k.b}`}>
                  <label>
                    <input
                      type="checkbox"
                      checked={kabloSecim.includes(i)}
                      aria-label={cev(
                        "{0} ile {1} arasındaki kabloyu seç",
                        ucAdi(k.a),
                        ucAdi(k.b),
                      )}
                      onChange={() => {
                        setSecili(null);
                        setGrup([]);
                        kabloSec(i, true);
                      }}
                    />
                    <KabloEtiketi k={k} tur={kabloTuru(devre, k, i)} />
                  </label>
                  <button
                    type="button"
                    className="pb-metin-dugme"
                    aria-label={cev(
                      "{0} ile {1} arasındaki kabloyu sök",
                      ucAdi(k.a),
                      ucAdi(k.b),
                    )}
                    onClick={() =>
                      degis({
                        ...devre,
                        kablolar: devre.kablolar.filter((x) => x !== k),
                      })
                    }
                  >
                    {cev("Sök")}
                  </button>
                </li>
              ))}
            </ul>
          </details>
          <details>
            <summary>{cev("Benzetimin sınırları")}</summary>
            <p>
              {cev(
                "Parçalar basitleştirilmiştir: kablolar dirençsizdir, LED ve transistör sabit eşik gerilimiyle hesaplanır, parça bozulmaz, elektromanyetik gürültü yoktur. PWM ortalama değerle gösterilir.",
              )}
            </p>
            <p>
              {cev(
                "Arduino programı C++ derleyicisiyle derlenir ve bu bilgisayarda çalışır. Gerçek Uno’dan farklı olarak int 32 bittir (Uno’da 16 bit, en çok 32.767), bellek 2 KB ile sınırlı değildir ve zamanlama yaklaşıktır. Serial, Servo ve tone vardır; öteki kitaplıklar, kesmeler ve doğrudan yazmaç erişimi yoktur.",
              )}
            </p>
          </details>
        </aside>
        <section className="pb-dv-orta" aria-label={cev("Devre alanı")}>
          <div className="pb-dv-arac">
            {/* biome-ignore lint/a11y/useSemanticElements: iki düğmelik görünüm seçimi */}
            <div
              className="pb-dv-gorunum"
              role="group"
              aria-label={cev("Görünüm")}
            >
              {(
                [
                  ["sema", cev("Şema")],
                  ["tahta", "Breadboard"],
                ] as const
              ).map(([g, ad]) => (
                <button
                  key={g}
                  type="button"
                  className="pb-button"
                  aria-pressed={gorunum === g}
                  onClick={() => {
                    setGorunum(g);
                    writeSession(GORUNUM, g);
                  }}
                >
                  {ad}
                </button>
              ))}
            </div>
            {calisiyor ? (
              <button
                type="button"
                className="pb-button pb-button-primary"
                onClick={durdur}
              >
                <Icon name="stop" size={15} />
                {cev("Durdur")}
              </button>
            ) : (
              <button
                type="button"
                className="pb-button pb-button-primary"
                disabled={
                  !devre.parcalar.length || (!!kart && ino.acik !== true)
                }
                onClick={baslat}
              >
                <Icon name="play" size={15} />
                {kart ? cev("Derle ve çalıştır") : cev("Devreyi çalıştır")}
              </button>
            )}
            <button
              type="button"
              className="pb-button"
              aria-pressed={!!olcu}
              onClick={() => setOlcu(olcu ? null : [])}
            >
              {cev("Ölçü aleti")}
            </button>
            {kart && (
              <button
                type="button"
                className="pb-button"
                aria-pressed={osilo}
                onClick={() => setOsilo(!osilo)}
              >
                {cev("Osiloskop")}
              </button>
            )}
            <button
              type="button"
              className="pb-button"
              disabled={!gecmis.length}
              onClick={geriAl}
            >
              <Icon name="undo" size={15} />
              {cev("Geri al")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={!ileri.length}
              onClick={yinele}
            >
              <Icon name="redo" size={15} />
              {cev("Yinele")}
            </button>
            <button type="button" className="pb-button" onClick={basaDon}>
              <Icon name="reset" size={15} />
              {basaOnay
                ? cev("Kodun silinecek, yine de dön")
                : cev("Başlangıca dön")}
            </button>
            <label className="pb-dv-olcek">
              {cev("Boyut")}
              <select
                className="pb-input"
                value={olcek}
                onChange={(e) => setOlcek(Number(e.target.value))}
              >
                {(gorunum === "sema"
                  ? [0, 1, 1.25, 1.5, 2, 3]
                  : [1, 1.25, 1.5, 2, 3]
                ).map((n) => (
                  <option key={n} value={n}>
                    {n === 0
                      ? cev("Devreye yaklaş")
                      : n === 1
                        ? cev("Bütün alan")
                        : `%${n * 100}`}
                  </option>
                ))}
              </select>
            </label>
            <span role="status">
              {a.durum === "derleniyor"
                ? cev("Derleniyor…")
                : a.durum === "calisiyor"
                  ? cev("Çalışıyor: {0} sn", sayiYaz(Math.floor(a.ms / 1000)))
                  : kart && a.metin
                    ? a.metin
                    : acik
                      ? cev("Devre çalışıyor")
                      : cev("Devre kapalı")}
            </span>
          </div>
          {s && <p className="pb-dv-gorev">{s.gorev}</p>}
          {s?.uygulama && <Uygulama key={s.id} u={s.uygulama} />}
          <div className="pb-dv-kaydir" data-olcekli={olcek > 1 || undefined}>
            {gorunum === "tahta" ? (
              <div style={{ width: `${(olcek || 1) * 100}%` }}>
                <Tahta
                  key={dosya.id}
                  ad={cev("Devre: {0}", dosya.ad)}
                  devre={devre}
                  cozum={cozum}
                  bacaklar={bacaklar}
                  secili={secili}
                  onSec={setSecili}
                  onDegis={degis}
                  onBasili={(id, basili) => parca(id, { basili })}
                  olcu={olcu}
                  onOlcu={olcu ? olcuSec : undefined}
                  seciliKablolar={kabloSecim}
                  onKablo={kabloSec}
                  yeniRenk={yeniRenk}
                />
              </div>
            ) : (
              <div style={{ width: `${(olcek || 1) * 100}%` }}>
                <Sema
                  ad={cev("Devre: {0}", dosya.ad)}
                  devre={devre}
                  cozum={cozum}
                  bacaklar={bacaklar}
                  secili={secili}
                  onSec={setSecili}
                  onDegis={degis}
                  onBasili={(id, basili) => parca(id, { basili })}
                  olcu={olcu}
                  {...(olcu ? { onOlcu: olcuSec } : {})}
                  grup={grup}
                  onGrup={setGrup}
                  seciliKablolar={kabloSecim}
                  onKablo={kabloSec}
                  yeniRenk={yeniRenk}
                  sigdir={olcek === 0}
                />
              </div>
            )}
          </div>
          <div className="pb-dv-alt">
            {osilo && kart && (
              <Osiloskop
                key={`osiloskop-${dosya.id}`}
                iz={a.iz}
                bacaklar={a.bacaklar}
                calisiyor={a.durum === "calisiyor"}
              />
            )}
            {olcu && (
              <OlcuAleti
                devre={devre}
                cozum={cozum}
                bacaklar={bacaklar}
                olcu={olcu}
                ucAdi={ucAdi}
              />
            )}
            {kablo && (
              <div className="pb-dv-secili">
                <h2>
                  {kabloSecim.length > 1
                    ? cev("{0} kablo seçili", kabloSecim.length)
                    : cev("Kablo")}
                </h2>
                <p>
                  {kabloSecim.length > 1
                    ? cev(
                        "Renk ve kalınlık seçili kabloların hepsine uygulanır.",
                      )
                    : `${ucAdi(kablo.a)} – ${ucAdi(kablo.b)}`}
                </p>
                <KabloAyari
                  kablolar={kabloSecim.flatMap((i) => devre.kablolar[i] ?? [])}
                  onDegis={kabloGorunumunuDegistir}
                />
                <div className="pb-dv-ayarlar">
                  {ayniHat(devre, kabloSecim.at(-1) ?? -1).length >
                    kabloSecim.length && (
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() =>
                        setKabloSecim([
                          ...ayniHat(devre, kabloSecim.at(-1) ?? -1).filter(
                            (i) => i !== kabloSecim.at(-1),
                          ),
                          ...kabloSecim.slice(-1),
                        ])
                      }
                    >
                      {cev("Aynı hattaki kabloları seç")}
                    </button>
                  )}
                  {kabloSecim.length === 1 && kablo.orta && (
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() => {
                        const { orta: _, ...k } = kablo;
                        degis({
                          ...devre,
                          kablolar: devre.kablolar.map((x) =>
                            x === kablo ? k : x,
                          ),
                        });
                        setKabloSecim(kabloSecim);
                      }}
                    >
                      {cev("Güzergâhı kendiliğinden çiz")}
                    </button>
                  )}
                  {kabloSecim.length === 1 && (
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() =>
                        degis({
                          ...devre,
                          kablolar: devre.kablolar.filter((x) => x !== kablo),
                        })
                      }
                    >
                      <Icon name="trash" size={15} />
                      {cev("Kabloyu sök")}
                    </button>
                  )}
                </div>
              </div>
            )}
            {grup.length > 1 ? (
              <div className="pb-dv-secili">
                <h2>{cev("{0} parça seçili", grup.length)}</h2>
                <p>
                  {cev(
                    "Birini sürüklersen hepsi birlikte taşınır; kablolar bağlı kalır. Shift ile basarak seçime ekle ya da çıkar.",
                  )}
                </p>
                <div className="pb-dv-ayarlar">
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => {
                      const c = cogalt(devre, grup);
                      if (!c.yeni.length) return;
                      degis(c.devre);
                      setGrup(c.yeni);
                      setSecili(c.yeni[0] ?? null);
                    }}
                  >
                    <Icon name="plus" size={15} />
                    {cev("Çoğalt")}
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => {
                      degis(topluSil(devre, grup));
                      setGrup([]);
                      setSecili(null);
                    }}
                  >
                    <Icon name="trash" size={15} />
                    {cev("Seçilenleri kaldır")}
                  </button>
                </div>
              </div>
            ) : secilen ? (
              <div className="pb-dv-secili">
                <h2>{parcaAdi(secilen)}</h2>
                <p>{PARCALAR[secilen.tur].ne}</p>
                <div className="pb-dv-ayarlar">
                  <Ayar
                    p={secilen}
                    onDeger={(deger) => parca(secilen.id, { deger })}
                  />
                  {secilen.tur === "led" && (
                    <label className="pb-dv-ayar">
                      {cev("Renk")}
                      <select
                        className="pb-input"
                        value={secilen.renk ?? "kirmizi"}
                        onChange={(e) =>
                          parca(secilen.id, {
                            renk: e.target.value as LedRengi,
                          })
                        }
                      >
                        {Object.entries(LED_RENKLERI).map(([k, r]) => (
                          <option key={k} value={k}>
                            {`${r.ad} (${sayiYaz(r.gerilim)} V)`}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {secilen.tur !== "arduino" && (
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() => {
                        const c = cogalt(devre, [secilen.id]);
                        degis(c.devre);
                        setGrup(c.yeni);
                        setSecili(c.yeni[0] ?? null);
                      }}
                    >
                      <Icon name="plus" size={15} />
                      {cev("Çoğalt")}
                    </button>
                  )}
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => {
                      degis(topluSil(devre, [secilen.id]));
                      setGrup([]);
                      setSecili(null);
                    }}
                  >
                    <Icon name="trash" size={15} />
                    {cev("Parçayı kaldır")}
                  </button>
                </div>
                {cozum && secilen.tur !== "arduino" && (
                  <p>{parcaDurumu(secilen, cozum)}</p>
                )}
                <ParcaOlcumu p={secilen} cozum={cozum} />
                <BilesenKarti
                  key={secilen.id}
                  p={secilen}
                  onDers={props.onDers}
                />
              </div>
            ) : (
              gorunum === "sema" &&
              !kablo &&
              !bulgu.length && (
                <p className="pb-dv-gorev">
                  {cev(
                    "Bir uca, sonra başka bir uca bas: kablo çekilir. Parçayı sürükleyerek ya da ok tuşlarıyla taşı.",
                  )}
                </p>
              )
            )}
            {servolar.length > 1 && (
              <RobotEl
                key={dosya.id}
                parcalar={servolar}
                acilar={servolar.map((x) => {
                  const aci = bacaklar[bacakNo(x.id)]?.aci;
                  return aci === undefined ||
                    (cozum?.parcalar[x.id]?.gerilim ?? 0) < 4.5
                    ? null
                    : aci;
                })}
                basTers={s?.id === "robot-el"}
              />
            )}
            <BulguListesi l={bulgu} onDers={props.onDers} onSec={setSecili} />
          </div>
        </section>
        {kart && (
          <section className="pb-dv-sag" aria-label={cev("Program")}>
            {/* biome-ignore lint/a11y/noStaticElementInteractions: kısayol editörün içindeyken geçerlidir */}
            <div
              className="pb-dv-editor"
              onKeyDownCapture={(e) => {
                if (e.key !== "Enter" || !e.ctrlKey) return;
                e.preventDefault();
                e.stopPropagation();
                if (!calisiyor) baslatRef.current();
              }}
              onBlur={koduYaz}
            >
              {module && !editorHatasi ? (
                <EditorHost
                  module={module}
                  generation={0}
                  initialOptions={secenekler}
                  events={{
                    onChange: () => {
                      window.clearTimeout(kodZamani.current);
                      kodZamani.current = window.setTimeout(
                        () => koduYazRef.current(),
                        700,
                      );
                    },
                  }}
                  onReady={(e) => {
                    editor.current = e;
                  }}
                  onDisposed={() => {
                    editor.current = null;
                  }}
                  onError={setEditorHatasi}
                />
              ) : (
                <p>{editorHatasi ?? cev("Editör yükleniyor")}</p>
              )}
            </div>
            <div className="pb-dv-seri">
              {paketHatasi && (
                <div role="alert">
                  <p>{paketHatasi.mesaj}</p>
                  {/^(paket|wasi)/.test(paketHatasi.tur) && (
                    <>
                      <p>
                        {cev(
                          "Devre kurma ve ölçme bu paket olmadan da çalışır; yalnız Arduino kodun derlenemez. Paketi Ayarlar → Bileşenler bölümünden kurabilirsin.",
                        )}
                      </p>
                      <BilesenDugmesi />
                    </>
                  )}
                </div>
              )}
              {a.derleme && (
                <Tanilar
                  l={a.derleme.tanilar}
                  onSatir={git}
                  onDers={props.onDers}
                />
              )}
              {tuzak && (
                <div className="pb-js-hata" role="alert">
                  <h3>
                    {tuzak.ad}
                    {a.tuzak?.satir && (
                      <button
                        type="button"
                        className="pb-button"
                        onClick={() => git(a.tuzak?.satir as number)}
                      >
                        {cev("{0}. satıra git", a.tuzak.satir)}
                      </button>
                    )}
                  </h3>
                  <p>{tuzak.oneri}</p>
                </div>
              )}
              {a.seriYok && (
                <div className="pb-js-hata" data-uyari="true">
                  <h3>{cev("Seri iletişim başlatılmadı")}</h3>
                  <p>
                    {cev(
                      "Serial.print çalıştı ama setup içinde Serial.begin(9600) yok; yazılanlar gitmez.",
                    )}
                  </p>
                </div>
              )}
              <ProgramDurumu d={a} onSatir={git} />
              {a.durum === "calisiyor" && (
                <label className="pb-dv-izle">
                  <input
                    type="checkbox"
                    checked={satirIzle}
                    onChange={(e) => setSatirIzle(e.target.checked)}
                  />
                  {cev("Çalışan satırı editörde göster")}
                </label>
              )}
              <div className="pb-dv-seri-bas">
                <h2>{cev("Seri monitör")}</h2>
                <button
                  type="button"
                  className="pb-button"
                  aria-pressed={cizici}
                  onClick={() => setCizici(!cizici)}
                >
                  {cev("Sayıları çiz")}
                </button>
              </div>
              {cizici && <SeriCizici metin={a.seri} />}
              <pre
                ref={seriKutu}
                className="pb-term"
                role="log"
                // biome-ignore lint/a11y/noNoninteractiveTabindex: uzun çıktı klavyeyle kaydırılabilsin
                tabIndex={0}
                aria-label={cev("Seri monitör çıktısı")}
              >
                {a.seri || cev("Serial.print ile yazdıkların burada görünür.")}
              </pre>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  ino.seriGonder(seriYazi);
                  setSeriYazi("");
                }}
              >
                <input
                  className="pb-input"
                  aria-label={cev("Karta gönderilecek metin")}
                  placeholder={cev("Karta yaz")}
                  value={seriYazi}
                  onChange={(e) => setSeriYazi(e.target.value)}
                />
                <button
                  type="submit"
                  className="pb-button"
                  disabled={a.durum !== "calisiyor"}
                >
                  {cev("Gönder")}
                </button>
              </form>
              <ZamanCizelgesi d={a} />
            </div>
          </section>
        )}
      </div>
    </Shell>
  );
}
