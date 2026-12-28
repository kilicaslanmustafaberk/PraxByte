import { useCallback, useEffect, useRef, useState } from "react";
import { CevrimdisiNotu } from "../app/CevrimdisiNotu";
import { hataMetni } from "../app/hataMetni";
import { useLabKisayollari } from "../app/labKisayol";
import { type Screen, Shell } from "../app/Shell";
import { editorViewOptions } from "../app/settings";
import { getSettings } from "../app/settingsStore";
import { cev } from "../dil";
import { loadEditorModule } from "../editor/loadEditor";
import type { CodeEditor, EditorModule, EditorOptions } from "../editor/types";
import { VERITABANLARI } from "../lessons/tsql/veri";
import { useYardimBaglami } from "../ogretmen/baglam";
import { kayitDeposu } from "../profile/ogrenciKaydi";
import { useSonYazim } from "../profile/sonYazim";
import { useProfileState } from "../profile/store";
import { EditorHost } from "../prototype/EditorHost";
import { readSession, readUnsaved, writeSession } from "../session";
import denendi from "../sqlortam/denendi.json";
import {
  type Calisma,
  hataMi,
  type SqlHatasi,
  type TabloBilgisi,
} from "../sqlortam/motor";
import {
  MOTOR_ADI,
  MOTOR_FARKLARI,
  type MotorId,
  MYSQL_KURULUMU,
  SQLSERVER_KURULUMU,
} from "../sqlortam/motorFarklari";
import { SonucTablosu } from "../sqlortam/SonucTablosu";
import * as A from "./api";
import { motorHatasi } from "./hata";
import { kurulumBetigi } from "./kurulum";
import "../lessons/dersler.css";
import "../sqlgorsel/sqlgorsel.css";
import "../sqlortam/sqlortam.css";
import "./motor.css";

const YER = "praxbyte.sqlmotor";
/** Motor farkı örneklerinin geçici alanı; her örnek temiz tabloyla başlar. */
const FARK = "fark";
/** Boş başlayan, öğrencinin kendi alanı. */
const KENDI = "kendi";
/** Önceki sürümlerin bütün profillerde ortak kullandığı veritabanı; sıfırlanmaz. */
const ONCEKI = "onceki";
const DENENDI = denendi as Partial<
  Record<MotorId, { surum: string; konular: string[] }>
>;
const ILK: Record<A.GercekMotor, string> = {
  mysql:
    "-- Ctrl+Enter ile çalıştır. Birden çok komut yazabilirsin.\nSELECT * FROM Ogrenci LIMIT 5;\n",
  sqlserver:
    "-- Ctrl+Enter ile çalıştır. GO satırı betiği bölümlere ayırır.\nSELECT TOP (5) * FROM Ogrenci;\n",
};
interface Sakli {
  motor: A.GercekMotor;
  vt: string;
  kod: Partial<Record<A.GercekMotor, string>>;
  gecmis: { motor: A.GercekMotor; betik: string; hata: boolean }[];
}
const mb = (n: number) => `${Math.round(n / 1048576)} MB`;
const sqlHatasi = (e: unknown): SqlHatasi =>
  hataMi(e)
    ? e
    : { kod: "oturum", ileti: hataMetni(e), satir: null, sutun: null };

