import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { LabBottomTab } from "../app/settings";
import { Icon } from "../ui/icons";
import type { LabServisi } from "./api";
import { veri } from "./api";
import { adresCoz, fiziksel, hex } from "./bicim";
import type {
  Gorunum,
  LabAsama,
  LabHata,
  NasmTanisi,
  PortOlayi,
  SatirEslesmesi,
  YiginSozcugu,
} from "./types";

/** Ekranda gözlenen bir durum (arka uç geçmiş listesi sunmadığı için yalnız bu ekranın kaydı). */
export interface GecmisKaydi {
  sira: number;
  tur: "adim" | "uzerinden" | "geri" | "durdu" | "sifir";
  adim: number;
  satir: number | null;
  ip: number;
  komut: string;
}

interface Props {
  servis: LabServisi;
  asama: LabAsama | null;
  gorunum: Gorunum | null;
  /** Son yürütmeden önceki gerçek görünüm (yığın farkı için). */
  onceki: Gorunum | null;
  /** Her yeni gerçek görünümde artar; açık sekme yalnız bu değişince yeniden okur. */
  tazele: number;
  sekme: LabBottomTab;
  onSekme: (s: LabBottomTab) => void;
  satirlar: SatirEslesmesi[];
  kaynak: string[];
  tanilar: NasmTanisi[];
  derlemeOzeti: string | null;
  gecmis: GecmisKaydi[];
  onSatiraGit: (satir: number) => void;
}

const SEKMELER: { id: LabBottomTab; ad: string }[] = [
  { id: "bellek", ad: "Bellek" },
  { id: "yigin", ad: "Yığın" },
  { id: "makine", ad: "Makine kodu" },
  { id: "port", ad: "Sanal portlar" },
  { id: "sorunlar", ad: "Sorunlar" },
  { id: "gecmis", ad: "Geçmiş" },
];

const okunabilir = (a: LabAsama | null) =>
  a === "hazir" || a === "duraklatildi" || a === "bitti";

const hataMetni = (e: unknown) => (e as LabHata)?.mesaj ?? "Veri okunamadı.";

export const LabAlt = memo(function LabAlt(p: Props) {
  const sorun = p.tanilar.length;
  return (
    <div className="lab-alt">
      <div
        className="pb-tabs lab-sekmeler"
        role="tablist"
        aria-label="Alt panel"
      >
        {SEKMELER.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            id={`lab-sekme-${s.id}`}
            aria-selected={p.sekme === s.id}
            aria-controls="lab-sekme-icerik"
            className="pb-tab"
            onClick={() => p.onSekme(s.id)}
          >
            {s.ad}
            {s.id === "sorunlar" && sorun > 0 && (
              <span className="lab-sayac">{sorun}</span>
            )}
          </button>
        ))}
      </div>
      <div
        id="lab-sekme-icerik"
        role="tabpanel"
        aria-labelledby={`lab-sekme-${p.sekme}`}
        className="lab-sekme-icerik"
      >
        {p.sekme === "bellek" && <Bellek {...p} />}
        {p.sekme === "yigin" && <Yigin {...p} />}
        {p.sekme === "makine" && <Makine {...p} />}
        {p.sekme === "port" && <Portlar {...p} />}
        {p.sekme === "sorunlar" && <Sorunlar {...p} />}
        {p.sekme === "gecmis" && <Gecmis {...p} />}
      </div>
    </div>
  );
});

// ------------------------------------------------------------------ Bellek

const SATIR = 16;
const SATIR_PX = 20;
/** Bir kesim 64 KiB: 4096 satır. Yalnız görünen satırlar okunur. */
const KESIM_SATIR = 0x10000 / SATIR;

