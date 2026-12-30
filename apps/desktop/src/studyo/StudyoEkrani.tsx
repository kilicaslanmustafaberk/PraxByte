import { type FormEvent, useState } from "react";
import { type Screen, Shell } from "../app/Shell";
import { cev, yerel } from "../dil";
import { useProfileState } from "../profile/store";
import { readSession, removeSession, writeSession } from "../session";
import { Dialog } from "../ui/Dialog";
import { Icon } from "../ui/icons";
import { CalismaAlani } from "./CalismaAlani";
import * as P from "./proje.ts";
import "./studyo.css";

const DILLER = Object.entries(P.STUDYO_DILLERI) as [
  P.StudyoDili,
  (typeof P.STUDYO_DILLERI)[P.StudyoDili],
][];
const YER = "praxbyte.studyo";
const tarih = (z: number) =>
  new Date(z).toLocaleString(yerel(), {
    dateStyle: "medium",
    timeStyle: "short",
  });

/**
 * Kod Stüdyosu (0137, K92 birinci aşama): deneysel. Kod editörünün başlığındaki düğmeyle açılır; ana menüde
 * yeri yoktur ve bugünkü editörün taslaklarına dokunmaz.
 */
export default function StudyoEkrani(props: {
  onNavigate: (s: Screen) => void;
  onDers: (ders: string) => void;
}) {
  // Ekran açıkken profil değişirse son yazılanlar yine açılan profile gider.
  const etkin = useProfileState().active?.id ?? "";
  const [profil] = useState(etkin);
  const [durum, setDurum] = useState(() => {
    const son = readSession<string>(YER);
    const c = son ? P.calismaAc(profil, son) : null;
    return {
      acik: c && !c.silindi ? c : null,
      liste: P.calismalar(profil),
    };
  });
  const [kurtar, setKurtar] = useState<Record<string, string> | null>(() =>
    durum.acik ? bosDegilse(P.kurtarilacak(profil, durum.acik)) : null,
  );
  const [proje, setProje] = useState<{ ad: string; dil: P.StudyoDili }>({
    ad: "",
    dil: "cpp",
  });
  const [ileti, setIleti] = useState("");
  const [geriAl, setGeriAl] = useState<P.Calisma | null>(null);
  const [silinecek, setSilinecek] = useState<P.Calisma | null>(null);
  const { liste, cop, bozuk } = durum.liste;

  const yenile = (acik: P.Calisma | null = null) => {
    if (acik) writeSession(YER, acik.id);
    else removeSession(YER);
    setDurum({ acik, liste: P.calismalar(profil) });
  };
  const ac = (id: string) => {
    const c = P.calismaAc(profil, id);
    if (!c) return setIleti(cev("Bu çalışma okunamadı; kaydı değiştirilmedi."));
    setIleti("");
    setGeriAl(null);
    setKurtar(bosDegilse(P.kurtarilacak(profil, c)));
    yenile(c);
  };
  const sakla = (c: P.Calisma) => {
    if (P.calismaSakla(profil, c)) return true;
    setIleti(
      cev(
        "Kaydedilemedi. En çok {0} çalışma saklanır; çöp kutusundakiler de sayılır.",
        P.CALISMA_EN_COK,
      ),
    );
    return false;
  };
  const baslat = (dil: P.StudyoDili, tur: P.Calisma["tur"], ad: string) => {
    const c = P.yeniCalisma(
      dil,
      tur,
      P.bosAd(
        ad,
        [...liste, ...cop].map((x) => x.ad),
      ),
    );
    if (sakla(c)) ac(c.id);
  };
  const projeAc = (e: FormEvent) => {
    e.preventDefault();
    baslat(
      proje.dil,
      "proje",
      proje.ad.trim() || cev("{0} projesi", P.STUDYO_DILLERI[proje.dil].ad),
    );
  };
  const copeAt = (c: P.Calisma) => {
    if (!sakla({ ...c, silindi: Date.now() })) return;
    setGeriAl(c);
    setIleti(cev("“{0}” çöp kutusuna taşındı.", c.ad));
    yenile();
  };
  const cikar = (c: P.Calisma) => {
    const { silindi: _, ...kalan } = c;
    if (!sakla(kalan)) return;
    setGeriAl(null);
    setIleti(cev("“{0}” geri alındı.", c.ad));
    yenile();
  };

  const acik = durum.acik;
  if (acik && !kurtar)
    return (
      <CalismaAlani
        key={acik.id}
        profil={profil}
        ilk={acik}
        onListe={() => yenile()}
        onNavigate={props.onNavigate}
        onDers={props.onDers}
      />
    );
  return (
    <Shell
      screen="editor"
      trail={[cev("Kod editörü"), cev("Kod Stüdyosu (deneysel)")]}
      unsavedFiles={() => []}
      onBack={() => props.onNavigate("editor")}
      onTrail={(i) => i === 0 && props.onNavigate("editor")}
      backLabel={cev("Geri: kod editörü")}
      onNavigate={props.onNavigate}
      status={<span>{cev("Çalışmalar profilinde saklanır.")}</span>}
    >
      <div className="pb-st-giris">
        <header>
          <h1>{cev("Kod Stüdyosu")}</h1>
          <p>
            {cev(
              "Deneysel prototip. Burada yaptıkların profiline kaydedilir; bugünkü Kod editörü ve taslakların olduğu gibi durur.",
            )}
          </p>
        </header>
        {ileti && (
          <p role="status" className="pb-notice pb-st-ileti">
            {ileti}
            {geriAl && (
              <button
                type="button"
                className="pb-button"
                onClick={() => cikar(geriAl)}
              >
                <Icon name="undo" size={14} />
                {cev("Geri al")}
              </button>
            )}
          </p>
        )}
        {bozuk > 0 && (
          <p className="pb-notice">
            {cev(
              "{0} kayıt okunamadı. Silinmedi ve değiştirilmedi; profil yedeğinden geri yükleyebilirsin.",
              bozuk,
            )}
          </p>
        )}
        <div className="pb-st-baslat">
          <section aria-labelledby="pb-st-hizli">
            <h2 id="pb-st-hizli">{cev("Hızlı çalışma")}</h2>
            <p>{cev("Tek dosya aç, yaz ve hemen çalıştır.")}</p>
            <div className="pb-st-diller">
              {DILLER.map(([dil, x]) => (
                <button
                  key={dil}
                  type="button"
                  className="pb-button"
                  onClick={() =>
                    baslat(dil, "hizli", cev("{0} denemesi", x.ad))
                  }
                >
                  <Icon name="code" size={16} />
                  {x.ad}
                </button>
              ))}
            </div>
          </section>
          <section aria-labelledby="pb-st-proje">
            <h2 id="pb-st-proje">{cev("Yeni proje")}</h2>
            <p>{cev("Dosyalarını klasörlere ayır, sekmelerle çalış.")}</p>
            <form onSubmit={projeAc}>
              <label>
                {cev("Proje adı")}
                <input
                  className="pb-input"
                  value={proje.ad}
                  maxLength={60}
                  onChange={(e) => setProje({ ...proje, ad: e.target.value })}
                />
              </label>
              <label>
                {cev("Dil")}
                <select
                  className="pb-input"
                  value={proje.dil}
                  onChange={(e) =>
                    setProje({
                      ...proje,
                      dil: e.target.value as P.StudyoDili,
                    })
                  }
                >
                  {DILLER.map(([dil, x]) => (
                    <option key={dil} value={dil}>
                      {x.ad}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="pb-button pb-button-primary">
                {cev("Proje oluştur")}
              </button>
            </form>
          </section>
        </div>
        <section aria-labelledby="pb-st-son">
          <h2 id="pb-st-son">{cev("Son çalışmalar")}</h2>
          {liste.length === 0 ? (
            <p>
              {cev(
                "Henüz çalışma yok. Yukarıdan bir dil seçersen ilk çalışman burada görünür.",
              )}
            </p>
          ) : (
            <ul className="pb-st-liste">
              {liste.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => ac(c.id)}>
                    <strong>{c.ad}</strong>
                    <span>
                      {P.STUDYO_DILLERI[c.dil].ad},{" "}
                      {c.tur === "hizli"
                        ? cev("hızlı çalışma")
                        : cev("proje, {0} dosya", c.dosyalar.length)}
                    </span>
                    <time dateTime={new Date(c.zaman).toISOString()}>
                      {tarih(c.zaman)}
                    </time>
                  </button>
                  <button
                    type="button"
                    className="pb-icon-button"
                    aria-label={cev("“{0}” çalışmasını sil", c.ad)}
                    title={cev("Çöp kutusuna taşı")}
                    onClick={() => copeAt(c)}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
        {cop.length > 0 && (
          <details>
            <summary>{cev("Çöp kutusu ({0})", cop.length)}</summary>
            <ul className="pb-st-liste">
              {cop.map((c) => (
                <li key={c.id}>
                  <span className="pb-st-copte">{c.ad}</span>
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => cikar(c)}
                  >
                    {cev("Geri al")}
                  </button>
                  <button
                    type="button"
                    className="pb-button pb-button-danger"
                    onClick={() => setSilinecek(c)}
                  >
                    {cev("Kalıcı sil")}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
      {acik && kurtar && (
        <Dialog
          titleId="pb-st-kurtar"
          className="pb-exit"
          onClose={() => {
            setKurtar(null);
            yenile();
          }}
        >
          <h2 id="pb-st-kurtar">{cev("Kaydedilmemiş değişiklik bulundu")}</h2>
          <p>
            {cev(
              "“{0}” son kapanışta kaydedilemedi. Kurtarırsan aşağıdaki dosyalar o anki metinle açılır.",
              acik.ad,
            )}
          </p>
          <ul>
            {Object.keys(kurtar).map((y) => (
              <li key={y}>{y}</li>
            ))}
          </ul>
          <div className="pb-actions">
            <button
              type="button"
              className="pb-button pb-button-primary"
              data-autofocus
              onClick={() => {
                const c = P.metinleriIsle(acik, kurtar);
                if (!sakla(c)) return;
                P.taslakYaz(profil, c.id, {});
                setKurtar(null);
                yenile(c);
              }}
            >
              {cev("Kurtar")}
            </button>
            <button
              type="button"
              className="pb-button"
              onClick={() => {
                P.taslakYaz(profil, acik.id, {});
                setKurtar(null);
              }}
            >
              {cev("Değişiklikleri at")}
            </button>
          </div>
        </Dialog>
      )}
      {silinecek && (
        <Dialog
          titleId="pb-st-sil"
          className="pb-exit"
          onClose={() => setSilinecek(null)}
        >
          <h2 id="pb-st-sil">{cev("Kalıcı olarak silinsin mi?")}</h2>
          <p>
            {cev(
              "“{0}” ve içindeki {1} dosya silinir. Bu işlem geri alınamaz.",
              silinecek.ad,
              silinecek.dosyalar.length,
            )}
          </p>
          <div className="pb-actions">
            <button
              type="button"
              className="pb-button"
              data-autofocus
              onClick={() => setSilinecek(null)}
            >
              {cev("Vazgeç")}
            </button>
            <button
              type="button"
              className="pb-button pb-button-danger"
              onClick={() => {
                P.kaliciSil(profil, silinecek.id);
                setSilinecek(null);
                yenile();
              }}
            >
              {cev("Kalıcı sil")}
            </button>
          </div>
        </Dialog>
      )}
    </Shell>
  );
}
const bosDegilse = (t: Record<string, string>) =>
  Object.keys(t).length ? t : null;
