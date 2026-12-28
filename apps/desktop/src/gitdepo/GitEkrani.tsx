import { useEffect, useRef, useState } from "react";
import { type Screen, Shell } from "../app/Shell";
import { cev } from "../dil";
import { CATALOG } from "../lessons/catalog";
import { useYardimBaglami } from "../ogretmen/baglam";
import { kayitDeposu } from "../profile/ogrenciKaydi";
import { useProfileState } from "../profile/store";
import { Icon } from "../ui/icons";
import {
  arkadasGonder,
  bosDepo,
  calistir,
  type Depo,
  GIT_KOMUTLARI,
  isle,
  KABUK_KOMUTLARI,
} from "./depo.ts";
import { type Etki, etki } from "./etki.ts";
import {
  GitAlanlari,
  GitCizgesi,
  GitEtkisi,
  ResetKarsilastirma,
} from "./GitGorunum";
import { TerminalSatiri } from "./GitOrnek";
import { type GitGorevi, GOREVLER } from "./gorevler.ts";
import { yardimMetni } from "./komutlar.ts";
import { depoOku, tasinanDepo } from "./tasi.ts";
import "../lessons/dersler.css";
import "./gitdepo.css";

interface Satir {
  n: number;
  komut: string;
  cikti: string[];
  hata: boolean;
  bilgi?: boolean;
}
interface Kayit {
  depo: Depo;
  gorev: string | null;
  biten: string[];
  komutlar: string[];
  /** Dersten depo gelince saklanan kendi deposu (0.9.8). */
  onceki?: { depo: Depo; gorev: string | null } | undefined;
}
const SATIR_EN_COK = 200;
const anahtar = (profil: string) => `git-kayit-${profil}`;
/** 0.9.7 ve öncesinin yeri; yalnız okunur. */
const eskiAnahtar = (profil: string) => `praxbyte.gitlab.${profil}`;
function oku(profil: string): Kayit {
  let k: Partial<Kayit> = {};
  try {
    k = JSON.parse(
      kayitDeposu.getItem(anahtar(profil)) ??
        kayitDeposu.getItem(eskiAnahtar(profil)) ??
        "{}",
    );
  } catch {
    // Bozuk kayıt yok sayılır; laboratuvar boş depoyla açılır.
  }
  const metinler = (l: unknown) =>
    Array.isArray(l) ? l.filter((x): x is string => typeof x === "string") : [];
  const onceki = depoOku(k?.onceki?.depo);
  const temel: Kayit = {
    ...(onceki
      ? { onceki: { depo: onceki, gorev: k.onceki?.gorev ?? null } }
      : {}),
    depo: depoOku(k?.depo) ?? bosDepo(),
    gorev: GOREVLER.some((g) => g.id === k?.gorev) ? (k.gorev ?? null) : null,
    biten: metinler(k?.biten),
    komutlar: metinler(k?.komutlar).slice(-50),
  };
  const tasinan = tasinanDepo();
  if (!tasinan) return temel;
  return {
    ...temel,
    depo: tasinan,
    gorev: null,
    // Arka arkaya gelen ders depoları öğrencinin kendi deposunu silmez.
    onceki:
      temel.onceki ??
      (temel.depo.kurulu || Object.keys(temel.depo.dosyalar).length
        ? { depo: temel.depo, gorev: temel.gorev }
        : undefined),
  };
}
/** Yazarken önerilen komut adları; yalnız ilk iki sözcük tamamlanır. */
function tamamla(metin: string, dosyalar: string[], dallar: string[]): string {
  const p = metin.split(" ");
  const son = p.at(-1) ?? "";
  if (!son) return metin;
  const aday =
    p.length === 1
      ? ["git", ...KABUK_KOMUTLARI]
      : p.length === 2 && p[0] === "git"
        ? GIT_KOMUTLARI
        : [...dallar, ...dosyalar];
  const l = aday.filter((x) => x.startsWith(son));
  return l.length === 1 ? [...p.slice(0, -1), `${l[0]} `].join(" ") : metin;
}

