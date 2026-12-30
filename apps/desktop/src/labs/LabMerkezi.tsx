import { useLayoutEffect, useRef } from "react";
import { ornekIste } from "../app/labOrnek";
import { type Screen, Shell } from "../app/Shell";
import { devreTasi } from "../devre/tasi";
import { cev, cevAd } from "../dil";
import { isle } from "../gitdepo/depo.ts";
import { depoTasi } from "../gitdepo/tasi.ts";
import { laboratuvaraTasi } from "../jslab/tasi";
import { kodLabaTasi } from "../kodlab/tasi";
import { Kapak } from "../lessons/Kapak";
import { readUnsaved, writeSession } from "../session";
import { webLabaTasi } from "../weblab/tasi";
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
    tanim: cev(
      "Kendi 8086 programını yaz, komut komut ilerlet ve yazmaçların nasıl değiştiğini gör.",
    ),
  },
  {
    id: "cpp",
    ad: "C++20",
    tanim: cev(
      "Kendi C++ programını yaz ya da hazır bir programı aç; gerçek derleyiciyle çalıştır, klavyeden yanıt ver ve çıktıyı gör.",
    ),
    sinir: cev(
      "Çalıştırmak için derleyici paketi gerekir. Paketi Ayarlar → Bileşenler bölümünden kurabilirsin.",
    ),
  },
  {
    id: "tsql",
    ad: "SQL",
    tanim: cev(
      "Kendi sorgunu on örnek veritabanında çalıştır ya da hazır bir sorgunun sonuca nasıl ulaştığını adım adım izle.",
    ),
    sinir: cev(
      "Sorgular SQLite motorunda çalışır. Gerçek MySQL ya da SQL Server için aşağıdaki düğmeyi kullan.",
    ),
  },
  {
    id: "javascript",
    ad: "JavaScript",
    tanim: cev(
      "Kendi programını yaz ve hemen çalıştır; konsolu ve küçük bir sayfayı yan yana gör.",
    ),
    sinir: cev(
      "Kod uygulamadan ayrı bir motorda çalışır; dosyalarına ve internete ulaşamaz. Sayfa bölümü tarayıcının sade bir modelidir.",
    ),
  },
  {
    id: "web",
    ad: cevAd("HTML, CSS ve JavaScript"),
    tanim: cev(
      "Sayfanı yazdıkça gör; telefon, tablet ve masaüstü genişliğinde dene, öğelerin kutu ölçülerine bak.",
    ),
    sinir: cev(
      "Önizleme uygulamadan yalıtılmıştır: internete, dosyalarına ve PraxByte verilerine ulaşamaz. JavaScript yalnız sen çalıştırınca ayrı bir motorda işler.",
    ),
  },
  {
    id: "python",
    ad: "Python",
    tanim: cev(
      "Kendi programını yaz, çalışırken yanıt ver ve her satırda değişkenlerin nasıl değiştiğini izle.",
    ),
    sinir: cev(
      "Gerçek Python 3.14 çalışır; NumPy gibi ek paketler, pencereler ve internet yoktur.",
    ),
  },
  {
    id: "c",
    ad: "C",
    tanim: cev(
      "C programını gerçek derleyiciyle derle, uyarıları Türkçe oku ve programına klavyeden veri ver.",
    ),
    sinir: cev(
      "C17 ve standart kitaplık kullanılır; windows.h ve birden çok dosyalı derleme yoktur.",
    ),
  },
  {
    id: "elektronik",
    ad: cev("Devre ve Arduino"),
    tanim: cev(
      "Pil, direnç, LED ve sensörleri kabloyla bağla; Arduino programını yaz ve kendi devrende çalışırken izle.",
    ),
    sinir: cev(
      "Devre bir benzetimdir: değerler hesaplanır, gerçek karta yükleme yapılmaz ve seri porta bağlanılmaz.",
    ),
  },
  {
    id: "git",
    ad: cevAd("Git ve GitHub"),
    tanim: cev(
      "Komutları sanal bir depoda dene; commit çizgisinin her adımda nasıl değiştiğini gör, sekiz görevi tamamla.",
    ),
    sinir: cev(
      "Sanal depo bilgisayarındaki dosyalara, gerçek depolara ve internete dokunmaz. En sık kullanılan komutları tanır.",
    ),
  },
];

