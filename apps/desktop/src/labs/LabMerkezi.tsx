import { useLayoutEffect, useRef } from "react";
import { ornekIste } from "../app/labOrnek";
import { type Screen, Shell } from "../app/Shell";
import { Kapak } from "../lessons/Kapak";
import { readUnsaved, writeSession } from "../session";
import { type LabId, Onizleme } from "./Onizleme";
import "../lessons/dersler.css";
import "./labs.css";

interface Laboratuvar {
  id: LabId;
  ad: string;
  tanim: string;
  /** Laboratuvarın bugün yapamadığı şey; açıkça yazılır. */
  sinir?: string;
}

const LABLAR: Laboratuvar[] = [
  {
    id: "asm8086",
    ad: "Assembly 8086",
    tanim:
      "Kendi 8086 programını yaz, komut komut ilerlet ve yazmaçların nasıl değiştiğini gör.",
  },
  {
    id: "cpp",
    ad: "C++20",
    tanim:
      "Hazır programları gerçek derleyiciyle çalıştır, klavyeden yanıt ver ve çıktıyı gör.",
    sinir:
      "Kendi dosyanı yazıp saklayabilirsin. Çalıştırma şimdilik yalnız hazır örneklerde açık.",
  },
  {
    id: "tsql",
    ad: "Görsel SQL",
    tanim: "Bir sorgunun tablolardan sonuca nasıl ulaştığını adım adım izle.",
    sinir:
      "Hazır sorgularla çalışır. Kendi sorgunu çalıştırmaz ve SQL Server’a bağlanmaz.",
  },
];

/** Üç laboratuvarın ortak giriş sayfası (0.9.1). Editör ya da derleyici burada yüklenmez. */
export default function LabMerkezi(props: {
  onNavigate: (s: Screen) => void;
  onOpenCppLab: () => void;
  onOpenSql: () => void;
}) {
  const baslik = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (document.activeElement === document.body)
      baslik.current?.focus({ preventScroll: true });
  }, []);
  const ac: Record<LabId, () => void> = {
    asm8086: () => props.onNavigate("lab"),
    cpp: props.onOpenCppLab,
    tsql: props.onOpenSql,
  };
  const ornekle = (id: LabId) => {
    if (id === "asm8086") ornekIste("lab", "ornek:mov");
    else if (id === "cpp") ornekIste("cpplab", "iki-sayi-toplam");
    else
      writeSession("praxbyte.sqlgorsel", {
        vt: "universite",
        ornek: "ogrenci-bolum",
      });
    ac[id]();
  };
  return (
    <Shell
      screen="labs"
      trail={["Laboratuvarlar"]}
      unsavedFiles={readUnsaved}
      onBack={() => props.onNavigate("home")}
      onNavigate={props.onNavigate}
    >
      <div className="pb-lablar">
        <header>
          <h1 ref={baslik} tabIndex={-1}>
            Laboratuvarlar
          </h1>
          <p>Çalıştır, gözlemle, yeniden dene. Üçü de internetsiz çalışır.</p>
        </header>
        <ul className="pb-lab-kartlari">
          {LABLAR.map((l) => (
            <li key={l.id} className="pb-lab-karti" data-egitim={l.id}>
              <Kapak egitim={l.id} olcu="(max-width: 900px) 100vw, 34vw" />
              <div className="pb-lab-karti-ic">
                <h2>{l.ad}</h2>
                <p>{l.tanim}</p>
                <Onizleme lab={l.id} />
                {l.sinir && <p className="pb-lab-sinir">{l.sinir}</p>}
                <div className="pb-actions">
                  <button
                    type="button"
                    className="pb-button pb-button-primary"
                    aria-label={`Laboratuvarı aç: ${l.ad}`}
                    onClick={ac[l.id]}
                  >
                    Laboratuvarı aç
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    aria-label={`Örnekle başla: ${l.ad}`}
                    onClick={() => ornekle(l.id)}
                  >
                    Örnekle başla
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <details className="pb-lab-fark">
          <summary>Laboratuvar ile kod editörü arasındaki fark</summary>
          <p>
            Laboratuvar çalıştırıp gözlemlemek içindir: program çalışır ya da
            sorgu adım adım izlenir, değerlerin değiştiğini görürsün.
          </p>
          <p>
            Kod editörü okumak içindir: beş dilde örnek dosya açar ve satırları
            açıklar, kodu çalıştırmaz.
          </p>
          <button
            type="button"
            className="pb-button"
            onClick={() => props.onNavigate("editor")}
          >
            Kod editörünü aç
          </button>
        </details>
      </div>
    </Shell>
  );
}
