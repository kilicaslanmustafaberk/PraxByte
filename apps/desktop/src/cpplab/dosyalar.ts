import { type RefObject, useEffect, useRef, useState } from "react";
import { cev } from "../dil/index.ts";
import type { CodeEditor } from "../editor/types";
import { adDenetle, LAB_DOSYA_EN_COK, LAB_KOD_EN_COK } from "../lab/dosyalar";
import {
  type Draft,
  deleteDraft,
  listCppTrash,
  loadWorkspace,
  purgeCppFile,
  renameCppFile,
  restoreCppFile,
  type SessionKey,
  saveDraft,
  type TrashedCppFile,
} from "../profile/api";

const bas = { line: 1, column: 1 };
const ilk = { anchor: bas, head: bas, scrollTop: 0 };

/** Arka uçtan gelen hata iletisi; tanınmazsa genel metin. */
function ileti(e: unknown, genel: string): string {
  const m = typeof e === "string" ? e : e instanceof Error ? e.message : "";
  return m && m.length < 200 ? m : genel;
}

/** Harf büyüklüğünden bağımsız ad karşılaştırması (arka uçla aynı kural). */
export function ayniAd(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

/** Yalnız profil taslakları. Bu modülün derleyiciyle bağlantısı yok. */
export function useCppDosyalari(
  session: SessionKey | null,
  editor: RefObject<CodeEditor | null>,
  profilId: string | null = null,
) {
  const belgeler = useRef(new Map<string, Draft>());
  const surum = useRef<number | null>(null);
  const [hazir, setHazir] = useState(false);
  const [uyari, setUyari] = useState("");
  const [durum, setDurum] = useState("");
  const [dosya, setDosya] = useState<string | null>(null);
  const acik = useRef<string | null>(null);
  const kirli = useRef(false);
  const zaman = useRef<number | undefined>(undefined);
  const sira = useRef(Promise.resolve(true));
  const geciyor = useRef(false);
  /** Ekrandan çıkılıyor; `geciyor` da açıktır. */
  const ayriliyor = useRef(false);
  const suren = useRef<Promise<void>>(Promise.resolve());
  const [cop, setCop] = useState<TrashedCppFile[]>([]);
  const [sonSilinen, setSonSilinen] = useState<string | null>(null);
  const sonAnahtar = profilId ? `cpp-son-${profilId}` : null;
  const [sonDosya] = useState(() =>
    sonAnahtar ? localStorage.getItem(sonAnahtar) : null,
  );

  async function copuYenile() {
    if (!session) return;
    try {
      setCop(await listCppTrash(session));
    } catch {
      setCop([]);
    }
  }

  useEffect(() => {
    let canli = true;
    if (session)
      void loadWorkspace(session).then(
        (w) => {
          if (!canli) return;
          surum.current = w.revision;
          belgeler.current = new Map(
            w.drafts
              .filter(
                (d) => d.id.startsWith("cpp-") && d.context.language === "cpp",
              )
              .map((d) => [d.id, d]),
          );
          setHazir(true);
          void listCppTrash(session).then(
            (c) => canli && setCop(c),
            () => {},
          );
        },
        () => {
          if (canli)
            setUyari(
              cev("Profil dosyaları yüklenemedi. Dosya işlemleri kapalı."),
            );
        },
      );
    return () => {
      canli = false;
      window.clearTimeout(zaman.current);
    };
  }, [session]);

  async function yaz(d: Draft) {
    if (!session || surum.current === null) return false;
    try {
      setDurum("Kaydediliyor…");
      surum.current = await saveDraft(session, surum.current, d);
      belgeler.current.set(d.id, d);
      setDurum("Kaydedildi");
      setUyari("");
      return true;
    } catch (e) {
      setDurum("Kaydedilemedi");
      setUyari(
        ileti(
          e,
          cev(
            "Kayıt başarısız. Belgeyi değiştirmeden önce metni koru ve kaydı yeniden dene.",
          ),
        ),
      );
      return false;
    }
  }
  /**
   * Kayıt sürümünü değiştiren işler tek sırada yürür. Yoksa geri yükleme sürerken başlayan
   * otomatik kayıt eski sürümle gider ve reddedilirdi.
   */
  function siraya(is: () => Promise<boolean>): Promise<boolean> {
    sira.current = sira.current.then(is, is);
    return sira.current;
  }
  function kaydet(): Promise<boolean> {
    window.clearTimeout(zaman.current);
    return siraya(() =>
      (async () => {
        if (!kirli.current) return true;
        const ed = editor.current,
          id = acik.current;
        if (!ed || !id) return false;
        const code = ed.getValue();
        if (Array.from(code).length > LAB_KOD_EN_COK || code.includes("\0")) {
          setUyari(
            cev(
              "Kod en fazla 20.000 karakter olabilir ve boş karakter içeremez. Dosya kaydedilmedi.",
            ),
          );
          return false;
        }
        const ok = await yaz({
          id,
          code,
          context: { language: "cpp", view: ed.getViewState(), step: 0 },
        });
        if (ok) {
          kirli.current = ed.getValue() !== code;
          if (kirli.current) setDurum(cev("Değiştirildi"));
        }
        return ok && !kirli.current;
      })().catch(() => {
        setUyari(cev("Kayıt tamamlanamadı. Belge açık tutuldu."));
        return false;
      }),
    );
  }
  /** Öğrenci yazdıysa `true`; belge değişirken editöre konan metin değişiklik sayılmaz. */
  function degisti(): boolean {
    if (!acik.current || geciyor.current) return false;
    kirli.current = true;
    setDurum(cev("Değiştirildi"));
    window.clearTimeout(zaman.current);
    zaman.current = window.setTimeout(() => void kaydet(), 650);
    return true;
  }
  /** Kayıt bitene kadar bekler ve editörü kilitler; kaydedilemezse editör açılır ve hata verir. */
  async function ayrilmayaHazirla() {
    // Dosya seçme, adlandırma ya da silme sürüyorsa önce o biter.
    while (geciyor.current && !ayriliyor.current) await suren.current;
    if (ayriliyor.current) return;
    ayriliyor.current = true;
    geciyor.current = true;
    if (acik.current) editor.current?.setReadOnly(true);
    if (!(await kaydet())) {
      ayrilmadi();
      throw new Error("kaydedilemedi");
    }
  }
  function ayrilmadi() {
    ayriliyor.current = false;
    geciyor.current = false;
    editor.current?.setReadOnly(!acik.current);
  }
  function gec(is: () => Promise<boolean>): Promise<void> {
    if (geciyor.current) return Promise.resolve();
    const p = gecIc(is);
    suren.current = p.catch(() => {});
    return p;
  }
  async function gecIc(is: () => Promise<boolean>) {
    geciyor.current = true;
    const ed = editor.current;
    if (acik.current) ed?.setReadOnly(true);
    let ayrildi = false;
    try {
      if (await kaydet()) ayrildi = await is();
    } finally {
      if (!ayrildi) {
        ed?.setReadOnly(!acik.current);
        geciyor.current = false;
      }
    }
  }
  function sec(id: string | null, sonra: () => void, kopya?: string) {
    return gec(async () => {
      const ed = editor.current;
      if (!ed) return false;
      if (kopya !== undefined && id) {
        const mevcut = [...belgeler.current.keys()].map(
          (k) => `lab-${k.slice(4)}`,
        );
        const mesaj =
          adDenetle(id.slice(4), mevcut) ??
          ([...belgeler.current.keys()].some((k) => ayniAd(k, id))
            ? cev(
                "Bu adla bir dosya zaten var (büyük-küçük harf farkı ayrı ad sayılmaz).",
              )
            : null);
        if (mesaj || mevcut.length >= LAB_DOSYA_EN_COK) {
          setUyari(
            mesaj ?? cev("Profil başına en fazla 64 C++ dosyası saklanabilir."),
          );
          return false;
        }
        if (
          !(await yaz({
            id,
            code: kopya,
            context: { language: "cpp", view: ilk, step: 0 },
          }))
        )
          return false;
      }
      const belge = id ? belgeler.current.get(id) : null;
      if (id && !belge) return false;
      sonra();
      acik.current = id;
      setDosya(id);
      if (sonAnahtar) {
        if (id) localStorage.setItem(sonAnahtar, id);
        else localStorage.removeItem(sonAnahtar);
      }
      if (hazir) setUyari("");
      if (belge) {
        ed.setValue(belge.code ?? "");
        ed.setDiagnostics([]);
        ed.setViewState(belge.context.view);
        setDurum("Kaydedildi");
      }
      return false;
    });
  }
  /** Açık dosyayı önce kaydeder, sonra yeniden adlandırır. */
  function yenidenAdlandir(yeniAd: string, bitti?: (id: string) => void) {
    return gec(async () => {
      const eski = acik.current;
      if (!eski || !session || surum.current === null) return false;
      const t = yeniAd.trim();
      const id = `cpp-${t}`;
      const digerleri = [...belgeler.current.keys()].filter((k) => k !== eski);
      const mesaj =
        adDenetle(
          t,
          digerleri.map((k) => `lab-${k.slice(4)}`),
        ) ??
        (digerleri.some((k) => ayniAd(k, id))
          ? cev(
              "Bu adla bir dosya zaten var (büyük-küçük harf farkı ayrı ad sayılmaz).",
            )
          : null);
      if (mesaj) {
        setUyari(mesaj);
        return false;
      }
      if (id === eski) return false;
      try {
        surum.current = await renameCppFile(session, surum.current, eski, id);
      } catch (e) {
        setUyari(ileti(e, cev("Dosya yeniden adlandırılamadı.")));
        return false;
      }
      const belge = belgeler.current.get(eski);
      belgeler.current.delete(eski);
      if (belge) belgeler.current.set(id, { ...belge, id });
      acik.current = id;
      bitti?.(id);
      setDosya(id);
      setUyari("");
      if (sonAnahtar) localStorage.setItem(sonAnahtar, id);
      setDurum("Kaydedildi");
      return false;
    });
  }
  /** Açık dosyayı kaydedip çöp kutusuna taşır. `sonra` editörü bir örneğe döndürür. */
  function sil(sonra: () => void) {
    return gec(async () => {
      const id = acik.current;
      if (!id || !session || surum.current === null) return false;
      try {
        surum.current = await deleteDraft(session, surum.current, id);
      } catch (e) {
        setUyari(ileti(e, cev("Dosya silinemedi.")));
        return false;
      }
      belgeler.current.delete(id);
      kirli.current = false;
      acik.current = null;
      setDosya(null);
      if (sonAnahtar) localStorage.removeItem(sonAnahtar);
      setSonSilinen(id);
      setDurum("");
      setUyari("");
      sonra();
      await copuYenile();
      return false;
    });
  }
  /** Çöp kutusundaki dosyayı geri yükler; açık belge değişmez. */
  async function geriYukle(id: string) {
    if (!session || surum.current === null) return false;
    const ok = await kaydet();
    if (!ok) return false;
    return siraya(async () => {
      if (surum.current === null) return false;
      try {
        surum.current = await restoreCppFile(session, surum.current, id);
        const w = await loadWorkspace(session);
        surum.current = w.revision;
        const d = w.drafts.find((x) => x.id === id);
        if (d) belgeler.current.set(id, d);
        if (sonSilinen === id) setSonSilinen(null);
        setUyari("");
        await copuYenile();
        return true;
      } catch (e) {
        setUyari(ileti(e, cev("Dosya geri yüklenemedi.")));
        return false;
      }
    });
  }
  async function kaliciSil(id: string) {
    if (!session || surum.current === null) return false;
    const ok = await kaydet();
    if (!ok) return false;
    return siraya(async () => {
      if (surum.current === null) return false;
      try {
        surum.current = await purgeCppFile(session, surum.current, id);
        if (sonSilinen === id) setSonSilinen(null);
        await copuYenile();
        return true;
      } catch (e) {
        setUyari(ileti(e, cev("Dosya kalıcı olarak silinemedi.")));
        return false;
      }
    });
  }
  return {
    yenidenAdlandir,
    sil,
    geriYukle,
    kaliciSil,
    cop,
    sonSilinen,
    sonDosya,
    hazir,
    durum,
    uyari,
    dosya,
    /** Son kaydın çalışma alanı sürümü; dosyadan derlemede kullanılır (0.7.7B). */
    surum: () => surum.current,
    degisti,
    kaydet,
    ayrilmayaHazirla,
    ayrilmadi,
    sec,
    isimler: [...belgeler.current.keys()].sort((a, b) =>
      a.localeCompare(b, "tr"),
    ),
  };
}
