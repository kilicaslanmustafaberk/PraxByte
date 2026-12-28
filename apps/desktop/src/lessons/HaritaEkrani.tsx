import { type PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { type Screen, Shell } from "../app/Shell";
import { cev } from "../dil";
import { useProfileState } from "../profile/store";
import { readSession, readUnsaved, removeSession } from "../session";
import { Icon } from "../ui/icons";
import type { LessonMeta } from "./catalog";
import { DurumSimgesi } from "./DersListesi";
import { sonEgitim } from "./egitimDurumu";
import { EGITIMLER, type Laboratuvar } from "./egitimler";
import {
  eksikOnDersler,
  haritaYukle,
  kullananlar,
  type OnBilgi,
} from "./harita";
import { DURUM_ADI, DurakIsareti, MetroHarita } from "./MetroHarita";
import {
  benzerler,
  DURAKLAR,
  type Durak,
  type DurumSuzgeci,
  durakSayisi,
  HATLAR,
  type HaritaDurumu,
  haritaDurumu,
  hatKomsulari,
  suzgeceUyar,
  TUVAL,
  yer,
} from "./metro";
import { type Kullanim, kullanimYukle } from "./OgrenmeHaritasi";
import { useOgrenme } from "./ogrenme";
import { saatDakika } from "./sureMetni";
import { durakOzeti, useSure } from "./useSure";
import "./dersler.css";
import "./haritaEkrani.css";

const BUTUN = { x: 0, y: 0, en: TUVAL.en, boy: TUVAL.boy };
type Kutu = typeof BUTUN;
const ENAZ = 420;

function yakinlastir(k: Kutu, oran: number, ox = 0.5, oy = 0.5): Kutu {
  const en = Math.min(TUVAL.en, Math.max(ENAZ, k.en * oran));
  const boy = (en * TUVAL.boy) / TUVAL.en;
  return sinirla({
    x: k.x + (k.en - en) * ox,
    y: k.y + (k.boy - boy) * oy,
    en,
    boy,
  });
}
const sinirla = (k: Kutu): Kutu => ({
  ...k,
  x: Math.min(TUVAL.en - k.en, Math.max(0, k.x)),
  y: Math.min(TUVAL.boy - k.boy, Math.max(0, k.y)),
});
const kucuk = (s: string) => s.toLocaleLowerCase("tr");

/** Bütün eğitimlerin öğrenme haritası (0.9.7). */
export default function HaritaEkrani(props: {
  onNavigate: (s: Screen) => void;
  onDers: (id: string) => void;
  onLab: (l: Laboratuvar) => void;
  onIs: (tur: Kullanim["tur"], egitim: string, id: string) => void;
}) {
  const { session } = useProfileState();
  const { durum: kayit, hata } = useOgrenme(session ?? null);
  const etkin = sonEgitim(EGITIMLER, kayit);
  const h = useMemo(() => haritaDurumu(kayit, etkin), [kayit, etkin]);
  const [kimlik, setKimlik] = useGecmisState("harita-durak", () => {
    const istek = readSession<string>("praxbyte.harita-durak") ?? "";
    removeSession("praxbyte.harita-durak");
    return istek;
  });
  const [suzgec, setSuzgec] = useState<ReadonlySet<string>>(new Set());
  const [goster, setGoster] = useState<DurumSuzgeci>("hepsi");
  const sure = useSure();
  const [ara, setAra] = useState("");
  const [liste, setListe] = useGecmisState("harita-liste", false);
  const [kutu, setKutu] = useState<Kutu>(BUTUN);
  const [on, setOn] = useState<OnBilgi>({});
  const [isler, setIsler] = useState<(Kullanim & { egitim: string })[]>([]);
  const secili =
    DURAKLAR.find((d) => d.id === kimlik) ??
    h.burada ??
    HATLAR.find((x) => x.egitim.id === "cpp")?.duraklar[0] ??
    null;
  useEffect(() => {
    haritaYukle().then(setOn, () => {});
  }, []);
  const egitimler = secili?.icerik.map((i) => i.egitim.id).join(" ") ?? "";
  useEffect(() => {
    let canli = true;
    setIsler([]);
    for (const e of egitimler.split(" "))
      kullanimYukle(e).then(
        (l) =>
          canli &&
          setIsler((o) => [...o, ...l.map((x) => ({ ...x, egitim: e }))]),
        () => {},
      );
    return () => {
      canli = false;
    };
  }, [egitimler]);

  const git = (d: Durak, yaklas = false) => {
    setKimlik(d.id);
    const p = yer(d);
    setKutu((k) => {
      const en = yaklas ? Math.min(k.en, 900) : k.en;
      const boy = (en * TUVAL.boy) / TUVAL.en;
      const icinde =
        p.x > k.x + 40 &&
        p.x < k.x + k.en - 40 &&
        p.y > k.y + 40 &&
        p.y < k.y + k.boy - 40;
      return icinde && !yaklas
        ? k
        : sinirla({ x: p.x - en / 2, y: p.y - boy / 2, en, boy });
    });
  };

  // Dar pencerede bütün harita okunmayacak kadar küçülür; önce bulunulan yer açılır.
  const [yerlesti, setYerlesti] = useState(false);
  if (!yerlesti && kayit && secili) {
    setYerlesti(true);
    if (window.innerWidth < 1700) {
      const en = Math.max(700, Math.min(TUVAL.en, window.innerWidth * 0.85));
      const boy = (en * TUVAL.boy) / TUVAL.en;
      const p = yer(secili);
      setKutu(sinirla({ x: p.x - en / 2, y: p.y - boy / 2, en, boy }));
    }
  }

  const alan = useRef<HTMLDivElement>(null);
  // React tekerlek dinleyicisi sayfayı durduramaz; yakınlaştırma yalnız Ctrl ile olur.
  useEffect(() => {
    const el = alan.current;
    if (!el || liste) return;
    const tekerlek = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      setKutu((k) =>
        yakinlastir(
          k,
          e.deltaY > 0 ? 1.15 : 0.87,
          (e.clientX - r.left) / r.width,
          (e.clientY - r.top) / r.height,
        ),
      );
    };
    el.addEventListener("wheel", tekerlek, { passive: false });
    return () => el.removeEventListener("wheel", tekerlek);
  }, [liste]);
  const surukle = useRef<{
    x: number;
    y: number;
    k: Kutu;
    oldu: boolean;
  } | null>(null);
  const bas = (e: PointerEvent) => {
    if (e.button === 0)
      surukle.current = { x: e.clientX, y: e.clientY, k: kutu, oldu: false };
  };
  const oynat = (e: PointerEvent) => {
    const s = surukle.current;
    const el = alan.current;
    if (!s || !el) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.oldu && Math.hypot(dx, dy) < 6) return;
    if (!s.oldu) el.setPointerCapture(e.pointerId);
    s.oldu = true;
    // Alan haritadan geniş ya da yüksek olabilir; çizim küçük kalan kenara göre ölçeklenir.
    const oran = Math.max(s.k.en / el.clientWidth, s.k.boy / el.clientHeight);
    setKutu(sinirla({ ...s.k, x: s.k.x - dx * oran, y: s.k.y - dy * oran }));
  };
  const birak = () => {
    // Sürüklemenin sonundaki tıklama durak seçmesin.
    const s = surukle.current;
    if (s?.oldu)
      alan.current?.addEventListener("click", (e) => e.stopPropagation(), {
        capture: true,
        once: true,
      });
    surukle.current = null;
  };

  const aranan = kucuk(ara.trim());
  const bulunan = aranan
    ? DURAKLAR.flatMap((d) => {
        const dersler = d.icerik.flatMap((i) =>
          i.moduller.flatMap((m) => m.dersler),
        );
        const l = dersler.filter((x) => kucuk(x.title).includes(aranan));
        return kucuk(d.ad).includes(aranan) || l.length
          ? [{ d, ders: l[0]?.title }]
          : [];
      }).slice(0, 8)
    : [];
  /** Aramadan seçilen durak ortalanır ve odağı alır; ok tuşlarıyla oradan sürdürülür. */
  const aramadanGit = (d: Durak) => {
    git(d, true);
    setAra("");
    if (!liste)
      alan.current
        ?.querySelector<SVGGElement>(`[data-durak="${d.id}"]`)
        ?.focus({ preventScroll: true });
  };
  const uyar = (d: Durak) =>
    suzgeceUyar(goster, h.durak.get(d.id) ?? "yok", durakSayisi(d, h, sure));
  const suz = (id: string) =>
    setSuzgec((s) => {
      const y = new Set(s);
      if (!y.delete(id)) y.add(id);
      return y;
    });

  return (
    <Shell
      screen="map"
      trail={[cev("Öğrenme haritası")]}
      unsavedFiles={readUnsaved}
      onNavigate={props.onNavigate}
      onBack={() => props.onNavigate("home")}
    >
      <div className="pb-hs">
        <div className="pb-hs-ust">
          <h1>{cev("Öğrenme haritası")}</h1>
          <div className="pb-hs-ara">
            <Icon name="search" size={16} />
            <input
              className="pb-input"
              type="search"
              value={ara}
              aria-label={cev("Haritada konu ara")}
              placeholder={cev("Konu ara")}
              onChange={(e) => setAra(e.target.value)}
              onKeyDown={(e) => {
                const ilk = bulunan[0];
                if (e.key !== "Enter" || !ilk) return;
                aramadanGit(ilk.d);
              }}
            />
            {aranan && (
              <ul>
                {bulunan.map(({ d, ders }) => (
                  <li key={d.id}>
                    <button type="button" onClick={() => aramadanGit(d)}>
                      {d.ad}
                      <small>
                        {ders ?? d.icerik.map((i) => i.egitim.ad).join(", ")}
                      </small>
                    </button>
                  </li>
                ))}
                {bulunan.length === 0 && (
                  <li>{cev("Bu adla konu bulunamadı.")}</li>
                )}
              </ul>
            )}
          </div>
          <button
            type="button"
            className="pb-button"
            aria-pressed={liste}
            onClick={() => setListe(!liste)}
          >
            {liste ? cev("Harita olarak göster") : cev("Liste olarak göster")}
          </button>
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: süzgeç düğmeleri form alanı değildir */}
        <div
          className="pb-hs-suz"
          role="group"
          aria-label={cev("Gösterilen eğitimler")}
        >
          {EGITIMLER.map((e) => {
            const d = h.egitim.get(e.id);
            return (
              <button
                key={e.id}
                type="button"
                data-egitim={e.id}
                aria-pressed={suzgec.has(e.id)}
                onClick={() => suz(e.id)}
              >
                <i aria-hidden="true" />
                {e.ad}
                <small>
                  {d?.biten.size ?? 0} / {e.dersler.length}
                </small>
              </button>
            );
          })}
          <select
            className="pb-select"
            aria-label={cev("Gösterilen duraklar")}
            value={goster}
            onChange={(e) => setGoster(e.target.value as DurumSuzgeci)}
          >
            <option value="hepsi">{cev("Bütün duraklar")}</option>
            <option value="eksik">{cev("Bitmeyenler")}</option>
            <option value="tamam">{cev("Tamamlananlar")}</option>
            <option value="tekrar">{cev("Tekrar gerekenler")}</option>
          </select>
          {goster !== "hepsi" && !DURAKLAR.some(uyar) && (
            <p role="status">{cev("Bu türden durak yok.")}</p>
          )}
          {suzgec.size > 0 && (
            <button
              type="button"
              className="pb-hs-hepsi"
              onClick={() => setSuzgec(new Set())}
            >
              {cev("Hepsini göster")}
            </button>
          )}
        </div>
        {hata && (
          <p className="pb-notice pb-notice-warn" role="alert">
            {hata}
          </p>
        )}
        <div className="pb-hs-govde">
          {liste ? (
            <div className="pb-hs-liste">
              {HATLAR.filter(
                (x) => !suzgec.size || suzgec.has(x.egitim.id),
              ).map(({ egitim: e, duraklar }) => (
                <section key={e.id} data-egitim={e.id} aria-label={e.ad}>
                  <h2>{e.ad}</h2>
                  <ol>
                    {duraklar.filter(uyar).map((d) => (
                      <li key={d.id}>
                        <button
                          type="button"
                          aria-pressed={d === secili}
                          onClick={() => setKimlik(d.id)}
                        >
                          {d.ad}
                          <small>{DURUM_ADI[h.durak.get(d.id) ?? "yok"]}</small>
                        </button>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          ) : (
            <div className="pb-hs-harita">
              <div
                ref={alan}
                className="pb-hs-alan"
                onPointerDown={bas}
                onPointerMove={oynat}
                onPointerUp={birak}
                onPointerCancel={birak}
              >
                <MetroHarita
                  h={h}
                  suzgec={suzgec}
                  secili={secili}
                  egitim={
                    secili?.icerik.find((i) => i.egitim === etkin)?.egitim.id ??
                    secili?.icerik[0]?.egitim.id ??
                    "cpp"
                  }
                  kutu={kutu}
                  ozet={(d) => durakOzeti(d, h, sure)}
                  parlak={uyar}
                  onSec={(d) => git(d)}
                />
              </div>
              {/* biome-ignore lint/a11y/useSemanticElements: harita düğmeleri form alanı değildir */}
              <div
                className="pb-hs-dugmeler"
                role="group"
                aria-label={cev("Harita görünümü")}
              >
                <button
                  type="button"
                  className="pb-icon-button"
                  aria-label={cev("Yakınlaştır")}
                  title={cev("Yakınlaştır (Ctrl + tekerlek)")}
                  disabled={kutu.en <= ENAZ}
                  onClick={() => setKutu((k) => yakinlastir(k, 0.75))}
                >
                  +
                </button>
                <button
                  type="button"
                  className="pb-icon-button"
                  aria-label={cev("Uzaklaştır")}
                  title={cev("Uzaklaştır (Ctrl + tekerlek)")}
                  disabled={kutu.en >= TUVAL.en}
                  onClick={() => setKutu((k) => yakinlastir(k, 1.33))}
                >
                  −
                </button>
                <button
                  type="button"
                  className="pb-button"
                  disabled={kutu.en >= TUVAL.en}
                  onClick={() => setKutu(BUTUN)}
                >
                  {cev("Ekrana sığdır")}
                </button>
                {secili && secili !== h.burada && (
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => git(secili, true)}
                  >
                    {cev("Seçili durağı ortala")}
                  </button>
                )}
                {h.burada && (
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => h.burada && git(h.burada, true)}
                  >
                    {cev("Bulunduğum durak")}
                  </button>
                )}
              </div>
              <ul className="pb-hs-aciklama" aria-label={cev("İşaretler")}>
                {(["tamam", "burada", "basladi", "tekrar", "yok"] as const).map(
                  (d) => (
                    <li key={d}>
                      <svg
                        viewBox="-22 -22 44 44"
                        width="22"
                        height="22"
                        aria-hidden="true"
                        className="pb-metro-durak"
                        data-durum={d}
                        data-egitim="cpp"
                      >
                        <DurakIsareti durum={d} />
                      </svg>
                      {DURUM_ADI[d]}
                    </li>
                  ),
                )}
                <li>
                  <svg
                    viewBox="-22 -22 44 44"
                    width="22"
                    height="22"
                    aria-hidden="true"
                    className="pb-metro-durak"
                    data-aktarma
                  >
                    <DurakIsareti durum="yok" aktarma />
                  </svg>
                  {cev("ortak konu")}
                </li>
              </ul>
            </div>
          )}
          {secili && (
            <DurakBilgisi
              key={secili.id}
              durak={secili}
              durum={DURUM_ADI[h.durak.get(secili.id) ?? "yok"]}
              biten={
                new Set([...h.egitim.values()].flatMap((d) => [...d.biten]))
              }
              siradaki={[...h.egitim.values()].map((d) => d.siradaki)}
              h={h}
              sure={sure}
              on={on}
              isler={isler}
              onDurak={(d) => git(d)}
              onDers={props.onDers}
              onLab={props.onLab}
              onIs={props.onIs}
            />
          )}
        </div>
      </div>
    </Shell>
  );
}

function DurakBilgisi(props: {
  durak: Durak;
  durum: string;
  biten: ReadonlySet<string>;
  siradaki: LessonMeta[];
  h: HaritaDurumu;
  sure: Record<string, number>;
  on: OnBilgi;
  isler: (Kullanim & { egitim: string })[];
  onDurak: (d: Durak) => void;
  onDers: (id: string) => void;
  onLab: (l: Laboratuvar) => void;
  onIs: (tur: Kullanim["tur"], egitim: string, id: string) => void;
}) {
  const { durak, biten } = props;
  const benzer = benzerler(durak);
  const sayi = durakSayisi(durak, props.h, props.sure);
  return (
    <section className="pb-hs-bilgi" aria-label={cev("Seçili durak")}>
      <h2>{durak.ad}</h2>
      <p className="pb-hs-durum" role="status">
        {props.durum}
        {durak.aktarma &&
          cev(
            ". Bu konu {0} eğitimlerinde ortaktır.",
            durak.icerik.map((i) => i.egitim.ad).join(cev(" ve ")),
          )}
      </p>
      {sayi.biten < sayi.ders && (
        <p className="pb-hs-sayi">
          {cev(
            "{0} ders kaldı, yaklaşık {1}",
            sayi.ders - sayi.biten,
            saatDakika(sayi.dakika),
          )}
        </p>
      )}
      {durak.icerik.map(({ egitim: e, moduller }) => {
        const dersler = moduller.flatMap((m) => m.dersler);
        const n = dersler.filter((l) => biten.has(l.id)).length;
        const ilk =
          dersler.find((l) => props.siradaki.includes(l)) ??
          dersler.find((l) => !biten.has(l.id)) ??
          dersler[0];
        const eksik = eksikOnDersler(e.dersler, dersler, props.on, biten, 3);
        const isler = kullananlar(
          props.isler.filter((x) => x.egitim === e.id),
          dersler,
        );
        const { once, sonra } = hatKomsulari(durak, e.id);
        return (
          <div key={e.id} className="pb-hs-egitim" data-egitim={e.id}>
            <h3>{e.ad}</h3>
            <div className="pb-hs-komsu">
              {once && (
                <button type="button" onClick={() => props.onDurak(once)}>
                  <small>{cev("Önceki konu")}</small>
                  {once.ad}
                </button>
              )}
              {sonra && (
                <button type="button" onClick={() => props.onDurak(sonra)}>
                  <small>{cev("Sonraki konu")}</small>
                  {sonra.ad}
                </button>
              )}
            </div>
            <p className="pb-hs-sayi">
              {cev("{0} dersten {1} tanesi tamam", dersler.length, n)}
            </p>
            <progress
              max={dersler.length}
              value={n}
              aria-label={cev("{0} ilerlemesi", e.ad)}
            />
            <div className="pb-actions">
              {ilk && (
                <button
                  type="button"
                  className="pb-button pb-button-primary"
                  onClick={() => props.onDers(ilk.id)}
                >
                  {n === dersler.length
                    ? cev("Yeniden oku")
                    : n
                      ? cev("Devam et")
                      : cev("Bu duraktan başla")}
                </button>
              )}
              {e.lab && (
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => e.lab && props.onLab(e.lab.tur)}
                >
                  {e.lab.ad}
                </button>
              )}
            </div>
            <ul className="pb-hs-dersler">
              {dersler.map((l) => (
                <li key={l.id}>
                  <button type="button" onClick={() => props.onDers(l.id)}>
                    <DurumSimgesi durum={biten.has(l.id) ? "tamam" : "yok"} />
                    <span>
                      {l.title}
                      <small>{l.summary}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {eksik.length > 0 && (
              <>
                <h4>{cev("Önce bilmen yararlı olur")}</h4>
                <ul className="pb-hs-bag">
                  {eksik.map((l) => (
                    <li key={l.id}>
                      <button type="button" onClick={() => props.onDers(l.id)}>
                        {l.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {isler.length > 0 && (
              <>
                <h4>{cev("Bu konuyu kullanan işler")}</h4>
                <ul className="pb-hs-bag">
                  {isler.map((x) => (
                    <li key={x.id}>
                      <button
                        type="button"
                        onClick={() => props.onIs(x.tur, e.id, x.id)}
                      >
                        {x.tur === "projeler"
                          ? cev("Proje: {0}", x.ad)
                          : cev("Çalışma: {0}", x.ad)}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        );
      })}
      {benzer.length > 0 && (
        <div className="pb-hs-egitim">
          <h3>{cev("Başka eğitimlerdeki karşılığı")}</h3>
          <ul className="pb-hs-bag">
            {benzer.map((b) => (
              <li key={b.durak.id}>
                <button type="button" onClick={() => props.onDurak(b.durak)}>
                  {b.durak.icerik.map((i) => i.egitim.ad).join(", ")}:{" "}
                  {b.durak.ad}
                </button>
                <p>{b.neden}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