/** Gerçek MySQL ve SQL Server ile çalışma ekranı (0.9.7). Sunucu yalnız bu ekran açıkken ve istenince çalışır. */
/** Önceki oturumda yazılan sorgular; bozuk kayıt yok sayılır. */
function kayitliSorgu(yer: string): Sakli | null {
  try {
    const k = JSON.parse(kayitDeposu.getItem(yer) ?? "null");
    const m = ["mysql", "sqlserver"].includes(k?.motor) ? k.motor : null;
    if (!m || typeof k.vt !== "string" || typeof k.kod !== "object")
      return null;
    return { motor: m, vt: k.vt, kod: k.kod ?? {}, gecmis: [] };
  } catch {
    return null;
  }
}
export default function MotorEkrani(props: {
  onNavigate: (s: Screen) => void;
  onDers: (id: string) => void;
  onSqlite: () => void;
}) {
  const etkin = useProfileState().active?.id ?? "";
  const [kayit] = useState(`sql-kayit-${etkin}/motor`);
  const [s, setS] = useState<Sakli>(
    () =>
      readSession<Sakli>(YER) ??
      kayitliSorgu(kayit) ?? {
        motor: "mysql",
        vt: "PraxUniversite",
        kod: {},
        gecmis: [],
      },
  );
  const { motor, vt } = s;
  const sRef = useRef(s);
  sRef.current = s;
  const guncelle = useCallback(
    (y: Partial<Sakli>) => {
      const n = { ...sRef.current, ...y };
      sRef.current = n;
      writeSession(YER, n);
      try {
        kayitDeposu.setItem(kayit, JSON.stringify({ ...n, gecmis: [] }));
      } catch {
        // Yerel depo doluysa sorgu yalnız bu oturumda durur.
      }
      setS(n);
    },
    [kayit],
  );
  const [durum, setDurum] = useState<A.MotorDurumu | null>(null);
  const [is, setIs] = useState<"" | "aciliyor" | "calisiyor">("");
  const [surum, setSurum] = useState<string | null>(null);
  const [tablolar, setTablolar] = useState<TabloBilgisi[]>([]);
  const [calisma, setCalisma] = useState<Calisma | null>(null);
  const [hata, setHata] = useState<SqlHatasi | null>(null);
  const [indirHatasi, setIndirHatasi] = useState<string | null>(null);
  const [onay, setOnay] = useState<
    "" | "indir" | "kaldir" | "sifirla" | { yedekten: A.MotorYedegi }
  >("");
  const [veriDe, setVeriDe] = useState(false);
  const [onceki, setOnceki] = useState(false);
  const [yedek, setYedek] = useState<{
    klasor: string;
    l: A.MotorYedegi[];
  } | null>(null);
  const [duyuru, setDuyuru] = useState("");
  const [sekme, setSekme] = useState<"sonuc" | "farklar" | "gecmis">("sonuc");
  const [konu, setKonu] = useState(MOTOR_FARKLARI[0]?.id ?? "");
  const [module, setModule] = useState<EditorModule | null>(null);
  const [editorHatasi, setEditorHatasi] = useState<string | null>(null);
  const editor = useRef<CodeEditor | null>(null);
  const kodZamani = useRef(0);
  const koduYaz = () => {
    window.clearTimeout(kodZamani.current);
    const kod = editor.current?.getValue();
    const { motor: m, kod: eski } = sRef.current;
    if (kod !== undefined && kod !== (eski[m] ?? ILK[m]))
      guncelle({ kod: { ...eski, [m]: kod } });
  };
  const koduYazRef = useRef(koduYaz);
  koduYazRef.current = koduYaz;
  useSonYazim(koduYaz);

  const oku = useCallback(() => {
    void A.motorDurumu().then(setDurum, () => setDurum(null));
  }, []);
  useEffect(() => {
    oku();
    loadEditorModule("codemirror").then(setModule, (e) =>
      setEditorHatasi(hataMetni(e)),
    );
    // Ekrandan çıkınca sunucu kapanır; arkada süreç kalmaz.
    return () => {
      void A.motorKapat("mysql").catch(() => {});
      void A.motorKapat("sqlserver").catch(() => {});
    };
  }, [oku]);
  const iniyor =
    durum?.indirme?.durum === "iniyor" ||
    durum?.indirme?.durum === "denetleniyor";
  useEffect(() => {
    if (!iniyor) return;
    const z = setInterval(oku, 500);
    return () => clearInterval(z);
  }, [iniyor, oku]);

  const ac = async (vtKimlik: string, kip: A.AcmaKipi = "ac") => {
    guncelle({ vt: vtKimlik });
    setOnay("");
    setDuyuru("");
    setIs("aciliyor");
    setHata(null);
    setCalisma(null);
    try {
      const a = await A.motorAc(
        motor,
        vtKimlik,
        vtKimlik === FARK
          ? motor === "mysql"
            ? MYSQL_KURULUMU
            : SQLSERVER_KURULUMU
          : kurulumBetigi(vtKimlik, motor),
        kip,
      );
      setSurum(a.surum);
      setTablolar(a.tablolar);
      setOnceki(a.onceki);
      if (kip !== "ac")
        setDuyuru(
          kip === "sifirla"
            ? cev("Çalışma alanı sıfırlandı. Önceki hâli yedeklerde duruyor.")
            : cev("Yedek geri yüklendi. Önceki hâli de yedeklendi."),
        );
      yedekleriOku(vtKimlik);
      return true;
    } catch (e) {
      setHata(sqlHatasi(e));
      return false;
    } finally {
      setIs("");
      oku();
    }
  };
  const yedekleriOku = (alan: string) => {
    if (alan === FARK) return setYedek(null);
    void A.motorYedekler(motor, alan).then(
      ([klasor, l]) => setYedek({ klasor, l }),
      () => setYedek(null),
    );
  };
  const yedekle = async () => {
    setIs("aciliyor");
    setDuyuru("");
    setHata(null);
    try {
      const l = await A.motorYedekle(motor, vt);
      setYedek((y) => (y ? { ...y, l } : y));
      setDuyuru(cev("Yedek hazır. En yeni yedek listenin başında."));
    } catch (e) {
      setHata(sqlHatasi(e));
    } finally {
      setIs("");
    }
  };
  const calistir = async (hazir?: string) => {
    if (is || !surum) return;
    await yurut(hazir);
  };
  /** Motorun açık olduğu bilinirken betiği çalıştırır; düğme denetimleri çağıranındır. */
  const yurut = async (hazir?: string) => {
    const betik =
      hazir ??
      (editor.current?.getSelectedText().trim()
        ? editor.current.getSelectedText()
        : (editor.current?.getValue() ?? ""));
    if (!betik.trim()) return;
    setIs("calisiyor");
    setSekme("sonuc");
    setHata(null);
    try {
      const c = await A.motorCalistir(motor, betik);
      setCalisma(c);
      setHata(c.hata);
      if (c.tablolar.length || c.hata?.kod !== "oturum")
        setTablolar(c.tablolar);
      guncelle({
        kod: { ...sRef.current.kod, [motor]: editor.current?.getValue() ?? "" },
        gecmis: [
          { motor, betik, hata: !!c.hata },
          ...sRef.current.gecmis.filter((g) => g.betik !== betik),
        ].slice(0, 30),
      });
    } catch (e) {
      setCalisma(null);
      setHata(sqlHatasi(e));
    } finally {
      setIs("");
    }
  };
  useLabKisayollari({ calistir: () => void calistir() });
  const calistirRef = useRef(calistir);
  calistirRef.current = calistir;
  const kapat = async () => {
    await A.motorKapat(motor).catch(() => {});
    setSurum(null);
    setTablolar([]);
    setCalisma(null);
    oku();
  };
  const motorSec = async (m: A.GercekMotor) => {
    if (m === motor || is) return;
    const kod = { ...s.kod, [motor]: editor.current?.getValue() ?? "" };
    if (surum) await kapat();
    guncelle({ motor: m, kod });
    editor.current?.setValue(kod[m] ?? ILK[m]);
    setHata(null);
    setCalisma(null);
  };
  const indir = async () => {
    setOnay("");
    setIndirHatasi(null);
    const p = A.motorIndir();
    setTimeout(oku, 200);
    try {
      await p;
    } catch (e) {
      if ((e as { kod?: string }).kod !== "durdu")
        setIndirHatasi((e as { ileti?: string }).ileti ?? hataMetni(e));
    }
    oku();
  };
  const kaldir = async () => {
    setOnay("");
    setSurum(null);
    setTablolar([]);
    await A.motorKaldir(veriDe).catch((e) =>
      setIndirHatasi((e as { ileti?: string }).ileti ?? hataMetni(e)),
    );
    oku();
  };

  const aciklama = hata ? motorHatasi(hata, motor) : null;
  const fark = MOTOR_FARKLARI.find((f) => f.id === konu) ?? MOTOR_FARKLARI[0];
  useYardimBaglami(
    () => ({
      yer: YER,
      dil: "tsql",
      kod: () => editor.current?.getValue() ?? "",
      satir: () => editor.current?.getCursor().line ?? 1,
      secim: () => editor.current?.getSelectedText() ?? "",
      hata: () => (hata ? `${MOTOR_ADI[motor]}: ${hata.ileti}` : null),
      hataSatiri: () => hata?.satir,
      olgu: () =>
        aciklama
          ? {
              neden: `${aciklama.neden} ${aciklama.oneri}`,
              ders: aciklama.ders,
            }
          : null,
    }),
    [hata, motor],
  );
  const secenekler = useCallback(
    (): EditorOptions => ({
      value: sRef.current.kod[sRef.current.motor] ?? ILK[sRef.current.motor],
      language: "sql",
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: false,
      ariaLabel: cev("SQL editörü"),
    }),
    [],
  );
  const kur = durum?.[motor] ?? "yok";
  const yarim = durum?.indirme;
  const denenen = (m: MotorId) =>
    m === "sqlite" || !!DENENDI[m]?.konular.includes(fark?.id ?? "");

  return (
    <Shell
      screen="sqlmotor"
      trail={[cev("Gerçek veritabanı laboratuvarı"), MOTOR_ADI[motor]]}
      unsavedFiles={readUnsaved}
      onNavigate={props.onNavigate}
      status={
        <span>
          {cev(
            "Yalnız bu bilgisayarda çalışır. Var olan veritabanlarına bağlanmaz.",
          )}
        </span>
      }
    >
      <div className="pb-mot">
        <aside className="pb-mot-sol">
          <h1>{cev("Gerçek veritabanı")}</h1>
          <fieldset className="pb-mot-motor">
            <legend>{cev("Motor")}</legend>
            {(["mysql", "sqlserver"] as const).map((m) => (
              <label key={m}>
                <input
                  type="radio"
                  name="motor"
                  checked={motor === m}
                  disabled={!!is}
                  onChange={() => void motorSec(m)}
                />
                <span>
                  <strong>{MOTOR_ADI[m]}</strong>
                  <small>
                    {durum?.[m] === "acik"
                      ? cev("çalışıyor")
                      : durum?.[m] === "kapali"
                        ? cev("kurulu, kapalı")
                        : cev("kurulu değil")}
                  </small>
                </span>
              </label>
            ))}
            <button
              type="button"
              className="pb-metin-dugme"
              onClick={props.onSqlite}
            >
              {cev("SQLite çalışma alanına geç")}
            </button>
          </fieldset>
          {surum && (
            <>
              <h2>{cev("Çalışma alanı")}</h2>
              <select
                className="pb-input"
                aria-label={cev("Çalışma alanı")}
                value={vt}
                disabled={!!is}
                onChange={(e) => void ac(e.target.value)}
              >
                <option value={KENDI}>{cev("Kendi veritabanım")}</option>
                {VERITABANLARI.map((v) => (
                  <option key={v.kimlik} value={v.kimlik}>
                    {v.ad}
                  </option>
                ))}
                <option value={FARK}>{cev("Motor farkları (geçici)")}</option>
                {onceki && (
                  <option value={ONCEKI}>
                    {cev("Önceki sürümün veritabanı")}
                  </option>
                )}
              </select>
              <p className="pb-so-ozet">
                {vt === FARK
                  ? cev(
                      "Bu alan geçicidir: her açılışta ve her “Bu yazımı çalıştır” seçiminde baştan kurulur.",
                    )
                  : vt === ONCEKI
                    ? cev(
                        "Eski sürümlerde bütün profillerin ortak kullandığı veritabanı. PraxByte onu silmez ve sıfırlamaz.",
                      )
                    : cev(
                        "Tabloların ve verilerin bu profilde kalıcıdır; motor ya da uygulama kapanınca silinmez.",
                      )}
              </p>
              {vt !== FARK && vt !== ONCEKI && (
                <button
                  type="button"
                  className="pb-button"
                  disabled={!!is}
                  onClick={() => setOnay("sifirla")}
                >
                  {cev("Sıfırla…")}
                </button>
              )}
              {vt !== FARK && (
                <button
                  type="button"
                  className="pb-button"
                  disabled={!!is}
                  onClick={() => void yedekle()}
                >
                  {cev("Yedek al")}
                </button>
              )}
              {yedek && yedek.l.length > 0 && vt !== FARK && (
                <details>
                  <summary>{cev("Yedekler ({0})", yedek.l.length)}</summary>
                  <ul className="pb-mot-yedek">
                    {yedek.l.map((y) => (
                      <li key={y.ad}>
                        <span>
                          {new Date(y.zaman * 1000).toLocaleString(
                            document.documentElement.lang || "tr",
                          )}{" "}
                          <small>{Math.ceil(y.boyut / 1024)} KB</small>
                        </span>
                        {vt !== ONCEKI && (
                          <button
                            type="button"
                            className="pb-button"
                            disabled={!!is}
                            onClick={() => setOnay({ yedekten: y })}
                          >
                            {cev("Geri yükle…")}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                  <p className="pb-so-ozet">
                    {cev("Klasör:")} <code>{yedek.klasor}</code>
                  </p>
                </details>
              )}
              <h2>{cev("Tablolar")}</h2>
              <div className="pb-mot-tablolar">
                {tablolar.map((t) => (
                  <details key={t.ad}>
                    <summary>
                      {t.ad}
                      {t.gorunum && <small> {cev("görünüm")}</small>}
                    </summary>
                    <ul>
                      {t.sutunlar.map((c) => (
                        <li key={c.ad}>
                          <span>
                            {c.ad}{" "}
                            {c.birincil && (
                              <abbr title={cev("Birincil anahtar")}>PK</abbr>
                            )}
                          </span>
                          <small>
                            {c.tur}
                            {c.bosOlabilir ? "" : " NOT NULL"}
                          </small>
                          {c.hedef && (
                            <small>
                              {cev("bağlı: {0}.{1}", c.hedef[0], c.hedef[1])}
                            </small>
                          )}
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </>
          )}
        </aside>
        <section className="pb-mot-orta">
          <div className="pb-mot-durum" role="status">
            {surum ? (
              <>
                <p>
                  <strong>{surum}</strong>{" "}
                  {motor === "mysql" && durum?.mysqlPort
                    ? cev(
                        "çalışıyor. Adres: 127.0.0.1:{0}, yalnız bu uygulama bağlanır.",
                        durum.mysqlPort,
                      )
                    : cev("çalışıyor.")}
                </p>
                <button
                  type="button"
                  className="pb-button"
                  disabled={!!is}
                  onClick={() => void kapat()}
                >
                  {cev("Motoru kapat")}
                </button>
              </>
            ) : kur !== "yok" ? (
              <>
                <p>
                  {is === "aciliyor"
                    ? cev(
                        "Motor başlatılıyor. İlk açılışta veri klasörü hazırlandığı için on saniye kadar sürebilir.",
                      )
                    : cev(
                        "{0} kurulu ve kapalı. Başlatınca çalışma alanın kaldığı yerden açılır; ilk seferde örnek tablolar kurulur.",
                        motor === "mysql"
                          ? `MySQL ${durum?.mysqlSurum}`
                          : `SQL Server ${durum?.sqlserverSurum ?? ""}`,
                      )}
                </p>
                <button
                  type="button"
                  className="pb-button pb-button-primary"
                  disabled={!!is}
                  onClick={() => void ac(vt)}
                >
                  {cev("Motoru başlat")}
                </button>
                {motor === "mysql" && !is && (
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => {
                      setVeriDe(false);
                      setOnay("kaldir");
                    }}
                  >
                    {cev("Kaldır…")}
                  </button>
                )}
              </>
            ) : motor === "mysql" ? (
              iniyor && yarim ? (
                <>
                  <p>
                    {yarim.durum === "denetleniyor"
                      ? cev("Dosya denetleniyor ve açılıyor")
                      : cev(
                          "İniyor: {0} / {1}",
                          mb(yarim.inen),
                          mb(yarim.toplam),
                        )}
                  </p>
                  <progress max={yarim.toplam} value={yarim.inen} />
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => void A.motorIndirmeDurdur().then(oku)}
                  >
                    {cev("Durdur")}
                  </button>
                </>
              ) : (
                <>
                  <p>
                    {cev(
                      "MySQL Community Server ücretsizdir ve isteğe bağlıdır. PraxByte onu kendi klasörüne açar; Windows hizmeti kurmaz, yönetici izni istemez.",
                    )}
                  </p>
                  <button
                    type="button"
                    className="pb-button pb-button-primary"
                    disabled={!durum}
                    onClick={() => setOnay("indir")}
                  >
                    {yarim?.durum === "durdu"
                      ? cev("İndirmeyi sürdür…")
                      : cev("MySQL’i indir…")}
                  </button>
                </>
              )
            ) : (
              <div>
                <p>
                  {cev(
                    "SQL Server bu bilgisayarda kurulu değil. Microsoft’un ücretsiz LocalDB sürümü yönetici izni ve lisans onayı istediği için kurulumu PraxByte yapmaz; kendin kurduktan sonra bu ekran onu tanır.",
                  )}
                </p>
                <ol>
                  <li>
                    {cev(
                      "Microsoft’un SQL Server Express sayfasını aç: microsoft.com/sql-server/sql-server-downloads",
                    )}
                  </li>
                  <li>
                    {cev(
                      "Express sürümünü indir, kurulum türü olarak “Medyayı indir” ve ardından LocalDB seç.",
                    )}
                  </li>
                  <li>
                    {cev(
                      "SqlLocalDB.msi dosyasını kur, lisansı oku ve onayla.",
                    )}
                  </li>
                </ol>
                <p>{cev("Son denetimin sonucu:")}</p>
                <ul>
                  <li>
                    {durum?.sqlserverKlasor
                      ? cev(
                          "Bilgisayarda bir SQL Server parçası var, ama LocalDB bulunamadı. Kurulumda LocalDB’yi seçtiğinden emin ol.",
                        )
                      : cev(
                          "Bilgisayarda SQL Server ya da LocalDB bulunamadı.",
                        )}
                  </li>
                  <li>
                    {durum?.sqlserverSurucu
                      ? cev(
                          "Windows’un SQL Server bağlantı sürücüsü yerinde; LocalDB’den başka bir şey kurman gerekmez.",
                        )
                      : cev(
                          "Windows’un SQL Server bağlantı sürücüsü bulunamadı. LocalDB kurulsa da PraxByte ona bağlanamaz.",
                        )}
                  </li>
                </ul>
                <button type="button" className="pb-button" onClick={oku}>
                  {cev("Yeniden denetle")}
                </button>
              </div>
            )}
          </div>
          {indirHatasi && <p role="alert">{indirHatasi}</p>}
          <p role="status">{duyuru}</p>
          {onay && (
            <div className="pb-mot-onay" role="alert">
              <p>
                {onay === "indir"
                  ? cev(
                      "Oracle’ın sunucusundan {0} indirilecek ve dosyanın özeti denetlenecek. Açılınca diskte yaklaşık 260 MB yer tutar. MySQL, GPL sürüm 2 lisansıyla dağıtılır.",
                      mb(durum?.mysqlBoyut ?? 0),
                    )
                  : onay === "kaldir"
                    ? cev(
                        "MySQL programı silinecek. Tabloların ve yedeklerin durur; MySQL’i yeniden kurunca kullanılır. Derslerin, notların ve SQLite çalışmaların etkilenmez.",
                      )
                    : onay === "sifirla"
                      ? cev(
                          "Bu çalışma alanındaki bütün tablolar silinip başlangıç hâli kurulacak. Önce yedek alınır; yedek alınamazsa hiçbir şey silinmez. Tamamlanmamış işlem yedeğe girmez.",
                        )
                      : cev(
                          "Çalışma alanı {0} tarihli yedeğe dönecek. Şimdiki hâli önce yedeklenir; yedek alınamazsa hiçbir şey değişmez.",
                          new Date(onay.yedekten.zaman * 1000).toLocaleString(
                            document.documentElement.lang || "tr",
                          ),
                        )}
              </p>
              {onay === "kaldir" && (
                <label>
                  <input
                    type="checkbox"
                    checked={veriDe}
                    onChange={(e) => setVeriDe(e.target.checked)}
                  />{" "}
                  {cev(
                    "Bütün profillerin MySQL tablolarını ve yedeklerini de sil. Bu geri alınamaz.",
                  )}
                </label>
              )}
              {onay === "indir" && <CevrimdisiNotu />}
              <button
                type="button"
                className="pb-button pb-button-primary"
                onClick={() =>
                  void (onay === "indir"
                    ? indir()
                    : onay === "kaldir"
                      ? kaldir()
                      : ac(
                          vt,
                          onay === "sifirla"
                            ? "sifirla"
                            : { yedekten: onay.yedekten.ad },
                        ))
                }
              >
                {onay === "indir"
                  ? cev("İndir")
                  : onay === "kaldir"
                    ? cev("MySQL’i kaldır")
                    : onay === "sifirla"
                      ? cev("Yedekle ve sıfırla")
                      : cev("Yedekle ve geri yükle")}
              </button>
              <button
                type="button"
                className="pb-button"
                onClick={() => setOnay("")}
              >
                {cev("Vazgeç")}
              </button>
            </div>
          )}
          <div className="pb-ex-actions">
            {is === "calisiyor" ? (
              <button
                type="button"
                className="pb-button pb-button-primary"
                onClick={() => void A.motorIptal()}
              >
                {cev("Durdur")}
              </button>
            ) : (
              <button
                type="button"
                className="pb-button pb-button-primary"
                disabled={!surum || !!is}
                onClick={() => void calistir()}
              >
                {cev("Çalıştır")}
              </button>
            )}
            <span className="pb-so-ozet">
              {cev("Seçili metin varsa yalnız o bölüm çalışır.")}
            </span>
          </div>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: kısayol editörün içindeyken geçerlidir */}
          <div
            className="pb-so-editor"
            onKeyDownCapture={(e) => {
              if (e.key !== "Enter" || !e.ctrlKey) return;
              e.preventDefault();
              e.stopPropagation();
              void calistirRef.current();
            }}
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
        </section>
        <section className="pb-mot-sag">
          <div
            className="pb-sg-sekme"
            role="tablist"
            aria-label={cev("Sonuçlar")}
          >
            {(
              [
                ["sonuc", cev("Sonuç")],
                ["farklar", cev("Motor farkları")],
                ["gecmis", cev("Geçmiş")],
              ] as const
            ).map(([k, ad]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={sekme === k}
                className="pb-button"
                onClick={() => setSekme(k)}
              >
                {ad}
              </button>
            ))}
          </div>
          {sekme === "sonuc" && (
            <div aria-live="polite">
              {is === "calisiyor" && <p>{cev("Sorgu çalışıyor")}</p>}
              {hata && aciklama && (
                <section className="pb-so-hata">
                  <h2>
                    {aciklama.ad}
                    {hata.satir && (
                      <button
                        type="button"
                        className="pb-button"
                        onClick={() => {
                          editor.current?.revealLine(hata.satir ?? 1);
                          editor.current?.focus();
                        }}
                      >
                        {cev("{0}. satıra git", hata.satir)}
                      </button>
                    )}
                  </h2>
                  <p>{aciklama.neden}</p>
                  <p>{aciklama.oneri}</p>
                  {aciklama.ders && (
                    <p>
                      <button
                        type="button"
                        className="pb-metin-dugme"
                        onClick={() => props.onDers(aciklama.ders as string)}
                      >
                        {cev("Bu konunun dersini aç")}
                      </button>
                    </p>
                  )}
                  {hata.kod === "sql" && (
                    <p className="pb-so-ozgun">
                      {cev("{0} iletisi", MOTOR_ADI[motor])}:{" "}
                      <code>{hata.ileti}</code>
                    </p>
                  )}
                </section>
              )}
              {calisma?.ifadeler.map((i, n) => (
                <section
                  // biome-ignore lint/suspicious/noArrayIndexKey: ifadeler sabit sırada
                  key={n}
                  className="pb-so-ifade"
                >
                  {i.sonuc ? (
                    <SonucTablosu
                      ad={cev("{0}. satırdaki sorgu", i.satir)}
                      sonuc={i.sonuc}
                      duzenlenebilir
                    />
                  ) : (
                    <p className="pb-so-komut">
                      <code>{i.metin.split("\n")[0]}</code>{" "}
                      {cev("çalıştı, {0} satır etkilendi", i.etkilenen ?? 0)}
                    </p>
                  )}
                </section>
              ))}
              {calisma && (
                <p className="pb-so-ozet">
                  {cev("{0} ms sürdü.", calisma.sureMs)}{" "}
                  {calisma.islemAcik &&
                    cev(
                      "Açık bir işlem var: COMMIT ile kaydet ya da ROLLBACK ile geri al. Ekrandan çıkarsan kaydedilmeyen değişiklikler geri alınır.",
                    )}
                </p>
              )}
              {!calisma && !hata && !is && (
                <p className="pb-so-ozet">
                  {surum
                    ? cev("Sorgunu yaz ve çalıştır; sonuç burada görünür.")
                    : cev("Önce motoru başlat.")}
                </p>
              )}
            </div>
          )}
          {sekme === "farklar" && fark && (
            <div>
              <label className="pb-mot-konu">
                {cev("Konu")}
                <select
                  className="pb-input"
                  value={fark.id}
                  onChange={(e) => setKonu(e.target.value)}
                >
                  {MOTOR_FARKLARI.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.ad}
                    </option>
                  ))}
                </select>
              </label>
              <p>{fark.aciklama}</p>
              {(["sqlite", "sqlserver", "mysql"] as const).map((m) => (
                <section key={m} className="pb-so-motor">
                  <h3>{MOTOR_ADI[m]}</h3>
                  <pre className="pb-code">
                    <code>{fark.yazim[m]}</code>
                  </pre>
                  <p className="pb-so-ozet">
                    {denenen(m)
                      ? cev(
                          "Gerçek {0} üzerinde çalıştırıldı.",
                          m === "sqlite" ? "SQLite" : (DENENDI[m]?.surum ?? ""),
                        )
                      : cev(
                          "Üreticinin belgesine göre yazıldı, henüz çalıştırılmadı.",
                        )}
                  </p>
                  {m === motor && surum && (
                    <button
                      type="button"
                      className="pb-button"
                      disabled={!!is}
                      onClick={async () => {
                        // Editördeki betik kaybolmasın: örnek açılmadan önce geçmişe eklenir.
                        const eski = editor.current?.getValue().trim() ?? "";
                        if (eski && eski !== fark.yazim[m].trim())
                          guncelle({
                            gecmis: [
                              { motor, betik: eski, hata: false },
                              ...sRef.current.gecmis.filter(
                                (g) => g.betik !== eski,
                              ),
                            ].slice(0, 30),
                          });
                        editor.current?.setValue(fark.yazim[m]);
                        // Örnek kendi tablolarıyla çalışır; açık veritabanı ne olursa olsun önce onlar kurulur.
                        if (await ac(FARK)) await yurut(fark.yazim[m]);
                      }}
                    >
                      {cev("Bu yazımı çalıştır")}
                    </button>
                  )}
                </section>
              ))}
              <p>
                <strong>{cev("Dikkat:")}</strong> {fark.tuzak}
              </p>
            </div>
          )}
          {sekme === "gecmis" && (
            <ul className="pb-so-liste">
              {s.gecmis
                .filter((g) => g.motor === motor)
                .map((g) => (
                  <li key={g.betik}>
                    <pre>{g.betik}</pre>
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() => editor.current?.setValue(g.betik)}
                    >
                      {cev("Editöre al")}
                    </button>{" "}
                    {g.hata && <small>{cev("hata verdi")}</small>}
                  </li>
                ))}
              {!s.gecmis.some((g) => g.motor === motor) && (
                <li>{cev("Çalıştırdığın betikler burada listelenir.")}</li>
              )}
            </ul>
          )}
        </section>
      </div>
    </Shell>
  );
}
