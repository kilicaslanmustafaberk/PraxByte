import { useEffect, useRef, useState } from "react";
import { hataMetni } from "../app/hataMetni";
import { cev } from "../dil";
import { type ProfileInfo, silinendenKur, silinenleriListele } from "./api";
import { Avatar } from "./avatars";
import { BACKUP_LABELS, dateText, sizeText } from "./backup";
import { kurtarmaAdi, type SilinenProfil } from "./kurtarma";
import { checkName, NAME_MAX_CHARS, similarNames } from "./names";
import "./yonet.css";

const DURUM = {
  bozuk: cev("Bozuk, geri getirilemez"),
  "yeni-surum": cev("Daha yeni bir sürümle alınmış, burada açılamaz"),
  "koruma-taninmiyor": cev("Bu sürümün tanımadığı bir korumayla saklanmış"),
  "baska-profil": cev("Dosya başka bir profile ait"),
} as const;

/** Silinen profilin yedeğinden yeni profil kurma (0130). Var olan hiçbir profile yazmaz. */
export default function Kurtar({
  profiller,
  bitir,
}: {
  profiller: readonly ProfileInfo[];
  /** Profil kurulduysa sonuç iletisiyle, vazgeçildiyse boş metinle çağrılır. */
  bitir: (m: string) => void;
}) {
  const [liste, setListe] = useState<SilinenProfil[] | null>(null);
  const [secim, setSecim] = useState<{ kimlik: string; ad: string } | null>(
    null,
  );
  const [isim, setIsim] = useState("");
  const [hata, setHata] = useState("");
  const [mesgul, setMesgul] = useState(false);
  const kilit = useRef(false);
  const baslik = useRef<HTMLHeadingElement>(null);
  const alan = useRef<HTMLInputElement>(null);
  useEffect(() => {
    baslik.current?.focus();
    silinenleriListele().then(setListe, (e) => {
      setListe([]);
      setHata(hataMetni(e));
    });
  }, []);
  const acik = secim && `${secim.kimlik}/${secim.ad}`;
  useEffect(() => {
    if (acik) alan.current?.select();
  }, [acik]);

  const adlar = profiller.map((p) => p.displayName);
  const kontrol = checkName(isim);
  const benzer = kontrol.ok ? similarNames(kontrol.name, adlar) : [];

  const kur = async (avatar: number) => {
    if (!secim || !kontrol.ok || kilit.current) return;
    kilit.current = true;
    setMesgul(true);
    setHata("");
    try {
      const p = await silinendenKur(
        secim.kimlik,
        secim.ad,
        kontrol.name,
        avatar,
      );
      bitir(cev("{0} yedekten yeni profil olarak açıldı.", p.displayName));
    } catch (e) {
      setHata(hataMetni(e));
    } finally {
      kilit.current = false;
      setMesgul(false);
    }
  };

  return (
    <section
      className="pb-profile-panel pb-yonet"
      aria-labelledby="pb-kurtar-ad"
    >
      <h1 ref={baslik} tabIndex={-1} id="pb-kurtar-ad">
        {cev("Silinen profili geri getir")}
      </h1>
      <p>
        {cev(
          "Seçtiğin yedek yeni bir profil olarak açılır. Yedek dosyası ve şu anki profiller değişmez. Yedekten sonra yapılan çalışmalar geri gelmez.",
        )}
      </p>
      {!liste && <p role="status">{cev("Yedekler okunuyor…")}</p>}
      {hata && !secim && <p role="alert">{hata}</p>}
      {liste?.length === 0 && !hata && (
        <p>{cev("Yedeği duran silinmiş profil yok.")}</p>
      )}
      {liste?.map((s) => {
        const son = s.yedekler.find((y) => y.isim) ?? s.yedekler[0];
        const ad = son?.isim ?? cev("Adı okunamayan profil");
        return (
          <section key={s.kimlik} aria-label={ad} className="pb-backup">
            <h2 className="pb-inline-actions">
              <Avatar index={son?.avatar ?? 0} size={32} />
              {ad}
            </h2>
            <ul className="pb-backup-list">
              {s.yedekler.map((y) => {
                const tarih = dateText(y.yedek.zaman);
                const secili =
                  secim?.kimlik === s.kimlik && secim.ad === y.yedek.ad;
                return (
                  <li key={y.yedek.ad}>
                    <div>
                      <strong>{tarih}</strong>
                      <small>
                        {BACKUP_LABELS[y.yedek.tur]} · {sizeText(y.yedek.boyut)}
                      </small>
                      <small>
                        {y.durum === "hazir" ? (
                          cev(
                            "Tamamlanan ders: {0} · Not: {1} · Proje: {2}",
                            y.ders,
                            y.notlar,
                            y.proje,
                          )
                        ) : (
                          <span className="pb-backup-bad">
                            {DURUM[y.durum]}
                          </span>
                        )}
                      </small>
                    </div>
                    {y.durum === "hazir" && !secili && (
                      <button
                        type="button"
                        className="pb-button"
                        disabled={mesgul}
                        aria-label={cev(
                          "{0} profilinin {1} yedeğini seç",
                          ad,
                          tarih,
                        )}
                        onClick={() => {
                          setHata("");
                          setIsim(kurtarmaAdi(ad, adlar));
                          setSecim({ kimlik: s.kimlik, ad: y.yedek.ad });
                        }}
                      >
                        {cev("Bu yedeği seç")}
                      </button>
                    )}
                    {secili && (
                      <form
                        className="pb-backup-confirm pb-kurtar-form"
                        onSubmit={(e) => {
                          e.preventDefault();
                          void kur(y.avatar);
                        }}
                      >
                        <label>
                          {cev("Yeni profilin adı")}
                          <input
                            ref={alan}
                            className="pb-input"
                            value={isim}
                            maxLength={NAME_MAX_CHARS * 2}
                            autoComplete="off"
                            disabled={mesgul}
                            aria-invalid={!kontrol.ok}
                            aria-describedby="pb-kurtar-not"
                            onChange={(e) => setIsim(e.target.value)}
                          />
                        </label>
                        <p id="pb-kurtar-not" aria-live="polite">
                          {!kontrol.ok
                            ? kontrol.reason
                            : benzer.length > 0
                              ? cev(
                                  "Benzer adlı profil var: {0}. Karışmaması için farklı bir ad seçebilirsin.",
                                  benzer.join(", "),
                                )
                              : cev(
                                  "Yeni profil ayrı bir kimlik alır; başka profile karışmaz.",
                                )}
                        </p>
                        {hata && <p role="alert">{hata}</p>}
                        <div className="pb-inline-actions">
                          <button
                            type="submit"
                            className="pb-button pb-button-primary"
                            disabled={mesgul || !kontrol.ok}
                          >
                            {mesgul
                              ? cev("İşlem sürüyor…")
                              : cev("Yeni profil olarak aç")}
                          </button>
                          <button
                            type="button"
                            className="pb-button"
                            disabled={mesgul}
                            onClick={() => {
                              setSecim(null);
                              setHata("");
                            }}
                          >
                            {cev("Vazgeç")}
                          </button>
                        </div>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <div className="pb-inline-actions">
        <button
          type="button"
          className="pb-button"
          disabled={mesgul}
          onClick={() => bitir("")}
        >
          {cev("Geri")}
        </button>
      </div>
    </section>
  );
}
