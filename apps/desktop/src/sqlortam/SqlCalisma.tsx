import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { hataMetni } from "../app/hataMetni";
import { useLabKisayollari } from "../app/labKisayol";
import { type Screen, Shell } from "../app/Shell";
import { editorViewOptions } from "../app/settings";
import { getSettings, useSettings } from "../app/settingsStore";
import { cev, yerel } from "../dil";
import { loadEditorModule } from "../editor/loadEditor";
import type { CodeEditor, EditorModule, EditorOptions } from "../editor/types";
import { useYardimBaglami } from "../ogretmen/baglam";
import { useSonYazim } from "../profile/sonYazim";
import { useProfileState } from "../profile/store";
import { EditorHost } from "../prototype/EditorHost";
import { readSession, writeSession } from "../session";
import { SQL_DERS_ORNEKLERI } from "../sqlgorsel/dersBagi.ts";
import { Icon } from "../ui/icons";
import {
  type Degisiklik,
  degisiklikler,
  sorguAdimlari,
  sqlBicimle,
} from "./bicimle.ts";
import { SEKME_EN_COK, sekmeler, sekmeYeri } from "./duzen.ts";
import { geriBildirim } from "./geriBildirim.ts";
import { hataAcikla, yeriBul } from "./hataAciklama.ts";
import * as K from "./kayit.ts";
import { MotorKarsilastirma } from "./MotorKarsilastirma";
import {
  type Calisma,
  type Degerlendirme,
  hataMi,
  SQL_MOTORU,
  type SqlHatasi,
  type TabloBilgisi,
} from "./motor.ts";
import { SemaCizimi } from "./SemaCizimi";
import { esiOlmayan, SonucTablosu } from "./SonucTablosu";
import { TabloTasarimi } from "./TabloTasarimi";
import { FARKLAR, tsqlFarklari } from "./tsqlFarki.ts";
import { type Gorev, type OrtamVt, SEVIYE_ADI } from "./turler.ts";
import { ORTAM_VT } from "./vt/index.ts";
import "../lessons/dersler.css";
import "../sqlgorsel/sqlgorsel.css";
import { sqlOner } from "./tamamlama";
import "./sqlortam.css";

const YER = "praxbyte.sqlortam";
type Sekme =
  | "sonuc"
  | "degerlendirme"
  | "sema"
  | "tasarim"
  | "gecmis"
  | "sakli"
  | "farklar";
const SEKMELER: [Sekme, string][] = [
  ["sonuc", cev("Sonuç")],
  ["degerlendirme", cev("Değerlendirme")],
  ["sema", cev("Tablo ilişkileri")],
  ["tasarim", cev("Tablo tasarla")],
  ["gecmis", cev("Geçmiş")],
  ["sakli", cev("Sakladıklarım")],
  ["farklar", cev("Motor farkları")],
];
const ilk = ORTAM_VT[0] as (typeof ORTAM_VT)[number];
/** Öğrencinin kendi veritabanı: boş başlar, her değişiklikten sonra profile kaydedilir (0132). */
const KENDI: OrtamVt = {
  id: "kendi",
  ad: cev("Kendi veritabanım"),
  aciklama: cev(
    "Boş başlar. Oluşturduğun tablolar ve eklediğin satırlar profiline kaydedilir; uygulamayı kapatıp açınca yerinde durur.",
  ),
  dikkat: cev(
    "BEGIN ile açtığın işlem COMMIT edilene kadar kaydedilmez. Veritabanı en çok 256 KB olabilir.",
  ),
  kurulum: "",
  degisiklikler: [],
  gorevler: [],
};
const VTLER: readonly OrtamVt[] = [KENDI, ...ORTAM_VT];
const BASLANGIC = cev("-- Kendi sorgunu yaz. Ctrl+Enter ile çalıştır.\n");
const zamanYaz = (ms: number) =>
  new Date(ms).toLocaleString(yerel(), {
    dateStyle: "short",
    timeStyle: "short",
  });
const oturumHatasi = (e: unknown): SqlHatasi =>
  hataMi(e)
    ? e
    : { kod: "oturum", ileti: hataMetni(e), satir: null, sutun: null };