/**
 * Git laboratuvarı (0.9.6). Komutlar yalnız bellekteki sanal depoda çalışır: bilgisayardaki dosyalara, gerçek
 * depolara ve internete ulaşmaz. Davranışı tools/egitim/git-dogrula.mjs gerçek Git ile karşılaştırır.
 */
export default function GitEkrani(props: {
  onNavigate: (s: Screen) => void;
  onDers: (ders: string) => void;
}) {
  const etkin = useProfileState().active?.id ?? "";
  const [profil] = useState(etkin);
  const [ilk] = useState(() => oku(profil));
  const [depo, setDepo] = useState(ilk.depo);
  const [gorevId, setGorev] = useState(ilk.gorev);
  const [biten, setBiten] = useState(ilk.biten);
  const [komutlar, setKomutlar] = useState(ilk.komutlar);
  const [onceki, setOnceki] = useState(ilk.onceki);
  const [satirlar, setSatirlar] = useState<Satir[]>([]);
  const [yazi, setYazi] = useState("");
  const [gez, setGez] = useState(0);
  const [ipucu, setIpucu] = useState(0);
  const [onay, setOnay] = useState<string | null>(null);
  const [acik, setAcik] = useState<string | null>(null);
  const [taslak, setTaslak] = useState("");
  const [arkadasNo, setArkadasNo] = useState(1);
  const [sonEtki, setSonEtki] = useState<{
    komut: string;
    etkiler: Etki[];
  } | null>(null);
  const [resetAcik, setResetAcik] = useState(false);
  const sayac = useRef(0);
  const pencere = useRef<HTMLDivElement>(null);
  const giris = useRef<HTMLInputElement>(null);
  const gorev = GOREVLER.find((g) => g.id === gorevId) ?? null;
  const kosullar = gorev?.kosullar.map(
    ([metin, f]) => [metin, f(depo)] as const,
  );
  const tamam = !!kosullar?.every(([, v]) => v);

  useEffect(() => {
    try {
      kayitDeposu.setItem(
        anahtar(profil),
        JSON.stringify({ depo, gorev: gorevId, biten, komutlar, onceki }),
      );
    } catch {
      // Depo dolu; laboratuvar bellekte çalışmayı sürdürür.
    }
  }, [profil, depo, gorevId, biten, komutlar, onceki]);
  useEffect(() => {
    if (tamam && gorevId)
      setBiten((l) => (l.includes(gorevId) ? l : [...l, gorevId]));
  }, [tamam, gorevId]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: yeni satır gelince pencere sona kayar
  useEffect(() => {
    pencere.current?.scrollTo({ top: pencere.current.scrollHeight });
  }, [satirlar]);
  useYardimBaglami(
    () => ({
      yer: cev("Git laboratuvarı"),
      dil: "git",
      kod: () => komutlar.slice(-12).join("\n"),
      hata: () =>
        satirlar
          .filter((s) => s.hata)
          .at(-1)
          ?.cikti.join("\n") ?? null,
      ipuclari: gorev?.ipuclari,
    }),
    [komutlar, satirlar, gorev],
  );

  const yaz = (s: Omit<Satir, "n">) =>
    setSatirlar((l) =>
      [...l, { ...s, n: sayac.current++ }].slice(-SATIR_EN_COK),
    );
  const calis = (metin: string) => {
    const k = metin.trim();
    if (!k) return;
    setYazi("");
    setGez(0);
    if (k === "clear") return setSatirlar([]);
    if (/^(git )?(help|--help)$/.test(k))
      return yaz({ komut: k, cikti: yardimMetni(), hata: false, bilgi: true });
    const s = calistir(depo, k);
    setDepo(s.depo);
    setSonEtki(s.bilgi ? null : { komut: k, etkiler: etki(depo, s.depo) });
    setKomutlar((l) => [...l.filter((x) => x !== k), k].slice(-50));
    yaz({
      komut: k,
      cikti: s.cikti,
      hata: s.hata,
      ...(s.bilgi ? { bilgi: true } : {}),
    });
    if (acik && s.depo.dosyalar[acik] === undefined) setAcik(null);
    else if (acik) setTaslak(s.depo.dosyalar[acik] ?? "");
  };
  const basla = (g: GitGorevi | null) => {
    setGorev(g?.id ?? null);
    setDepo(g ? isle(g.once) : bosDepo());
    setSatirlar([]);
    setSonEtki(null);
    setIpucu(0);
    setOnay(null);
    setAcik(null);
    giris.current?.focus();
  };
  /** Yapılmış iş varsa önce sorulur; boş depoda sorulmaz. */
  const sec = (id: string) => {
    const g = GOREVLER.find((x) => x.id === id) ?? null;
    // Laboratuvar yeniden açılmış olsa da değişen depo onaysız silinmez.
    const bas = gorev ? isle(gorev.once) : bosDepo();
    if (!tamam && JSON.stringify(bas) !== JSON.stringify(depo)) setOnay(id);
    else basla(g);
  };
  const dosyalar = Object.keys(depo.dosyalar).sort();
  const dallar = [...Object.keys(depo.dallar), ...Object.keys(depo.etiketler)];
  const dosyaYaz = () => {
    if (!acik) return;
    const m = taslak && !taslak.endsWith("\n") ? `${taslak}\n` : taslak;
    setDepo({ ...depo, dosyalar: { ...depo.dosyalar, [acik]: m } });
    setTaslak(m);
    yaz({
      komut: "",
      cikti: [cev("{0} kaydedildi. Git henüz bilmiyor.", acik)],
      hata: false,
      bilgi: true,
    });
  };
  const degisti = acik !== null && taslak !== depo.dosyalar[acik];

  return (
    <Shell
      screen="gitlab"
      trail={[cev("Git laboratuvarı"), ...(gorev ? [gorev.ad] : [])]}
      unsavedFiles={() => []}
      onBack={() => props.onNavigate("labs")}
      onNavigate={props.onNavigate}
      status={
        <span>
          {cev(
            "Bu depo yalnız uygulamanın içindedir. Bilgisayarındaki dosyalara ve gerçek depolara dokunmaz, internete bağlanmaz.",
          )}
        </span>
      }
    >
      <div className="pb-git-lab">
        <aside aria-label={cev("Görevler")}>
          <h2>{cev("Görevler")}</h2>
          <ol className="pb-git-gorevler">
            <li>
              <button
                type="button"
                aria-current={gorev ? undefined : "true"}
                onClick={() => sec("")}
              >
                <b>{cev("Serbest çalışma")}</b>
                <small>{cev("Boş klasörden başla")}</small>
              </button>
            </li>
            {GOREVLER.map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  aria-current={g.id === gorevId ? "true" : undefined}
                  onClick={() => sec(g.id)}
                >
                  <b>{g.ad}</b>
                  {biten.includes(g.id) && (
                    <small>
                      <Icon name="check" size={13} />
                      {cev("Tamamlandı")}
                    </small>
                  )}
                </button>
              </li>
            ))}
          </ol>
          {onceki && (
            <div className="pb-git-onay" role="note">
              <p>{cev("Dersin deposu açık. Kendi depon ayrıca duruyor.")}</p>
              <button
                type="button"
                className="pb-button"
                onClick={() => {
                  setDepo(onceki.depo);
                  setGorev(onceki.gorev);
                  setOnceki(undefined);
                  setSatirlar([]);
                  setSonEtki(null);
                  setAcik(null);
                }}
              >
                {cev("Kendi depona dön")}
              </button>
            </div>
          )}
          {onay !== null && (
            <div className="pb-git-onay" role="alert">
              <p>{cev("Bu depodaki çalışman silinecek. Devam edilsin mi?")}</p>
              <button
                type="button"
                className="pb-button"
                onClick={() =>
                  basla(GOREVLER.find((x) => x.id === onay) ?? null)
                }
              >
                {cev("Sil ve aç")}
              </button>
              <button
                type="button"
                className="pb-button"
                onClick={() => setOnay(null)}
              >
                {cev("Vazgeç")}
              </button>
            </div>
          )}
        </aside>
        <div className="pb-git-orta">
          <h1 className="pb-gizli">{cev("Git laboratuvarı")}</h1>
          {gorev && kosullar && (
            <section
              className="pb-git-gorev"
              aria-label={cev("Görev: {0}", gorev.ad)}
            >
              <h2>{gorev.ad}</h2>
              <p>{gorev.hikaye}</p>
              <ul>
                {kosullar.map(([metin, v]) => (
                  <li key={metin} data-tamam={v || undefined}>
                    <Icon name={v ? "check" : "stop"} size={15} />
                    <span className="pb-gizli">
                      {v ? cev("Tamam:") : cev("Eksik:")}
                    </span>
                    {metin}
                  </li>
                ))}
              </ul>
              <p role="status" className="pb-git-sonuc">
                {tamam ? cev("Görev tamamlandı.") : ""}
              </p>
              {gorev.ipuclari.slice(0, ipucu).map((x) => (
                <p key={x} className="pb-git-ipucu">
                  {x}
                </p>
              ))}
              <div className="pb-git-adim">
                {ipucu < gorev.ipuclari.length && !tamam && (
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => setIpucu(ipucu + 1)}
                  >
                    <Icon name="lightbulb" size={15} />
                    {ipucu ? cev("Bir ipucu daha") : cev("İpucu")}
                  </button>
                )}
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => basla(gorev)}
                >
                  <Icon name="reset" size={15} />
                  {cev("Baştan başla")}
                </button>
                <button
                  type="button"
                  className="pb-metin-dugme"
                  onClick={() => props.onDers(gorev.ders)}
                >
                  {cev(
                    "Dersi aç: {0}",
                    CATALOG.find((l) => l.id === gorev.ders)?.title ?? "",
                  )}
                </button>
              </div>
            </section>
          )}
          <section
            className="pb-git-pencere"
            aria-label={cev("Komut penceresi")}
          >
            <div
              ref={pencere}
              className="pb-git-terminal"
              role="log"
              // biome-ignore lint/a11y/noNoninteractiveTabindex: uzun çıktı klavyeyle kaydırılır
              tabIndex={0}
            >
              {satirlar.length === 0 && (
                <p className="pb-git-bos">
                  {depo.kurulu
                    ? cev(
                        "Önce git status yaz; deponun durumunu ve sıradaki adımı söyler.",
                      )
                    : cev(
                        "Klasör henüz bir Git deposu değil. git init yazarak başla.",
                      )}
                </p>
              )}
              {satirlar.map((s) => (
                <div key={s.n}>
                  {s.komut ? (
                    <TerminalSatiri adim={s.komut} {...s} />
                  ) : (
                    <p className="pb-git-arkadas">{s.cikti.join(" ")}</p>
                  )}
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                calis(yazi);
              }}
            >
              <label htmlFor="pb-git-giris">
                <span aria-hidden="true">$</span>
                <span className="pb-gizli">{cev("Komut")}</span>
              </label>
              <input
                id="pb-git-giris"
                ref={giris}
                value={yazi}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-describedby="pb-git-tuslar"
                onChange={(e) => setYazi(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    const y = Math.max(
                      0,
                      Math.min(
                        komutlar.length,
                        gez + (e.key === "ArrowUp" ? 1 : -1),
                      ),
                    );
                    e.preventDefault();
                    setGez(y);
                    setYazi(y ? (komutlar.at(-y) ?? "") : "");
                  } else if (e.key === "Tab" && !e.shiftKey && yazi.trim()) {
                    const y = tamamla(yazi, dosyalar, dallar);
                    // Tamamlanacak bir şey yoksa Tab her zamanki gibi sonraki öğeye geçer.
                    if (y !== yazi) {
                      e.preventDefault();
                      setYazi(y);
                    }
                  }
                }}
              />
              <button type="submit" className="pb-button pb-button-primary">
                {cev("Çalıştır")}
              </button>
            </form>
            <p id="pb-git-tuslar" className="pb-git-tuslar">
              {cev(
                "Yukarı ok önceki komutu getirir, Tab adı tamamlar. git help yazarak komutları görebilirsin.",
              )}
            </p>
          </section>
          {depo.kurulu && sonEtki && <GitEtkisi {...sonEtki} />}
          {depo.kurulu && <GitCizgesi depo={depo} />}
          {depo.kurulu && <GitAlanlari depo={depo} />}
          {depo.kurulu && (
            <section className="pb-git-reset-kutu">
              <button
                type="button"
                className="pb-button"
                aria-expanded={resetAcik}
                onClick={() => setResetAcik(!resetAcik)}
              >
                {cev("git reset biçimlerini karşılaştır")}
              </button>
              {resetAcik && <ResetKarsilastirma depo={depo} />}
            </section>
          )}
        </div>
        <aside aria-label={cev("Dosyalar")}>
          <h2>{cev("Dosyalar")}</h2>
          {dosyalar.length === 0 && (
            <p className="pb-git-bos">
              {cev("Klasör boş. echo 'Merhaba' > sayfa.txt ile dosya oluştur.")}
            </p>
          )}
          <ul className="pb-git-dosyalar">
            {dosyalar.map((y) => (
              <li key={y}>
                <button
                  type="button"
                  aria-expanded={acik === y}
                  onClick={() => {
                    setAcik(acik === y ? null : y);
                    setTaslak(depo.dosyalar[y] ?? "");
                  }}
                >
                  <Icon name="file" size={15} />
                  {y}
                </button>
              </li>
            ))}
          </ul>
          {acik && (
            <div className="pb-git-dosya">
              <label htmlFor="pb-git-metin">{acik}</label>
              <textarea
                id="pb-git-metin"
                value={taslak}
                rows={10}
                spellCheck={false}
                onChange={(e) => setTaslak(e.target.value)}
              />
              <button
                type="button"
                className="pb-button"
                aria-disabled={!degisti}
                onClick={() => degisti && dosyaYaz()}
              >
                {cev("Dosyayı kaydet")}
              </button>
            </div>
          )}
          <h2>{cev("Uzak depo")}</h2>
          {depo.sunucu && depo.origin ? (
            <>
              <p>
                {cev(
                  "Deniz aynı projede çalışıyor. Onun bir commit göndermesini sağlayıp git pull dene.",
                )}
              </p>
              <button
                type="button"
                className="pb-button"
                onClick={() => {
                  const ad = `deniz-${arkadasNo}.txt`;
                  const mesaj = cev("Deniz'in {0}. notu", arkadasNo);
                  setDepo(arkadasGonder(depo, ad, `${mesaj}\n`, mesaj));
                  setArkadasNo(arkadasNo + 1);
                  yaz({
                    komut: "",
                    cikti: [cev("Deniz uzak depoya gönderdi: “{0}”", mesaj)],
                    hata: false,
                    bilgi: true,
                  });
                }}
              >
                {cev("Deniz bir commit göndersin")}
              </button>
            </>
          ) : (
            <p>
              {cev(
                "Henüz uzak depo yok. Örnek adres: https://github.com/ornek/proje.git",
              )}
            </p>
          )}
        </aside>
      </div>
    </Shell>
  );
}