/** Laboratuvarların ortak giriş sayfası (0.9.1). Editör ya da derleyici burada yüklenmez. */
export default function LabMerkezi(props: {
  onNavigate: (s: Screen) => void;
  onOpenCppLab: () => void;
  onOpenSql: () => void;
  onOpenJs: () => void;
  onOpenWeb: () => void;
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
    javascript: props.onOpenJs,
    web: props.onOpenWeb,
    git: () => props.onNavigate("gitlab"),
    python: () => props.onNavigate("pylab"),
    c: () => props.onNavigate("clab"),
    elektronik: () => props.onNavigate("devrelab"),
  };
  const ornekle = (id: LabId) => {
    if (id === "asm8086") ornekIste("lab", "ornek:mov");
    else if (id === "cpp") ornekIste("cpplab", "iki-sayi-toplam");
    else if (id === "javascript")
      laboratuvaraTasi({
        ad: cev("Sayıların toplamı"),
        kod: 'const sayilar = [1, 2, 3, 4, 5];\nlet toplam = 0;\n\nfor (const n of sayilar) {\n  toplam += n;\n}\n\nconsole.log("Toplam:", toplam);\n',
        html: "",
        girdi: "",
      });
    else if (id === "web")
      webLabaTasi({
        ad: cev("Kahve kartı"),
        html: '<article class="kart">\n  <img src="kahve.svg" alt="Bir fincan kahve" width="120">\n  <h1>Türk kahvesi</h1>\n  <p>Orta şekerli, bir fincan.</p>\n</article>\n',
        css: ".kart {\n  max-width: 260px;\n  padding: 20px;\n  border: 1px solid #767f76;\n  border-radius: 8px;\n  font-family: sans-serif;\n}\n\nh1 {\n  margin: 8px 0;\n  font-size: 1.5rem;\n}\n",
        js: "",
      });
    else if (id === "c")
      kodLabaTasi("c", {
        ad: "adres",
        kod: '#include <stdio.h>\n\nint main(void) {\n    int sayi = 7;\n    int *adres = &sayi;\n    *adres = 12;\n    printf("%d\\n", sayi);\n    return 0;\n}\n',
        girdi: "",
      });
    else if (id === "elektronik") devreTasi({ sahne: "buton-led" });
    else if (id === "python")
      kodLabaTasi("python", {
        ad: "toplam",
        kod: 'toplam = 0\nfor n in [1, 2, 3, 4, 5]:\n    toplam += n\nprint("Toplam:", toplam)\n',
        girdi: "",
      });
    else if (id === "git")
      depoTasi(
        isle([
          "git init",
          "echo 'Kahve listesi' > menu.txt",
          "git add menu.txt",
          "git commit -m 'Menüyü başlat'",
          "git switch -c tatli",
          "echo 'Sütlaç' > tatli.txt",
          "git add tatli.txt",
          "git commit -m 'Tatlı menüsü'",
          "git switch main",
        ]),
      );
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
      trail={[cev("Laboratuvarlar")]}
      unsavedFiles={readUnsaved}
      onBack={() => props.onNavigate("home")}
      onNavigate={props.onNavigate}
    >
      <div className="pb-lablar">
        <header>
          <h1 ref={baslik} tabIndex={-1}>
            {cev("Laboratuvarlar")}
          </h1>
          <p>
            {cev(
              "Çalıştır, gözlemle, yeniden dene. Hepsi internetsiz çalışır.",
            )}
          </p>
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
                    aria-label={cev("Laboratuvarı aç: {0}", l.ad)}
                    onClick={ac[l.id]}
                  >
                    {cev("Laboratuvarı aç")}
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    aria-label={cev("Örnekle başla: {0}", l.ad)}
                    onClick={() => ornekle(l.id)}
                  >
                    {cev("Örnekle başla")}
                  </button>
                  {l.id === "tsql" && (
                    <button
                      type="button"
                      className="pb-button"
                      onClick={() => props.onNavigate("sqlmotor")}
                    >
                      {cev("MySQL ve SQL Server")}
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <section className="pb-lab-ilk" aria-labelledby="pb-lab-donanim">
          <h2 id="pb-lab-donanim">{cev("Donanım laboratuvarı (ilk sürüm)")}</h2>
          <p>
            {cev(
              "Bilgisayarın parçalarını seç, birbirine uyup uymadığını gör, açılış sırasını izle ve dört arızayı deneyerek bul.",
            )}
          </p>
          <p className="pb-lab-sinir">
            {cev(
              "Bir benzetimdir ve henüz kendi eğitimi yoktur. Bilgisayarının donanımını okumaz.",
            )}
          </p>
          <button
            type="button"
            className="pb-button"
            onClick={() => props.onNavigate("donanimlab")}
          >
            {cev("Donanım laboratuvarını aç")}
          </button>
        </section>
        <details className="pb-lab-fark">
          <summary>
            {cev("Laboratuvar ile kod editörü arasındaki fark")}
          </summary>
          <p>
            {cev(
              "Laboratuvar çalıştırıp gözlemlemek içindir: program çalışır ya da sorgu adım adım izlenir, değerlerin değiştiğini görürsün.",
            )}
          </p>
          <p>
            {cev(
              "Kod editörü okumak içindir: beş dilde örnek dosya açar ve satırları açıklar, kodu çalıştırmaz. Oradaki örneği ilgili laboratuvarda yeni çalışma olarak açabilirsin.",
            )}
          </p>
          <button
            type="button"
            className="pb-button"
            onClick={() => props.onNavigate("editor")}
          >
            {cev("Kod editörünü aç")}
          </button>
        </details>
      </div>
    </Shell>
  );
}
