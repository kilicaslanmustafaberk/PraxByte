import { type RefObject, useEffect, useRef, useState } from "react";
import type { CodeEditor } from "../editor/types";
import { adDenetle, LAB_DOSYA_EN_COK, LAB_KOD_EN_COK } from "../lab/dosyalar";
import {
  type Draft,
  loadWorkspace,
  type SessionKey,
  saveDraft,
} from "../profile/api";

const bas = { line: 1, column: 1 };
const ilk = { anchor: bas, head: bas, scrollTop: 0 };

/** Yalnız profil taslakları. Bu modülün derleyiciyle bağlantısı yok. */
export function useCppDosyalari(
  session: SessionKey | null,
  editor: RefObject<CodeEditor | null>,
) {
  const belgeler = useRef(new Map<string, Draft>());
  const surum = useRef<number | null>(null);
  const [hazir, setHazir] = useState(false);
  const [uyari, setUyari] = useState("");
  const [durum, setDurum] = useState("");
  const [ad, setAd] = useState("");
  const [dosya, setDosya] = useState<string | null>(null);
  const acik = useRef<string | null>(null);
  const kirli = useRef(false);
  const zaman = useRef<number | undefined>(undefined);
  const sira = useRef(Promise.resolve(true));
  const geciyor = useRef(false);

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
        },
        () => {
          if (canli)
            setUyari("Profil dosyaları yüklenemedi. Dosya işlemleri kapalı.");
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
    } catch {
      setDurum("Kaydedilemedi");
      setUyari(
        "Kayıt başarısız. Belgeyi değiştirmeden önce metni koru ve kaydı yeniden dene.",
      );
      return false;
    }
  }
  function kaydet(): Promise<boolean> {
    window.clearTimeout(zaman.current);
    sira.current = sira.current
      .then(async () => {
        if (!kirli.current) return true;
        const ed = editor.current,
          id = acik.current;
        if (!ed || !id) return false;
        const code = ed.getValue();
        if (Array.from(code).length > LAB_KOD_EN_COK || code.includes("\0")) {
          setUyari(
            "Kod en fazla 20.000 karakter olabilir ve boş karakter içeremez. Dosya kaydedilmedi.",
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
          if (kirli.current) setDurum("Değiştirildi");
        }
        return ok && !kirli.current;
      })
      .catch(() => {
        setUyari("Kayıt tamamlanamadı. Belge açık tutuldu.");
        return false;
      });
    return sira.current;
  }
  function degisti() {
    if (!acik.current || geciyor.current) return;
    kirli.current = true;
    setDurum("Değiştirildi");
    window.clearTimeout(zaman.current);
    zaman.current = window.setTimeout(() => void kaydet(), 650);
  }
  async function gec(is: () => Promise<boolean>) {
    if (geciyor.current) return;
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
        const mesaj = adDenetle(id.slice(4), mevcut);
        if (mesaj || mevcut.length >= LAB_DOSYA_EN_COK) {
          setUyari(
            mesaj ?? "Profil başına en fazla 64 C++ dosyası saklanabilir.",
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
        setAd("");
      }
      const belge = id ? belgeler.current.get(id) : null;
      if (id && !belge) return false;
      sonra();
      acik.current = id;
      setDosya(id);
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
  return {
    hazir,
    durum,
    uyari,
    ad,
    setAd,
    dosya,
    degisti,
    kaydet,
    gec,
    sec,
    isimler: [...belgeler.current.keys()],
  };
}
