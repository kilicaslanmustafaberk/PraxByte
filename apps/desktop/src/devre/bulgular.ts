/** Çözümden Türkçe bulgular çıkarır: ne oldu, neden, nasıl düzelir. Ölçüler benzetimin hesabıdır. */
import { cev } from "../dil/index.ts";
import { dugumler } from "./cozucu.ts";
import { akimYaz, COKLU_LED, PARCALAR, sayiYaz } from "./parcalar.ts";
import type { Bacaklar, Bulgu, Cozum, Devre, Parca } from "./tip.ts";

/** Bir parçanın ekrandaki adı: "LED d1". */
export const parcaAdi = (p: Parca) =>
  `${p.tur === "sicaklik" ? cev("Sıcaklık sensörü") : p.tur === "ldr" ? cev("Işık sensörü") : p.tur === "pir" ? cev("Hareket sensörü") : p.tur === "mesafe" ? cev("Mesafe sensörü") : p.tur === "role" ? cev("Röle") : PARCALAR[p.tur].ad} ${p.id}`;

export function bulgular(d: Devre, c: Cozum, bacaklar: Bacaklar = {}): Bulgu[] {
  const l: Bulgu[] = [];
  const dugum = dugumler(d);
  const bagli = new Set(d.kablolar.flatMap((k) => [k.a, k.b]));
  const kaynaklar = d.parcalar.filter(
    (p) => p.tur === "pil" || p.tur === "arduino",
  );
  const kisa = new Set<string>();
  for (const p of kaynaklar) {
    const i = Math.abs(c.parcalar[p.id]?.akim ?? 0);
    if (i <= (p.tur === "pil" ? 2 : 1)) continue;
    kisa.add(p.id);
    l.push({
      id: `kisa-${p.id}`,
      tur: "hata",
      parca: p.id,
      ad: cev("Kısa devre"),
      neden: cev(
        "{0} üzerinden {1} geçiyor. Akım, iki kutbu neredeyse dirençsiz birleştiren bir yol bulmuş.",
        parcaAdi(p),
        akimYaz(i),
      ),
      oneri: cev(
        "Artı ile eksiyi (5 V ile GND’yi) doğrudan birleştiren kabloyu bul ve araya direnç gibi bir yük koy. Gerçekte kablo ısınır, pil zarar görür.",
      ),
      ders: "elektronik.e00-kapali-devre",
    });
  }
  for (const p of d.parcalar) {
    const r = c.parcalar[p.id];
    const ad = parcaAdi(p);
    if (!r) continue;
    if (p.tur === "led") {
      if (r.akim > 0.03)
        l.push({
          id: `led-fazla-${p.id}`,
          tur: "hata",
          parca: p.id,
          ad: cev("{0} yanar", ad),
          neden: cev(
            "Üzerinden {0} geçiyor; sıradan bir LED en çok 20–30 mA taşır.",
            akimYaz(r.akim),
          ),
          oneri: cev(
            "LED ile aynı yola bir direnç ekle. 5 V için 220 Ω, 9 V için 470 Ω iyi bir başlangıçtır.",
          ),
          ders: "elektronik.e03-led-ve-direnc",
        });
      else if (r.gerilim < -0.5)
        l.push({
          id: `led-ters-${p.id}`,
          tur: "uyari",
          parca: p.id,
          ad: cev("{0} ters bağlı", ad),
          neden: cev(
            "Eksi bacağı artı bacağından {0} V yüksekte; LED bu yönde akım geçirmez.",
            sayiYaz(-r.gerilim),
          ),
          oneri: cev(
            "İki bacağın kablolarını yer değiştir: uzun bacak artı yana bakar.",
          ),
          ders: "elektronik.e03-led-ve-direnc",
        });
    }
    if (COKLU_LED[p.tur]) {
      const l_ = (COKLU_LED[p.tur] ?? []).map(([uc]) => ({
        uc,
        s: c.parcalar[`${p.id}.${uc}`],
      }));
      const cok = l_.filter((x) => (x.s?.akim ?? 0) > 0.03);
      if (cok.length)
        l.push({
          id: `led-fazla-${p.id}`,
          tur: "hata",
          parca: p.id,
          ad: cev("{0} yanar", ad),
          neden: cev(
            "{0} ucundan {1} geçiyor; her LED en çok 20–30 mA taşır.",
            cok.map((x) => x.uc).join(", "),
            akimYaz(cok[0]?.s?.akim ?? 0),
          ),
          oneri: cev(
            "Ortak uca tek direnç koymak yetmez; her renge ya da parçaya kendi direncini ekle.",
          ),
          ders: "elektronik.e03-led-ve-direnc",
        });
      else if (l_.some((x) => (x.s?.gerilim ?? 0) < -0.5))
        l.push({
          id: `led-ters-${p.id}`,
          tur: "uyari",
          parca: p.id,
          ad: cev("{0} ters bağlı", ad),
          neden: cev(
            "Ortak ucu öteki uçlardan yüksek gerilimde. Bu model ortak katotludur; ortak uç eksiye gider.",
          ),
          oneri: cev(
            "Ortak ucu GND’ye, öteki uçları dirençle çıkışlara bağla.",
          ),
          ders: "elektronik.e03-led-ve-direnc",
        });
    }
    if (p.tur === "direnc" && r.akim * r.gerilim > 0.25)
      l.push({
        id: `guc-${p.id}`,
        tur: "uyari",
        parca: p.id,
        ad: cev("{0} fazla ısınır", ad),
        neden: cev(
          "{0} W harcıyor; yaygın küçük dirençler 0,25 W için yapılır.",
          sayiYaz(r.akim * r.gerilim),
        ),
        oneri: cev("Daha büyük bir direnç seç ya da gerilimi düşür."),
        ders: "elektronik.e01-guc",
      });
    if (p.tur === "kondansator" && r.gerilim < -0.5)
      l.push({
        id: `kond-${p.id}`,
        tur: "hata",
        parca: p.id,
        ad: cev("{0} ters bağlı", ad),
        neden: cev("Eksi bacağı artı bacağından daha yüksek gerilimde."),
        oneri: cev(
          "Bacakları yer değiştir. Kutuplu kondansatör ters bağlanınca gerçekte şişip patlayabilir.",
        ),
        ders: "elektronik.e03-kondansator-ve-diyot",
      });
    if (p.tur === "sicaklik" && r.gerilim < 2.6 && bagli.has(`${p.id}.o`))
      l.push({
        id: `tmp-${p.id}`,
        tur: "uyari",
        parca: p.id,
        ad: cev("{0} beslenmiyor", ad),
        neden: cev(
          "Besleme ile toprak ucu arasında {0} V var.",
          sayiYaz(r.gerilim),
        ),
        oneri: cev("Besleme ucunu 5 V’a, toprak ucunu GND’ye bağla."),
        ders: "elektronik.e03-sensorler",
      });
    if ((p.tur === "pir" || p.tur === "mesafe") && r.gerilim < 4.4)
      l.push({
        id: `sensor-${p.id}`,
        tur: "uyari",
        parca: p.id,
        ad: cev("{0} beslenmiyor", ad),
        neden: cev(
          "Besleme ile toprak ucu arasında {0} V var.",
          sayiYaz(r.gerilim),
        ),
        oneri: cev("Besleme ucunu 5 V’a, toprak ucunu GND’ye bağla."),
        ders: "elektronik.e03-sensorler",
      });
    if (p.tur === "motor" || p.tur === "role") {
      const [na, nb] = [dugum.get(`${p.id}.a`), dugum.get(`${p.id}.b`)];
      const surucu = d.parcalar.find(
        (x) =>
          x.tur === "transistor" &&
          [na, nb].includes(dugum.get(`${x.id}.k`) as number),
      );
      const koruma = d.parcalar.some(
        (x) =>
          x.tur === "diyot" &&
          [na, nb].includes(dugum.get(`${x.id}.a`) as number) &&
          [na, nb].includes(dugum.get(`${x.id}.b`) as number),
      );
      if (surucu && !koruma)
        l.push({
          id: `koruma-${p.id}`,
          tur: "uyari",
          parca: p.id,
          ad: cev("{0} için koruma diyodu yok", ad),
          neden: cev(
            "Motor ve röle bobini, akım kesildiği anda ters yönde yüksek bir gerilim üretir. Benzetim bu darbeyi hesaplamaz; gerçekte {0} bozulabilir.",
            parcaAdi(surucu),
          ),
          oneri: cev(
            "İki ucuna ters bir diyot bağla: çizgili uç artı yana, öteki uç transistörün kolektörüne.",
          ),
          ders: "elektronik.e03-transistor",
        });
    }
    if (p.tur === "servo" && r.gerilim < 4.5)
      l.push({
        id: `servo-${p.id}`,
        tur: "uyari",
        parca: p.id,
        ad: cev("{0} beslenmiyor", ad),
        neden: cev(
          "Servonun besleme ucunda {0} V var; yaklaşık 5 V ister.",
          sayiYaz(r.gerilim),
        ),
        oneri: cev(
          "Besleme ucunu 5 V’a, toprak ucunu GND’ye, sinyal ucunu programda yazdığın bacağa bağla.",
        ),
        ders: "elektronik.e06-servo",
      });
  }
  const kart = d.parcalar.find((p) => p.tur === "arduino");
  if (kart)
    for (const [no, b] of Object.entries(bacaklar)) {
      const i = Number(no);
      const uc = `${kart.id}.${i > 13 ? `A${i - 14}` : no}`;
      const adi = i > 13 ? `A${i - 14}` : no;
      if (b.kip === "cikis") {
        const akim = Math.abs(b.oran * 5 - (c.uclar[uc] ?? 0)) / 25;
        if (akim > 0.04)
          l.push({
            id: `bacak-${no}`,
            tur: "hata",
            parca: kart.id,
            ad: cev("{0} numaralı bacak zorlanıyor", adi),
            neden: cev(
              "Bacaktan yaklaşık {0} geçiyor; bir bacak en çok 40 mA verebilir, 20 mA’in altı güvenlidir.",
              akimYaz(akim),
            ),
            oneri: cev(
              "Araya direnç koy. Motor gibi büyük yükler bacaktan değil, transistör üzerinden beslenir.",
            ),
            ders: "elektronik.e05-dijital-cikis",
          });
      } else if (b.kip === "giris" && bagli.has(uc) && c.bosta.has(uc))
        l.push({
          id: `bosta-${no}`,
          tur: "uyari",
          parca: kart.id,
          ad: cev("{0} numaralı bacak boşta kalıyor", adi),
          neden: cev(
            "Buton açıkken bacak ne 5 V’a ne GND’ye bağlı; okunan değer rastgele değişir.",
          ),
          oneri: cev(
            "Bacağı pinMode(…, INPUT_PULLUP) ile aç ve butonu GND’ye bağla ya da 10 kΩ’luk bir direnç ekle.",
          ),
          ders: "elektronik.e05-dijital-giris",
        });
    }
  if (d.parcalar.length > kaynaklar.length && kaynaklar.length && !kart) {
    const akan = kaynaklar.some(
      (p) => Math.abs(c.parcalar[p.id]?.akim ?? 0) > 1e-6,
    );
    const acikAnahtar = d.parcalar.find(
      (p) => (p.tur === "anahtar" || p.tur === "buton") && !p.basili,
    );
    if (!akan && !l.some((b) => b.tur !== "bilgi"))
      l.push({
        id: "acik-devre",
        tur: "bilgi",
        ...(acikAnahtar ? { parca: acikAnahtar.id } : {}),
        ad: cev("Akım geçmiyor"),
        neden: acikAnahtar
          ? cev("{0} açık; yol orada kesiliyor.", parcaAdi(acikAnahtar))
          : cev("Pilin artı kutbundan eksi kutbuna kesintisiz bir yol yok."),
        oneri: acikAnahtar
          ? cev("Kapatmak için parçaya bas.")
          : cev(
              "Artıdan başla, her parçanın iki ucundan geçerek eksiye dönen bir halka kur.",
            ),
        ders: "elektronik.e00-kapali-devre",
      });
  }
  const eksik = d.parcalar.filter(
    (p) =>
      p.tur !== "arduino" &&
      // Çok uçlu göstergede yalnız kullanılan parçalar bağlanır.
      !(COKLU_LED[p.tur] && bagli.has(`${p.id}.k`)) &&
      // Rölenin yalnız bir kontağı kullanılabilir.
      !(
        p.tur === "role" &&
        ["a", "b", "o"].every((x) => bagli.has(`${p.id}.${x}`))
      ) &&
      PARCALAR[p.tur].uclar.some((u) => !bagli.has(`${p.id}.${u.ad}`)),
  );
  if (eksik.length && d.kablolar.length)
    l.push({
      id: "eksik-uc",
      tur: "bilgi",
      parca: eksik[0]?.id,
      ad: cev("Bağlanmamış uç var"),
      neden: eksik.map(parcaAdi).join(", "),
      oneri: cev("Bu parçaların boşta kalan ucunu bir kabloyla devreye kat."),
    });
  const tekUc = (p: Parca) =>
    PARCALAR[p.tur].uclar.length === 2 &&
    dugum.get(`${p.id}.a`) === dugum.get(`${p.id}.b`);
  for (const p of d.parcalar)
    if (tekUc(p) && !kisa.has(p.id))
      l.push({
        id: `kopru-${p.id}`,
        tur: "uyari",
        parca: p.id,
        ad: cev("{0} atlanıyor", parcaAdi(p)),
        neden: cev(
          "İki ucu da aynı noktaya bağlı; akım parçadan değil kablodan geçer.",
        ),
        oneri: cev("Uçlardan birini devrenin başka bir noktasına taşı."),
        ders: "elektronik.e02-seri-baglanti",
      });
  const sira = { hata: 0, uyari: 1, bilgi: 2 };
  return l.sort((a, b) => sira[a.tur] - sira[b.tur]);
}
