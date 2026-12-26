import { cev } from "../dil";

/** Çalışma alanında neyin gerçek, neyin model, neyin yok olduğunu söyler (0.9.6). */
export function NeGercek() {
  const satirlar: [string, string][] = [
    [
      cev("Gerçek"),
      cev(
        "JavaScript dilinin kendisi: değişkenler, fonksiyonlar, closure, this, prototip, sınıflar, Promise, async ve await, modüller, düzenli ifadeler ve hata yakalama.",
      ),
    ],
    [
      cev("PraxByte modeli"),
      cev(
        "Sayfa (DOM), olaylar, formlar, localStorage, sessionStorage, zamanlayıcılar, canvas komutları ve fetch. Fetch yalnız uygulamadaki örnek sunucudan yanıt alır. Derslerdeki sayfa örnekleri gerçek tarayıcıyla karşılaştırılır.",
      ),
    ],
    [
      cev("Yok"),
      cev(
        "Gerçek internet, npm paketleri, kamera, mikrofon, konum, bildirim, pencere açma ve bilgisayarındaki dosyalar.",
      ),
    ],
  ];
  return (
    <table className="pb-lesson-table">
      <caption>{cev("Burada ne gerçek, ne model?")}</caption>
      <tbody>
        {satirlar.map(([ad, metin]) => (
          <tr key={ad}>
            <th scope="row">{ad}</th>
            <td>{metin}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