/** SQLite çalışma ortamı (0.9.5): öğrenci kendi sorgusunu bellekteki örnek veritabanında çalıştırır. */
export default function SqlCalisma(props: {
  onNavigate: (s: Screen) => void;
  onDers: (id: string) => void;
  /** Hazır örnekleri adım adım gösteren görsel ortama geçer. */
  onGorsel: (vt?: string, ornek?: string) => void;
}) {
  // Profil ekran açıkken değişirse son yazılanlar yine açılan profile gider.
  const etkin = useProfileState().active?.id ?? "";
  const [profil] = useState(etkin);
  const editorAyari = useSettings().settings.editor;
  const onceki = readSession<{
    vt?: string;
    gorev?: string | null;
    no?: number;
  }>(YER);
  const [vtId, setVt] = useState(
    VTLER.some((v) => v.id === onceki?.vt) ? (onceki?.vt as string) : ilk.id,
  );
  const vt = VTLER.find((v) => v.id === vtId) ?? ilk;
  const kendi = vt === KENDI;
  const [vtDurumu, setVtDurumu] = useState<
    "" | "kaydedildi" | "islem" | "yazilamadi"
  >("");
  const [vtOnayi, setVtOnayi] = useState(false);
  const [oncekiVar, setOncekiVar] = useState(false);
  const [gorevId, setGorev] = useState<string | null>(
    onceki?.gorev === undefined ? (ilk.gorevler[0]?.id ?? null) : onceki.gorev,
  );
  const gorev = vt.gorevler.find((g) => g.id === gorevId) ?? null;
  // Kod editöründen gelen sorgu kendi sekmesinde açılır; o sekme kayıtta yoksa ilki açılır.
  const [sorguNo, setSorguNo] = useState(() =>
    sekmeler(K.oku(profil).taslak, vtId).includes(onceki?.no ?? 1)
      ? (onceki?.no ?? 1)
      : 1,
  );
  const [kapanan, setKapanan] = useState<{ vt: string; sql: string } | null>(
    null,
  );
  const yer = gorev?.id ?? sekmeYeri(vt.id, sorguNo);
  const [kayit, setKayit] = useState(() => K.oku(profil));
  const [yazilamadi, setYazilamadi] = useState(false);
  const [module, setModule] = useState<EditorModule | null>(null);
  const [editorHatasi, setEditorHatasi] = useState<string | null>(null);
  const [hazir, setHazir] = useState(false);
  const editor = useRef<CodeEditor | null>(null);
  const [oturum, setOturum] = useState<number | null>(null);
  const [surum, setSurum] = useState("");
  const [tablolar, setTablolar] = useState<TabloBilgisi[]>([]);
  const [acilisHatasi, setAcilisHatasi] = useState<SqlHatasi | null>(null);
  const [is, setIs] = useState<"calisiyor" | "degerlendiriyor" | null>(null);
  const [calisma, setCalisma] = useState<{
    c: Calisma;
    sql: string;
    /** Seçili parça çalıştırıldıysa editördeki ilk satırı. */
    kayma: number;
  } | null>(null);
  const [deger, setDeger] = useState<{
    d: Degerlendirme;
    sql: string;
    gorev: string;
  } | null>(null);
  const [sekme, setSekme] = useGecmisState<Sekme>("sql-ortam-sekme", "sonuc");
  const [duyuru, setDuyuru] = useState("");
  /** WHERE yazılmamış UPDATE ya da DELETE, öğrenci onaylamadan çalışmaz. */
  const [onay, setOnay] = useState<{
    l: { d: Degisiklik; satir: number | null }[];
    yalnizSecili: boolean;
  } | null>(null);
  const [cozumAcik, setCozumAcik] = useState(false);
  const [ad, setAd] = useState("");
  const taslakZamani = useRef(0);
  const sqlHatasi = calisma?.c.hata ?? deger?.d.hata;
  const hataIletisi = sqlHatasi?.ileti ?? null;
  useYardimBaglami(
    () => ({
      yer: yer,
      dil: "tsql",
      ders: gorev?.ders,
      kod: () => editor.current?.getValue() ?? "",
      satir: () => editor.current?.getCursor().line ?? 1,
      secim: () => editor.current?.getSelectedText() ?? "",
      hata: () => hataIletisi,
      hataSatiri: () => sqlHatasi?.satir,
      ipuclari: gorev ? [gorev.ipucu] : undefined,
    }),
    [yer, hataIletisi],
  );
  const acilisNo = useRef(0);

  const kaydet = useCallback(
    (f: (k: K.SqlKaydi) => K.SqlKaydi) => {
      // Her değişiklik son kayda uygulanır; aynı anda iki güncelleme birbirini silmez.
      const y = f(K.oku(profil));
      setKayit(y);
      setYazilamadi(!K.yaz(profil, y));
    },
    [profil],
  );

  const vtAc = useCallback(async (kurulum: string, kayittan = false) => {
    if (!SQL_MOTORU) return;
    const no = ++acilisNo.current;
    setOturum(null);
    setAcilisHatasi(null);
    try {
      const a = await SQL_MOTORU.ac(kurulum, kayittan);
      if (no !== acilisNo.current) return;
      setOturum(a.oturum);
      setSurum(a.surum);
      setTablolar(a.tablolar);
    } catch (e) {
      if (no === acilisNo.current) setAcilisHatasi(oturumHatasi(e));
    }
  }, []);

  useEffect(() => {
    if (vt === KENDI) {
      void vtAc(K.vtOku(K.vtYeri(profil)), true);
      setOncekiVar(!!K.vtOku(K.vtOncekiYeri(profil)));
    } else void vtAc(vt.kurulum);
    setVtDurumu("");
    setVtOnayi(false);
    setCalisma(null);
    setDeger(null);
  }, [vt, vtAc, profil]);
  /** Kendi veritabanının içeriğini değiştirir; şimdiki hâli "önceki" olarak saklanır. */
  const vtDegistir = async (yeni: string, tamam: string) => {
    const eski = K.vtOku(K.vtYeri(profil));
    setVtOnayi(false);
    // Önceki hâl saklanamazsa hiçbir şey değişmez.
    if (
      !K.vtYaz(K.vtOncekiYeri(profil), eski) ||
      !K.vtYaz(K.vtYeri(profil), yeni)
    ) {
      setVtDurumu("yazilamadi");
      return;
    }
    setOncekiVar(!!eski);
    setCalisma(null);
    setVtDurumu("");
    await vtAc(yeni, true);
    setDuyuru(tamam);
  };
  const oturumRef = useRef(oturum);
  oturumRef.current = oturum;
  useEffect(
    () => () => {
      acilisNo.current++;
      void SQL_MOTORU?.iptal().catch(() => undefined);
      if (oturumRef.current !== null)
        void SQL_MOTORU?.kapat(oturumRef.current).catch(() => undefined);
    },
    [],
  );

  // ------------------------------------------------------------ Editör
  useEffect(() => {
    let canli = true;
    loadEditorModule("codemirror").then(
      (m) => canli && setModule(m),
      (e: unknown) =>
        canli && setEditorHatasi(cev("Editör yüklenemedi. {0}", hataMetni(e))),
    );
    return () => {
      canli = false;
    };
  }, []);
  const secenekler = useCallback(
    (): EditorOptions => ({
      value: "",
      language: "sql",
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: false,
      ariaLabel: cev("SQL sorgu editörü. Ctrl+Enter sorguyu çalıştırır."),
    }),
    [],
  );
  const taslakSakla = useCallback(
    (y: string) => {
      window.clearTimeout(taslakZamani.current);
      const metin = editor.current?.getValue();
      if (metin !== undefined) kaydet((k) => K.taslakYaz(k, y, metin));
    },
    [kaydet],
  );
  const yerRef = useRef(yer);
  const kapanacak = useRef<string | null>(null);
  useSonYazim(() => {
    if (editor.current && hazir) taslakSakla(yerRef.current);
  });
  // Görev ya da veritabanı değişince eski metin saklanır, yenisinin taslağı açılır.
  useEffect(() => {
    const e = editor.current;
    if (!hazir || !e) return;
    if (yerRef.current !== yer && kapanacak.current !== yerRef.current)
      taslakSakla(yerRef.current);
    kapanacak.current = null;
    yerRef.current = yer;
    e.setValue(K.oku(profil).taslak[yer] ?? BASLANGIC);
    e.setDiagnostics([]);
    setCozumAcik(false);
  }, [yer, hazir, profil, taslakSakla]);
  useEffect(() => {
    if (hazir && editorAyari)
      editor.current?.configure(editorViewOptions(getSettings()));
  }, [hazir, editorAyari]);
  useEffect(() => () => window.clearTimeout(taslakZamani.current), []);
  // Tablo ve sütun adları, veritabanı ya da yapısı değiştikçe yenilenir.
  useEffect(() => {
    if (hazir)
      editor.current?.setExtraCompletions?.((metin, konum) =>
        sqlOner(metin, konum, tablolar),
      );
  }, [hazir, tablolar]);

  const metniKoy = (sql: string) => {
    editor.current?.setValue(sql);
    editor.current?.setDiagnostics([]);
    editor.current?.focus();
    taslakSakla(yer);
  };

  // ------------------------------------------------------------ Çalıştırma
  const calistir = async (yalnizSecili = false, onayli = false) => {
    const e = editor.current;
    if (!e || !SQL_MOTORU || oturum === null || is) return;
    const secili = e.getSelectedText();
    const sql = yalnizSecili ? secili : e.getValue();
    if (!sql.trim()) {
      setDuyuru(cev("Çalıştırılacak sorgu yok."));
      return;
    }
    setOnay(null);
    const kosulsuz = onayli ? [] : degisiklikler(sql).filter((x) => x.kosulsuz);
    if (kosulsuz.length) {
      const l = kosulsuz.map((d) => ({
        d,
        satir:
          tablolar.find(
            (t) => t.ad.toLowerCase() === d.tablo.toLowerCase() && !t.gorunum,
          )?.satir ?? null,
      }));
      setOnay({ l, yalnizSecili });
      setDuyuru(cev("Komut çalıştırılmadı: WHERE yok. Onayın bekleniyor."));
      return;
    }
    // Seçim baştan sona ya da sondan başa yapılmış olabilir; hata satırı üst uçtan sayılır.
    const g = e.getViewState();
    const kayma = yalnizSecili ? Math.min(g.anchor.line, g.head.line) - 1 : 0;
    taslakSakla(yer);
    e.setDiagnostics([]);
    setIs("calisiyor");
    setSekme("sonuc");
    setDuyuru(cev("Sorgu çalışıyor."));
    try {
      const ham = await SQL_MOTORU.calistir(oturum, sql, kendi);
      if (kendi)
        setVtDurumu(
          ham.dokumHatasi ||
            (ham.dokum != null && !K.vtYaz(K.vtYeri(profil), ham.dokum))
            ? "yazilamadi"
            : ham.dokum != null
              ? "kaydedildi"
              : "islem",
        );
      const c = { ...ham, hata: ham.hata && yeriBul(ham.hata, sql) };
      setCalisma({ c, sql, kayma });
      setTablolar(c.tablolar);
      if (c.hata?.satir) {
        const h = c.hata;
        e.setDiagnostics([
          {
            line: (h.satir as number) + kayma,
            ...(h.sutun && !(yalnizSecili && h.satir === 1)
              ? { startColumn: h.sutun }
              : {}),
            severity: "error",
            message: hataAcikla(h, c.tablolar, sql).baslik,
          },
        ]);
      }
      const n = c.ifadeler.filter((x) => x.sonuc).length;
      setDuyuru(
        c.hata
          ? cev(
              "Sorgu tamamlanmadı: {0}",
              hataAcikla(c.hata, c.tablolar, sql).baslik,
            )
          : cev(
              "Sorgu tamamlandı. {0}",
              n ? cev("{0} sonuç tablosu.", n) : cev("Sonuç tablosu yok."),
            ),
      );
      kaydet((k) =>
        K.gecmiseEkle(k, {
          vt: vt.id,
          sql,
          zaman: Date.now(),
          tamam: !c.hata,
        }),
      );
    } catch (x) {
      const h = oturumHatasi(x);
      setAcilisHatasi(h);
      setDuyuru(hataAcikla(h).baslik);
    } finally {
      setIs(null);
    }
  };
  const degerlendir = async (g: Gorev) => {
    const e = editor.current;
    if (!e || !SQL_MOTORU || is) return;
    const sql = e.getValue();
    taslakSakla(yer);
    setIs("degerlendiriyor");
    setDuyuru(cev("Çözümün değerlendiriliyor."));
    try {
      const ham = await SQL_MOTORU.degerlendir({
        kurulum: vt.kurulum,
        degisiklikler: [
          ...vt.degisiklikler,
          ...(g.degisiklik ? [g.degisiklik] : []),
        ],
        cevap: g.cevap,
        ogrenci: sql,
        kontrol: g.kontrol ?? null,
        sirali: !!g.sirali,
      });
      const d = { ...ham, hata: ham.hata && yeriBul(ham.hata, sql) };
      setDeger({ d, sql, gorev: g.id });
      setSekme("degerlendirme");
      setDuyuru(geriBildirim(g, d, sql).baslik);
      if (d.hata?.satir && d.neden === "hata")
        e.setDiagnostics([
          {
            line: d.hata.satir,
            severity: "error",
            message: hataAcikla(d.hata, tablolar, sql).baslik,
          },
        ]);
      if (d.hata?.kod !== "iptal")
        kaydet((k) => K.denemeIsle(k, g.id, d.dogru, Date.now()));
    } catch (x) {
      const h = oturumHatasi(x);
      setAcilisHatasi(h);
      setDuyuru(hataAcikla(h).baslik);
    } finally {
      setIs(null);
    }
  };
  /** UPDATE ve DELETE komutlarının dokunacağı satırları yalnız okur. */
  const onizle = async () => {
    const e = editor.current;
    if (!e || !SQL_MOTORU || oturum === null || is) return;
    const l = degisiklikler(e.getSelectedText() || e.getValue());
    if (!l.length) {
      setDuyuru(cev("Önizlenecek bir UPDATE ya da DELETE komutu yok."));
      return;
    }
    const sql = l.map((x) => x.onizleme).join("\n");
    setIs("calisiyor");
    try {
      const c = await SQL_MOTORU.calistir(oturum, sql);
      setCalisma({ c, sql, kayma: 0 });
      setSekme("sonuc");
      setDuyuru(
        cev("Etkilenecek satırlar gösteriliyor. Hiçbir satır değişmedi."),
      );
    } catch (x) {
      setAcilisHatasi(oturumHatasi(x));
    } finally {
      setIs(null);
    }
  };
  const bicimle = () => {
    const e = editor.current;
    if (!e) return;
    const y = sqlBicimle(e.getValue());
    if (y === e.getValue()) {
      setDuyuru(cev("Sorgu zaten düzenli."));
      return;
    }
    e.replaceText(y);
    e.setDiagnostics([]);
    e.focus();
    setDuyuru(cev("Sorgu düzenlendi. Geri almak için Ctrl+Z."));
  };
  const durdur = () => void SQL_MOTORU?.iptal().catch(() => undefined);
  useLabKisayollari({ calistir: () => void calistir(), durdur });

  const sorgular = sekmeler(kayit.taslak, vt.id);
  const sorguAc = (sql: string) => {
    const no = Array.from({ length: SEKME_EN_COK }, (_, n) => n + 1).find(
      (n) => !sorgular.includes(n),
    );
    if (!no) return;
    kaydet((k) => K.taslakYaz(k, sekmeYeri(vt.id, no), sql));
    setSorguNo(no);
    setDuyuru(cev("Sorgu {0} açıldı.", no));
  };
  const sorguKapat = () => {
    const sql = editor.current?.getValue() ?? "";
    window.clearTimeout(taslakZamani.current);
    kaydet((k) => {
      const taslak = { ...k.taslak };
      delete taslak[yer];
      return { ...k, taslak };
    });
    // Geçiş etkisi kapanan sekmenin metnini yeniden saklamasın.
    kapanacak.current = yer;
    setKapanan(sql.trim() && sql !== BASLANGIC ? { vt: vt.id, sql } : null);
    setSorguNo(sorgular[sorgular.indexOf(sorguNo) - 1] ?? 1);
    setDuyuru(cev("Sorgu {0} kapatıldı.", sorguNo));
  };

  const gec = (v: string, g: string | null) => {
    setSorguNo(1);
    setVt(v);
    setGorev(g);
    setDeger(null);
    setSekme("sonuc");
    writeSession(YER, { vt: v, gorev: g });
  };
  const cozulen = (v: (typeof ORTAM_VT)[number]) =>
    v.gorevler.filter((g) => kayit.gorev[g.id]?.cozuldu).length;
  const sira = gorev ? vt.gorevler.indexOf(gorev) : -1;
  const sonraki = vt.gorevler[sira + 1];
  const gorsel = gorev
    ? SQL_DERS_ORNEKLERI[gorev.ders as keyof typeof SQL_DERS_ORNEKLERI]?.[0]
    : undefined;
  const kapali = !SQL_MOTORU || oturum === null || !hazir || is !== null;
  const farklar = useMemo(
    () => (calisma ? tsqlFarklari(calisma.sql) : []),
    [calisma],
  );
  const hataPaneli = (h: SqlHatasi, sql: string, kayma = 0) => {
    const x = hataAcikla(h, tablolar, sql);
    return (
      <div className="pb-so-hata" role="note">
        <h2>
          {x.baslik}
          {h.satir && (
            <button
              type="button"
              className="pb-button"
              onClick={() => {
                editor.current?.setCursor({
                  line: (h.satir as number) + kayma,
                  column: (kayma ? null : h.sutun) ?? 1,
                });
                editor.current?.revealLine((h.satir as number) + kayma);
                editor.current?.focus();
              }}
            >
              {h.satir + kayma}
              {cev(". satıra git")}
            </button>
          )}
        </h2>
        <p>{x.neden}</p>
        <p>{x.oneri}</p>
        <p className="pb-so-ozgun">
          {cev("Motorun iletisi:")} <code lang="en">{h.ileti}</code>
        </p>
        {x.ders && (
          <button
            type="button"
            className="pb-button"
            onClick={() => props.onDers(x.ders as string)}
          >
            {cev("Bu konunun dersini aç")}
          </button>
        )}
      </div>
    );
  };

  return (
    <Shell
      screen="sqllab"
      trail={[cev("SQLite çalışma ortamı"), vt.ad]}
      unsavedFiles={() => []}
      onBack={() => props.onNavigate("home")}
      onNavigate={props.onNavigate}
      status={
        <span>
          {cev("Sorgular bu bilgisayarda, bellekteki SQLite")}
          {surum && ` ${surum}`}{" "}
          {cev("motorunda çalışır. SQL Server değildir.")}
        </span>
      }
    >
      <div className="pb-sg pb-so">
        <aside className="pb-sg-sol" aria-label={cev("Veritabanı")}>
          <button
            type="button"
            className="pb-button"
            onClick={() => props.onGorsel()}
          >
            {cev("Hazır örnekleri adım adım izle")}
          </button>
          <label>
            {cev("Veritabanı")}
            <select
              className="pb-select"
              value={vt.id}
              disabled={is !== null}
              onChange={(e) => {
                const v = VTLER.find((x) => x.id === e.target.value) ?? ilk;
                gec(v.id, gorev ? (v.gorevler[0]?.id ?? null) : null);
              }}
            >
              <option value={KENDI.id}>{KENDI.ad}</option>
              {ORTAM_VT.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.ad} ({cozulen(v)}/{v.gorevler.length})
                </option>
              ))}
            </select>
          </label>
          <p>{vt.aciklama}</p>
          {kendi ? (
            <p role="status">
              {vtDurumu === "kaydedildi"
                ? cev("Değişiklikler kaydedildi.")
                : vtDurumu === "islem"
                  ? cev(
                      "Açık işlem var. COMMIT çalıştırınca kaydedilir; ekrandan çıkarsan geri alınır.",
                    )
                  : vtDurumu === "yazilamadi"
                    ? cev(
                        "Veritabanı kaydedilemedi. 256 KB sınırını aşmış ya da depo dolmuş olabilir; son kayıtlı hâli duruyor.",
                      )
                    : ""}
            </p>
          ) : (
            <p className="pb-demo-note">
              {cev(
                "Bu örnek geçicidir: ekrandan çıkınca başlangıç hâline döner. Kalıcı tablolar için Kendi veritabanım’ı seç.",
              )}
            </p>
          )}
          <h2>{cev("Tablolar")}</h2>
          {tablolar.map((t) => (
            <details key={t.ad}>
              <summary>
                <strong>{t.ad}</strong>{" "}
                <small>
                  {t.gorunum
                    ? cev("görünüm")
                    : cev("{0} satır", t.satir ?? "?")}
                </small>
              </summary>
              <ul>
                {t.sutunlar.map((s) => (
                  <li key={s.ad}>
                    {(s.birincil || s.hedef) && (
                      <span
                        className="pb-sql-anahtar"
                        data-tur={s.birincil ? "PK" : "FK"}
                      >
                        {s.birincil ? "PK" : "FK"}
                      </span>
                    )}
                    {s.ad}
                    <small>
                      {s.tur}
                      {s.bosOlabilir ? cev(" · NULL olabilir") : ""}
                      {s.hedef ? cev(" · {0} tablosuna", s.hedef[0]) : ""}
                    </small>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="pb-button"
                disabled={kapali}
                onClick={async () => {
                  if (!SQL_MOTORU || oturum === null) return;
                  const sql = `SELECT * FROM "${t.ad.replaceAll('"', '""')}" LIMIT 100;`;
                  const c = await SQL_MOTORU.calistir(oturum, sql).catch(
                    () => null,
                  );
                  if (c) {
                    setCalisma({ c, sql, kayma: 0 });
                    setSekme("sonuc");
                    setDuyuru(cev("{0} satırları gösterildi.", t.ad));
                  }
                }}
              >
                {t.ad} {cev("satırlarını göster")}
              </button>
            </details>
          ))}
          <button
            type="button"
            className="pb-button"
            disabled={!SQL_MOTORU || is !== null}
            onClick={() => {
              if (kendi) return setVtOnayi(true);
              setCalisma(null);
              void vtAc(vt.kurulum).then(() =>
                setDuyuru(cev("Örnek veritabanı başlangıç durumuna döndü.")),
              );
            }}
          >
            <Icon name="reset" size={15} />
            {kendi ? cev("Sıfırla…") : cev("Başlangıç durumuna dön")}
          </button>
          {vtOnayi && (
            <div role="alert">
              <p>
                {cev(
                  "Kendi veritabanındaki bütün tablolar silinecek. Şimdiki hâli saklanır ve bir kez geri alınabilir.",
                )}
              </p>
              <button
                type="button"
                className="pb-button"
                onClick={() =>
                  void vtDegistir("", cev("Kendi veritabanın sıfırlandı."))
                }
              >
                {cev("Sakla ve sıfırla")}
              </button>
              <button
                type="button"
                className="pb-button"
                onClick={() => setVtOnayi(false)}
              >
                {cev("Vazgeç")}
              </button>
            </div>
          )}
          {kendi && (
            <>
              {oncekiVar && (
                <button
                  type="button"
                  className="pb-button"
                  disabled={!SQL_MOTORU || is !== null}
                  onClick={() =>
                    void vtDegistir(
                      K.vtOku(K.vtOncekiYeri(profil)),
                      cev("Sıfırlamadan önceki hâli geri geldi."),
                    )
                  }
                >
                  {cev("Sıfırlamadan önceki hâline dön")}
                </button>
              )}
              <button
                type="button"
                className="pb-button"
                onClick={() =>
                  void navigator.clipboard
                    .writeText(K.vtOku(K.vtYeri(profil)))
                    .then(
                      () =>
                        setDuyuru(
                          cev("Veritabanı SQL metni olarak kopyalandı."),
                        ),
                      () => setDuyuru(cev("Kopyalanamadı.")),
                    )
                }
              >
                {cev("SQL metnini kopyala")}
              </button>
            </>
          )}
          <p className="pb-demo-note">
            <strong>{cev("Veride dikkat et:")}</strong> {vt.dikkat}
          </p>
        </aside>

        <section className="pb-sg-orta" aria-labelledby="pb-so-baslik">
          <label>
            {cev("Görev")}
            <select
              className="pb-select"
              value={gorev?.id ?? ""}
              onChange={(e) => gec(vt.id, e.target.value || null)}
            >
              <option value="">{cev("Serbest çalışma")}</option>
              {vt.gorevler.map((g) => (
                <option key={g.id} value={g.id}>
                  {kayit.gorev[g.id]?.cozuldu ? "✓ " : ""}
                  {g.baslik} · {SEVIYE_ADI[g.seviye]}
                </option>
              ))}
            </select>
          </label>
          <h1 id="pb-so-baslik">
            {gorev ? gorev.baslik : cev("Serbest çalışma")}
          </h1>
          <p>
            {gorev
              ? gorev.soru
              : kendi
                ? cev(
                    "İstediğin sorguyu yaz. Tabloların ve verilerin profiline kaydedilir.",
                  )
                : cev(
                    "İstediğin sorguyu yaz. Tablo oluşturabilir, satır ekleyip silebilirsin; değişiklikler yalnız bu çalışma sürerken kalır.",
                  )}
          </p>
          {gorev && (
            <details key={gorev.id} className="pb-so-ipucu">
              <summary>{cev("İpucu")}</summary>
              <p>{gorev.ipucu}</p>
            </details>
          )}
          {!gorev && (
            // biome-ignore lint/a11y/useSemanticElements: fieldset görünümü bozar
            <div
              className="pb-so-sorgular"
              role="group"
              aria-label={cev("Açık sorgular")}
            >
              {sorgular.map((n) => (
                <button
                  key={n}
                  type="button"
                  className="pb-button"
                  aria-pressed={n === sorguNo}
                  disabled={is !== null}
                  onClick={() => setSorguNo(n)}
                >
                  {cev("Sorgu {0}", n)}
                </button>
              ))}
              <button
                type="button"
                className="pb-button"
                disabled={
                  !hazir || is !== null || sorgular.length >= SEKME_EN_COK
                }
                onClick={() => sorguAc(BASLANGIC)}
              >
                <Icon name="plus" size={14} />
                {cev("Yeni sorgu")}
              </button>
              {sorguNo > 1 && (
                <button
                  type="button"
                  className="pb-link-button"
                  disabled={!hazir || is !== null}
                  onClick={sorguKapat}
                >
                  {cev("Sorgu {0} sekmesini kapat", sorguNo)}
                </button>
              )}
              {kapanan?.vt === vt.id && sorgular.length < SEKME_EN_COK && (
                <button
                  type="button"
                  className="pb-link-button"
                  disabled={!hazir || is !== null}
                  onClick={() => {
                    sorguAc(kapanan.sql);
                    setKapanan(null);
                  }}
                >
                  {cev("Kapatılanı geri aç")}
                </button>
              )}
            </div>
          )}
          <div
            className="pb-so-editor"
            onKeyDownCapture={(e) => {
              if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey)) return;
              e.preventDefault();
              e.stopPropagation();
              void calistir(e.shiftKey);
            }}
          >
            {module && !editorHatasi ? (
              <EditorHost
                module={module}
                generation={0}
                initialOptions={secenekler}
                events={{
                  onChange: () => {
                    window.clearTimeout(taslakZamani.current);
                    taslakZamani.current = window.setTimeout(
                      () => taslakSakla(yerRef.current),
                      800,
                    );
                  },
                }}
                onReady={(e) => {
                  editor.current = e;
                  setHazir(true);
                }}
                onDisposed={() => {
                  editor.current = null;
                  setHazir(false);
                }}
                onError={(m) =>
                  setEditorHatasi(cev("Editör açılamadı: {0}", m))
                }
              />
            ) : (
              <div className="pb-editor-loading" role="status">
                {editorHatasi ?? cev("Editör yükleniyor…")}
              </div>
            )}
          </div>
          <div className="pb-ex-actions">
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={kapali}
              title={cev("Ctrl+Enter")}
              onClick={() => void calistir()}
            >
              <Icon name="play" size={15} />
              {cev("Çalıştır")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={kapali}
              title={cev("Ctrl+Shift+Enter")}
              onClick={() => {
                if (editor.current?.getSelectedText().trim())
                  void calistir(true);
                else setDuyuru(cev("Önce editörde bir sorguyu seç."));
              }}
            >
              {cev("Seçileni çalıştır")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={!hazir || is !== null}
              onClick={bicimle}
            >
              {cev("Sorguyu düzenle")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={kapali}
              title={cev(
                "UPDATE ya da DELETE çalışmadan önce dokunacağı satırları gösterir",
              )}
              onClick={() => void onizle()}
            >
              {cev("Etkilenecek satırlar")}
            </button>
            {gorev && (
              <button
                type="button"
                className="pb-button"
                disabled={kapali}
                onClick={() => void degerlendir(gorev)}
              >
                <Icon name="check" size={15} />
                {cev("Çözümümü değerlendir")}
              </button>
            )}
            {is && (
              <button type="button" className="pb-button" onClick={durdur}>
                <Icon name="stop" size={15} />
                {cev("Durdur")}
              </button>
            )}
          </div>
          <p role="status" className="pb-so-duyuru">
            {duyuru}
          </p>
          {onay && (
            <div className="pb-notice pb-notice-warn pb-so-onay" role="alert">
              {onay.l.map(({ d, satir }) => (
                <p key={d.satir}>
                  {satir === null
                    ? cev(
                        "{0}. satırdaki {1} komutunda WHERE yok; {2} tablosunun bütün satırlarına uygulanır.",
                        d.satir,
                        d.tur,
                        d.tablo,
                      )
                    : cev(
                        "{0}. satırdaki {1} komutunda WHERE yok; {2} tablosunun {3} satırının hepsine uygulanır.",
                        d.satir,
                        d.tur,
                        d.tablo,
                        satir,
                      )}
                </p>
              ))}
              <div className="pb-ex-actions">
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => setOnay(null)}
                >
                  {cev("Vazgeç")}
                </button>
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => void calistir(onay.yalnizSecili, true)}
                >
                  {cev("Yine de çalıştır")}
                </button>
              </div>
            </div>
          )}
          {!SQL_MOTORU && (
            <p className="pb-notice pb-notice-warn">
              {cev(
                "Tarayıcı önizlemesinde SQL motoru yok. Sorgular PraxByte uygulamasında çalışır.",
              )}
            </p>
          )}
          {acilisHatasi && hataPaneli(acilisHatasi, "")}
          {yazilamadi && (
            <p className="pb-notice pb-notice-warn">
              {cev(
                "Çalışman kaydedilemedi: bu profilin yerel alanı dolmuş olabilir.",
              )}
            </p>
          )}
          {gorev && (
            <div className="pb-ex-actions">
              {!cozumAcik && (
                <button
                  type="button"
                  className="pb-button pb-button-sade"
                  onClick={() => {
                    setCozumAcik(true);
                    kaydet((k) => K.cozumAcildi(k, gorev.id));
                  }}
                >
                  {cev("Örnek çözümü göster")}
                </button>
              )}
              <button
                type="button"
                className="pb-button pb-button-sade"
                onClick={() => props.onDers(gorev.ders)}
              >
                {cev("Bu konunun dersini aç")}
              </button>
              {gorsel && (
                <button
                  type="button"
                  className="pb-button pb-button-sade"
                  onClick={() => props.onGorsel(gorsel.vt, gorsel.ornek)}
                >
                  {cev("Görsel anlatımı izle:")} {gorsel.ad}
                </button>
              )}
            </div>
          )}
          {gorev && cozumAcik && (
            <div className="pb-so-cozum">
              <h2>{cev("Örnek çözüm")}</h2>
              <pre className="pb-code">
                <code>{gorev.cevap}</code>
              </pre>
              <p>{gorev.aciklama}</p>
              <p className="pb-demo-note">
                {cev(
                  "Tek doğru yazım bu değildir. Aynı sonucu veren başka sorgular da kabul edilir.",
                )}
              </p>
            </div>
          )}
        </section>

        <section className="pb-sg-sag" aria-label={cev("Sonuç ve kayıtlar")}>
          <div
            role="tablist"
            aria-label={cev("Görünüm")}
            className="pb-sg-sekme"
          >
            {SEKMELER.filter(([id]) => gorev || id !== "degerlendirme").map(
              ([id, a]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`pb-so-${id}`}
                  aria-selected={sekme === id}
                  aria-controls="pb-so-panel"
                  onClick={() => setSekme(id)}
                >
                  {a}
                </button>
              ),
            )}
          </div>
          <div
            role="tabpanel"
            id="pb-so-panel"
            aria-labelledby={`pb-so-${sekme}`}
          >
            {sekme === "sema" && <SemaCizimi tablolar={tablolar} />}
            {sekme === "tasarim" && (
              <TabloTasarimi
                onKullan={(sql) => {
                  if (gorev) gec(vt.id, null);
                  // Tasarım açık sorgunun üstüne yazmaz; boş bir sekmeye konur.
                  window.setTimeout(() => sorguAc(sql), 0);
                }}
              />
            )}
            {sekme === "sonuc" &&
              (calisma ? (
                <>
                  <p className="pb-so-ozet">
                    {calisma.c.ifadeler.length} {cev("komut çalıştı ·")}{" "}
                    {calisma.c.sureMs} {cev("ms")}
                  </p>
                  {calisma.c.ifadeler.map((x, n) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: komutlar betik sırasında
                    <div key={n} className="pb-so-ifade">
                      {calisma.c.ifadeler.length > 1 && (
                        <p className="pb-so-komut">
                          {x.satir + calisma.kayma}
                          {cev(". satır:")}{" "}
                          <code>{x.metin.split("\n")[0]}</code>
                        </p>
                      )}
                      {x.etkilenen !== null && (
                        <p>
                          {x.etkilenen} {cev("satır etkilendi.")}
                        </p>
                      )}
                      {x.sonuc ? (
                        <SonucTablosu
                          ad={
                            calisma.c.ifadeler.length > 1
                              ? cev("{0}. komutun sonucu", n + 1)
                              : cev("Sonuç")
                          }
                          sonuc={x.sonuc}
                          duzenlenebilir
                        />
                      ) : (
                        x.etkilenen === null && (
                          <p>{cev("Komut tamamlandı.")}</p>
                        )
                      )}
                    </div>
                  ))}
                  {calisma.c.hata &&
                    hataPaneli(calisma.c.hata, calisma.sql, calisma.kayma)}
                  {calisma.c.islemAcik && (
                    <p className="pb-notice">
                      {cev(
                        "Açık bir işlem var. COMMIT; ile kaydet ya da ROLLBACK; ile geri al.",
                      )}
                    </p>
                  )}
                  <SorguOkunusu sql={calisma.sql} />
                  {!calisma.c.hata &&
                    farklar.map((f) => (
                      <p key={f.ad} className="pb-demo-note">
                        <strong>
                          {cev("SQL Server farkı,")} {f.ad}:
                        </strong>{" "}
                        {f.aciklama}
                      </p>
                    ))}
                </>
              ) : (
                <p className="pb-bos">
                  {cev("Sorguyu çalıştırınca sonuç tablosu burada görünür.")}
                </p>
              ))}
            {sekme === "degerlendirme" &&
              (gorev && deger?.gorev === gorev.id ? (
                <DegerlendirmeGorunumu
                  gorev={gorev}
                  d={deger.d}
                  sql={deger.sql}
                  hataPaneli={hataPaneli}
                  {...(sonraki
                    ? { onSonraki: () => gec(vt.id, sonraki.id) }
                    : {})}
                />
              ) : (
                <p className="pb-bos">
                  {cev(
                    "Çözümünü değerlendirince beklenen sonuçla karşılaştırması burada görünür. Çalıştırmak yalnız sonucu gösterir, puanlamaz.",
                  )}
                </p>
              ))}
            {sekme === "gecmis" && (
              <>
                {!kayit.gecmis.length && (
                  <p className="pb-bos">
                    {cev("Henüz çalıştırdığın bir sorgu yok.")}
                  </p>
                )}
                <ul className="pb-so-liste">
                  {kayit.gecmis.map((x) => (
                    <li key={`${x.zaman}-${x.vt}`}>
                      <small>
                        {zamanYaz(x.zaman)} ·{" "}
                        {ORTAM_VT.find((v) => v.id === x.vt)?.ad ?? x.vt} ·{" "}
                        {x.tamam ? cev("tamamlandı") : cev("hata verdi")}
                      </small>
                      <pre>
                        <code>{x.sql.slice(0, 400)}</code>
                      </pre>
                      <button
                        type="button"
                        className="pb-button"
                        onClick={() => metniKoy(x.sql)}
                      >
                        {cev("Editöre al")}
                      </button>
                    </li>
                  ))}
                </ul>
                {kayit.gecmis.length > 0 && (
                  <button
                    type="button"
                    className="pb-button pb-button-danger"
                    onClick={() => kaydet((k) => ({ ...k, gecmis: [] }))}
                  >
                    {cev("Geçmişi temizle")}
                  </button>
                )}
              </>
            )}
            {sekme === "sakli" && (
              <>
                <form
                  className="pb-so-sakla"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const sql = editor.current?.getValue() ?? "";
                    if (!ad.trim() || !sql.trim()) return;
                    kaydet((k) => ({
                      ...k,
                      sakli: [
                        {
                          id: crypto.randomUUID(),
                          ad: ad.trim().slice(0, 80),
                          vt: vt.id,
                          sql,
                          zaman: Date.now(),
                        },
                        ...k.sakli,
                      ].slice(0, K.SAKLI_EN_COK),
                    }));
                    setDuyuru(cev("Sorgu saklandı."));
                    setAd("");
                  }}
                >
                  <label>
                    {cev("Editördeki sorguya ad ver")}
                    <input
                      className="pb-input"
                      value={ad}
                      maxLength={80}
                      onChange={(e) => setAd(e.target.value)}
                    />
                  </label>
                  <button
                    type="submit"
                    className="pb-button"
                    disabled={!ad.trim()}
                  >
                    <Icon name="save" size={15} />
                    {cev("Sakla")}
                  </button>
                </form>
                {!kayit.sakli.length && (
                  <p className="pb-bos">
                    {cev("Henüz sakladığın bir sorgu yok.")}
                  </p>
                )}
                <ul className="pb-so-liste">
                  {kayit.sakli.map((x) => (
                    <li key={x.id}>
                      <strong>{x.ad}</strong>{" "}
                      <small>
                        {ORTAM_VT.find((v) => v.id === x.vt)?.ad ?? x.vt}
                      </small>
                      <pre>
                        <code>{x.sql.slice(0, 400)}</code>
                      </pre>
                      <div className="pb-ex-actions">
                        <button
                          type="button"
                          className="pb-button"
                          disabled={x.vt !== vt.id}
                          title={
                            x.vt !== vt.id
                              ? cev(
                                  "Bu sorgu başka bir örnek veritabanı için saklandı",
                                )
                              : undefined
                          }
                          onClick={() => metniKoy(x.sql)}
                        >
                          {cev("Editöre al")}
                        </button>
                        <button
                          type="button"
                          className="pb-button"
                          aria-label={cev("{0} sorgusunu sil", x.ad)}
                          onClick={() =>
                            kaydet((k) => ({
                              ...k,
                              sakli: k.sakli.filter((y) => y.id !== x.id),
                            }))
                          }
                        >
                          {cev("Sil")}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {sekme === "farklar" && (
              <>
                <MotorKarsilastirma
                  onMotor={() => props.onNavigate("sqlmotor")}
                />
                <h2>{cev("T-SQL'den SQLite'a geçerken")}</h2>
                <p>
                  {cev(
                    "Dersler SQL Server'ın T-SQL lehçesini anlatır; bu ortam SQLite kullanır. SELECT, JOIN, GROUP BY, CTE ve pencere fonksiyonları ikisinde de aynı mantıkla çalışır. Aşağıdakiler farklıdır.",
                  )}
                </p>
                <dl className="pb-so-fark">
                  {FARKLAR.map((f) => (
                    <div key={f.ad}>
                      <dt>{f.ad}</dt>
                      <dd>
                        {f.aciklama}
                        <code>{f.sqlite}</code>
                      </dd>
                    </div>
                  ))}
                  <div>
                    <dt>{cev("Gruplanmayan sütun")}</dt>
                    <dd>
                      {cev(
                        "SQL Server, SELECT listesinde olup GROUP BY'da olmayan sütunu reddeder. SQLite hata vermez ve gruptan bir satırın değerini gösterir; bu değere güvenme.",
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>{cev("Tür denetimi")}</dt>
                    <dd>
                      {cev(
                        "SQLite, INTEGER sütununa metin yazılmasına izin verebilir. SQL Server çeviremediği değerde hata verir.",
                      )}
                    </dd>
                  </div>
                </dl>
              </>
            )}
          </div>
        </section>
      </div>
    </Shell>
  );
}

/** Son SELECT komutunun, yazılış sırasıyla değil çalışma mantığıyla okunuşu. */
function SorguOkunusu({ sql }: { sql: string }) {
  const l = useMemo(() => sorguAdimlari(sql), [sql]);
  if (!l.length) return null;
  return (
    <details className="pb-so-ipucu">
      <summary>{cev("Bu sorgu nasıl okunur?")}</summary>
      <ol className="pb-so-adim">
        {l.map((a) => (
          <li key={a.ad}>
            <code>{a.metin}</code>
            <span>{a.aciklama}</span>
          </li>
        ))}
      </ol>
      <p className="pb-demo-note">
        {cev(
          "Bu sıra sorgunun anlamını anlatır. Motor aynı sonucu veren daha hızlı bir yol seçebilir.",
        )}
      </p>
    </details>
  );
}

function DegerlendirmeGorunumu(props: {
  gorev: Gorev;
  d: Degerlendirme;
  sql: string;
  hataPaneli: (h: SqlHatasi, sql: string) => React.ReactNode;
  onSonraki?: () => void;
}) {
  const { d, gorev } = props;
  const g = geriBildirim(gorev, d, props.sql);
  const ikisi =
    !d.dogru && d.beklenen && d.gelen && d.neden !== "baskaVeri"
      ? { b: d.beklenen, e: d.gelen }
      : null;
  const ayni = ikisi && ikisi.b.sutunlar.length === ikisi.e.sutunlar.length;
  return (
    <>
      <div className="pb-so-karar" data-dogru={d.dogru}>
        <h2>
          <Icon name={d.dogru ? "check" : "warning"} size={18} />
          {g.baslik}
        </h2>
        <p>{g.metin}</p>
        {g.oneri && <p>{g.oneri}</p>}
        {d.dogru && <p>{gorev.aciklama}</p>}
        {d.dogru && props.onSonraki && (
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={props.onSonraki}
          >
            {cev("Sonraki görev")}
          </button>
        )}
      </div>
      {d.hata && props.hataPaneli(d.hata, props.sql)}
      {ikisi && (
        <>
          <SonucTablosu
            ad={cev("Beklenen sonuç")}
            sonuc={ikisi.b}
            farkli={ayni ? esiOlmayan(ikisi.b, ikisi.e) : undefined}
          />
          <SonucTablosu
            ad={cev("Senin sonucun")}
            sonuc={ikisi.e}
            farkli={ayni ? esiOlmayan(ikisi.e, ikisi.b) : undefined}
          />
        </>
      )}
      <p className="pb-demo-note">
        {cev(
          "Değerlendirme sorgunu gerçekten çalıştırır: önce bu veride, sonra satırları değiştirilmiş kopyalarda. Yazım biçimine değil sonuca bakar.",
        )}
      </p>
    </>
  );
}