function Bellek(p: Props) {
  const g = p.gorunum;
  const [segment, setSegment] = useState<number | null>(null);
  const [ilk, setIlk] = useState(0x100 / SATIR);
  const [gorunen, setGorunen] = useState(8);
  const [veriler, setVeriler] = useState<{
    ofset: number;
    baytlar: number[];
  } | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [adres, setAdres] = useState("");
  const kutu = useRef<HTMLElement>(null);
  const seg = segment ?? g?.yazmaclar.ds ?? 0;

  useEffect(() => {
    const el = kutu.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e)
        setGorunen(Math.max(1, Math.ceil(e.contentRect.height / SATIR_PX) + 1));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Yalnız görünen aralık okunur (en çok 4096 bayt, kesim içinde); kaydırmada kısa bekleme.
  // biome-ignore lint/correctness/useExhaustiveDependencies: tazele yeni görünümde yeniden okuma tetikleyicisidir
  useEffect(() => {
    if (!okunabilir(p.asama)) return;
    const ofset = ilk * SATIR;
    const uzunluk = Math.min(gorunen * SATIR, 0x10000 - ofset, 4096);
    if (uzunluk <= 0) return;
    const t = window.setTimeout(() => {
      p.servis.bellek({ segment: seg, ofset, uzunluk }).then(
        (y) => {
          setVeriler({ ofset, baytlar: veri(y, "bellek").baytlar });
          setHata(null);
        },
        (e) => setHata(hataMetni(e)),
      );
    }, 60);
    return () => window.clearTimeout(t);
  }, [p.servis, p.asama, p.tazele, seg, ilk, gorunen]);

  const git = (s: number, o: number) => {
    setSegment(s);
    const satir = Math.floor(o / SATIR);
    setIlk(satir);
    if (kutu.current) kutu.current.scrollTop = satir * SATIR_PX;
  };
  const degisen = new Map(
    (g?.bellekDegisen ?? []).map((d) => [d.adres, d] as const),
  );
  const y = g?.yazmaclar;
  const satirlar: number[] = [];
  for (let i = 0; i < gorunen && ilk + i < KESIM_SATIR; i++)
    satirlar.push(ilk + i);

  return (
    <div className="lab-bellek">
      <form
        className="lab-arac-satir"
        onSubmit={(e) => {
          e.preventDefault();
          const a = adresCoz(adres, seg);
          if (!a) {
            setHata("Adres biçimi: 1234:0100 ya da 0100 (onaltılık).");
            return;
          }
          git(a.segment, a.ofset);
        }}
      >
        <label>
          <span className="pb-sr">Adres (kesim:ofset)</span>
          <input
            className="lab-girdi"
            value={adres}
            placeholder={`${hex(seg)}:0100`}
            onChange={(e) => setAdres(e.target.value)}
            spellCheck={false}
            aria-label="Adres (kesim:ofset, onaltılık)"
          />
        </label>
        <button type="submit" className="pb-button lab-kucuk">
          Adrese git
        </button>
        {y && (
          <>
            <button
              type="button"
              className="pb-button lab-kucuk"
              onClick={() => git(y.ds, y.si)}
            >
              DS:SI
            </button>
            <button
              type="button"
              className="pb-button lab-kucuk"
              onClick={() => git(y.es, y.di)}
            >
              ES:DI
            </button>
            <button
              type="button"
              className="pb-button lab-kucuk"
              onClick={() => git(y.ss, y.sp)}
            >
              SS:SP
            </button>
            <button
              type="button"
              className="pb-button lab-kucuk"
              onClick={() => git(y.cs, y.ip)}
            >
              CS:IP
            </button>
          </>
        )}
        <span className="lab-not">
          Kesim {hex(seg)} · fiziksel {hex(fiziksel(seg, ilk * SATIR), 5)}h
        </span>
        {!okunabilir(p.asama) && (
          <span className="lab-not">
            {p.asama === "calisiyor"
              ? "Çalışırken bellek okunmaz; duraklatınca güncellenir."
              : "Program derlenince bellek okunur."}
          </span>
        )}
        {hata && <span className="lab-hata-metin">{hata}</span>}
      </form>
      <div className="lab-bellek-bas" aria-hidden="true">
        <span className="lab-b-adr">Adres</span>
        <span className="lab-b-hex">
          {Array.from({ length: SATIR }, (_, i) => hex(i, 2)).join(" ")}
        </span>
        <span className="lab-b-asc">ASCII</span>
      </div>
      <section
        ref={kutu}
        className="lab-bellek-kutu"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: kaydırılabilir bölge klavyeyle de kaydırılabilmeli
        tabIndex={0}
        aria-label="Bellek tablosu"
        onScroll={(e) =>
          setIlk(
            Math.min(
              KESIM_SATIR - 1,
              Math.floor(e.currentTarget.scrollTop / SATIR_PX),
            ),
          )
        }
      >
        <div style={{ height: KESIM_SATIR * SATIR_PX, position: "relative" }}>
          <div
            style={{
              position: "absolute",
              top: ilk * SATIR_PX,
              left: 0,
              right: 0,
            }}
          >
            {satirlar.map((r) => {
              const ofset = r * SATIR;
              const bas = veriler ? ofset - veriler.ofset : -1;
              const baytlar =
                veriler && bas >= 0 && bas < veriler.baytlar.length
                  ? veriler.baytlar.slice(bas, bas + SATIR)
                  : null;
              return (
                <div key={r} className="lab-bellek-satir">
                  <span className="lab-b-adr">
                    {hex(seg)}:{hex(ofset)}
                  </span>
                  <span className="lab-b-hex">
                    {baytlar
                      ? baytlar.map((b, i) => {
                          const d = degisen.get(fiziksel(seg, ofset + i));
                          return (
                            <span
                              // biome-ignore lint/suspicious/noArrayIndexKey: satırdaki sütun konumu sabittir
                              key={i}
                              className={d ? "lab-degisti" : undefined}
                              title={
                                d
                                  ? `${hex(d.eski, 2)}h → ${hex(d.yeni, 2)}h`
                                  : undefined
                              }
                            >
                              {hex(b, 2)}
                            </span>
                          );
                        })
                      : "·· ".repeat(SATIR)}
                  </span>
                  <span className="lab-b-asc">
                    {baytlar
                      ? baytlar
                          .map((b) =>
                            b >= 0x20 && b < 0x7f
                              ? String.fromCharCode(b)
                              : ".",
                          )
                          .join("")
                      : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

// ------------------------------------------------------------------ Yığın

function Yigin(p: Props) {
  const [sozcukler, setSozcukler] = useState<YiginSozcugu[] | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const onceki = useRef<Map<number, number> | null>(null);
  const [degisen, setDegisen] = useState<Set<number>>(new Set());
  const g = p.gorunum;

  // biome-ignore lint/correctness/useExhaustiveDependencies: tazele yeni görünümde yeniden okuma tetikleyicisidir
  useEffect(() => {
    if (!okunabilir(p.asama)) return;
    let canli = true;
    p.servis.yigin(16).then(
      (y) => {
        if (!canli) return;
        const s = veri(y, "yigin").sozcukler;
        const eski = onceki.current;
        const yeni = new Set<number>();
        if (eski)
          for (const w of s)
            if (eski.get(w.ofset) !== w.deger) yeni.add(w.ofset);
        setDegisen(yeni);
        onceki.current = new Map(s.map((w) => [w.ofset, w.deger]));
        setSozcukler(s);
        setHata(null);
      },
      (e) => canli && setHata(hataMetni(e)),
    );
    return () => {
      canli = false;
    };
  }, [p.servis, p.asama, p.tazele]);

  if (!g) return <p className="lab-soluk">Program derlenince yığın görünür.</p>;
  const sp = g.yazmaclar.sp;
  // SP farkı son yürütmeden önceki gerçek görünümden gelir (sekme sonradan açılsa da).
  const spFark = p.onceki ? sp - p.onceki.yazmaclar.sp : 0;
  return (
    <div className="lab-tablo-kutu">
      <p className="lab-not">
        SS:SP = {hex(g.yazmaclar.ss)}:{hex(sp)} · fiziksel{" "}
        {hex(fiziksel(g.yazmaclar.ss, sp), 5)}h
        {spFark === -2 &&
          " · son adımda bir sözcük yığına yazıldı (SP 2 azaldı)"}
        {spFark === 2 &&
          " · son adımda bir sözcük yığından alındı (SP 2 arttı)"}
      </p>
      {hata && <p className="lab-hata-metin">{hata}</p>}
      {sozcukler && sozcukler.length === 0 && (
        <p className="lab-soluk">Yığın boş (SP kesimin sonunda).</p>
      )}
      {sozcukler && sozcukler.length > 0 && (
        <table className="lab-tablo">
          <thead>
            <tr>
              <th scope="col">Adres (SS:ofset)</th>
              <th scope="col">Değer</th>
              <th scope="col">Not</th>
            </tr>
          </thead>
          <tbody>
            {sozcukler.map((w) => (
              <tr
                key={w.ofset}
                className={
                  degisen.has(w.ofset) || (spFark === -2 && w.ofset === sp)
                    ? "lab-degisti"
                    : undefined
                }
              >
                <td>
                  {hex(g.yazmaclar.ss)}:{hex(w.ofset)}
                </td>
                <td>{hex(w.deger)}h</td>
                <td>
                  {w.ofset === sp && <strong>◀ yığının tepesi (SP) </strong>}
                  {w.donusSatiri !== null && (
                    <button
                      type="button"
                      className="lab-baglanti"
                      onClick={() =>
                        w.donusSatiri && p.onSatiraGit(w.donusSatiri)
                      }
                    >
                      CALL dönüş adresi → {w.donusSatiri}. satır
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Makine kodu

function Makine(p: Props) {
  const [kod, setKod] = useState<{ bas: number; baytlar: number[] } | null>(
    null,
  );
  const [hata, setHata] = useState<string | null>(null);
  const g = p.gorunum;
  const sat = p.satirlar;

  // biome-ignore lint/correctness/useExhaustiveDependencies: tazele yeni görünümde yeniden okuma tetikleyicisidir
  useEffect(() => {
    if (!okunabilir(p.asama) || sat.length === 0 || !g) return;
    const bas = Math.min(...sat.map((s) => s.ofset));
    const son = Math.max(...sat.map((s) => s.ofset + s.uzunluk));
    const uzunluk = Math.min(son - bas, 4096, 0x10000 - bas);
    let canli = true;
    p.servis.bellek({ segment: g.yazmaclar.cs, ofset: bas, uzunluk }).then(
      (y) => {
        if (!canli) return;
        setKod({ bas, baytlar: veri(y, "bellek").baytlar });
        setHata(null);
      },
      (e) => canli && setHata(hataMetni(e)),
    );
    return () => {
      canli = false;
    };
  }, [p.servis, p.asama, p.tazele, sat]);

  if (sat.length === 0 || !g)
    return (
      <p className="lab-soluk">
        Program derlenince makine kodu burada görünür.
      </p>
    );
  const ip = g.yazmaclar.ip;
  return (
    <div className="lab-tablo-kutu">
      {hata && <p className="lab-hata-metin">{hata}</p>}
      <table className="lab-tablo lab-makine">
        <thead>
          <tr>
            <th scope="col">Satır</th>
            <th scope="col">CS:IP</th>
            <th scope="col">Baytlar</th>
            <th scope="col">Komut</th>
          </tr>
        </thead>
        <tbody>
          {sat.map((s) => {
            const b = kod
              ? kod.baytlar.slice(
                  s.ofset - kod.bas,
                  s.ofset - kod.bas + s.uzunluk,
                )
              : [];
            const simdi = s.ofset === ip;
            return (
              <tr
                key={s.satir}
                className={simdi ? "lab-simdiki" : undefined}
                aria-current={simdi ? "step" : undefined}
                onClick={() => p.onSatiraGit(s.satir)}
              >
                <td>{s.satir}</td>
                <td>
                  {hex(g.yazmaclar.cs)}:{hex(s.ofset)}
                </td>
                <td className="lab-bayt">
                  {b.map((x) => hex(x, 2)).join(" ")}
                </td>
                <td>
                  {simdi && (
                    <span className="lab-ok" title="Sıradaki komut">
                      ▶<span className="pb-sr"> sıradaki komut</span>{" "}
                    </span>
                  )}
                  <code>
                    {(p.kaynak[s.satir - 1] ?? "").replace(/;.*$/, "").trim()}
                  </code>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ------------------------------------------------------------------ Sanal portlar

function Portlar(p: Props) {
  const [olaylar, setOlaylar] = useState<PortOlayi[] | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [bilgi, setBilgi] = useState<string | null>(null);
  const [port, setPort] = useState("60");
  const [baytlar, setBaytlar] = useState("41");

  const oku = useCallback(() => {
    p.servis.portOlaylari(0).then(
      (y) => {
        setOlaylar(veri(y, "portlar").olaylar);
        setHata(null);
      },
      (e) => setHata(hataMetni(e)),
    );
  }, [p.servis]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: tazele yeni görünümde yeniden okuma tetikleyicisidir
  useEffect(() => {
    if (okunabilir(p.asama)) oku();
  }, [oku, p.asama, p.tazele]);

  const gonder = () => {
    const pn = Number.parseInt(port.replace(/h$/i, ""), 16);
    const bs = baytlar
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((b) => Number.parseInt(b.replace(/h$/i, ""), 16));
    if (!Number.isInteger(pn) || pn < 0 || pn > 0xffff) {
      setHata("Port 0–FFFF arasında onaltılık olmalı.");
      return;
    }
    if (
      bs.length === 0 ||
      bs.some((b) => !Number.isInteger(b) || b < 0 || b > 0xff)
    ) {
      setHata("Baytlar 00–FF arasında onaltılık olmalı (ör. 41, 42).");
      return;
    }
    p.servis.portGirdisi(pn, bs).then(
      () => {
        setBilgi(
          `${bs.length} bayt ${hex(pn)}h portunun giriş kuyruğuna eklendi.`,
        );
        setHata(null);
      },
      (e) => setHata(hataMetni(e)),
    );
  };

  return (
    <div className="lab-tablo-kutu">
      <p className="lab-not">
        Portlar yalnız laboratuvarın sanal kaydıdır; gerçek donanıma erişilmez.
        IN komutu kuyrukta değer yoksa FFh okur. Erişim genişliği (8/16 bit)
        arka uçtan gelmediği için gösterilmiyor.
      </p>
      <form
        className="lab-arac-satir"
        onSubmit={(e) => {
          e.preventDefault();
          gonder();
        }}
      >
        <label>
          Port{" "}
          <input
            className="lab-girdi lab-dar"
            value={port}
            onChange={(e) => setPort(e.target.value)}
            spellCheck={false}
          />
        </label>
        <label>
          Baytlar{" "}
          <input
            className="lab-girdi"
            value={baytlar}
            onChange={(e) => setBaytlar(e.target.value)}
            spellCheck={false}
          />
        </label>
        <button
          type="submit"
          className="pb-button lab-kucuk"
          disabled={!okunabilir(p.asama)}
        >
          Sanal girdi ekle
        </button>
        {bilgi && <span className="lab-not">{bilgi}</span>}
        {hata && <span className="lab-hata-metin">{hata}</span>}
      </form>
      {olaylar && olaylar.length === 0 && (
        <p className="lab-soluk">Henüz IN/OUT işlemi yok.</p>
      )}
      {olaylar && olaylar.length > 0 && (
        <table className="lab-tablo">
          <thead>
            <tr>
              <th scope="col">Sıra</th>
              <th scope="col">Yön</th>
              <th scope="col">Port</th>
              <th scope="col">Değer</th>
              <th scope="col">Genişlik</th>
            </tr>
          </thead>
          <tbody>
            {olaylar.map((o) => (
              <tr key={o.sira}>
                <td>{o.sira}</td>
                <td>{o.yon === "cikis" ? "OUT (çıkış)" : "IN (giriş)"}</td>
                <td>{hex(o.port)}h</td>
                <td>
                  {hex(o.deger, 2)}h
                  {o.yon === "giris" && o.tanimli === false && (
                    <span className="lab-soluk"> · kuyruk boştu</span>
                  )}
                </td>
                <td className="lab-soluk">bilinmiyor</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Sorunlar

function Sorunlar(p: Props) {
  if (p.tanilar.length === 0)
    return (
      <p className={p.derlemeOzeti ? "lab-basari" : "lab-soluk"}>
        {p.derlemeOzeti ?? "Derleme sonucu burada görünür (F7)."}
      </p>
    );
  return (
    <ul className="lab-sorunlar">
      {p.tanilar.map((t, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: tanı sırası derleme çıktısındaki sıradır
        <li key={i}>
          <button
            type="button"
            className={`lab-sorun ${t.uyari ? "lab-uyari" : "lab-hata"}`}
            onClick={() => t.satir > 0 && p.onSatiraGit(t.satir)}
          >
            <Icon name="warning" size={14} />
            <span className="lab-sorun-tur">{t.uyari ? "Uyarı" : "Hata"}</span>
            <span className="lab-sorun-satir">
              {t.satir > 0 ? `${t.satir}. satır` : "—"}
            </span>
            <span className="lab-sorun-mesaj">{t.mesaj}</span>
            <code
              className="lab-sorun-ozgun"
              title={
                t.kaynak === "nasm"
                  ? "Özgün NASM iletisi"
                  : "PraxByte ön denetim kodu"
              }
            >
              {t.ozgun}
            </code>
          </button>
        </li>
      ))}
    </ul>
  );
}

// ------------------------------------------------------------------ Geçmiş

const GECMIS_TUR: Record<GecmisKaydi["tur"], string> = {
  adim: "Tek adım",
  uzerinden: "Üzerinden geç",
  geri: "Geri adım",
  durdu: "Çalışma durdu",
  sifir: "Başa alındı",
};

function Gecmis(p: Props) {
  return (
    <div className="lab-tablo-kutu">
      <p className="lab-not">
        Arka uç geçmiş listesi sunmaz; burada yalnız bu ekranda gözlenen
        durumlar gösterilir. Geri adım arka uçtaki gerçek geçmişi kullanır.
        Yürütülen adım sayısı: {p.gorunum?.adim ?? 0}.
      </p>
      {p.gecmis.length === 0 ? (
        <p className="lab-soluk">Henüz gözlenen adım yok.</p>
      ) : (
        <table className="lab-tablo">
          <thead>
            <tr>
              <th scope="col">Adım</th>
              <th scope="col">İşlem</th>
              <th scope="col">Satır</th>
              <th scope="col">IP</th>
              <th scope="col">Sıradaki komut</th>
            </tr>
          </thead>
          <tbody>
            {[...p.gecmis].reverse().map((k) => (
              <tr
                key={k.sira}
                onClick={() => k.satir && p.onSatiraGit(k.satir)}
              >
                <td>{k.adim}</td>
                <td>{GECMIS_TUR[k.tur]}</td>
                <td>{k.satir ?? "—"}</td>
                <td>{hex(k.ip)}h</td>
                <td>
                  <code>{k.komut}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
