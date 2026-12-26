/** Önceki sürümlerde boş kalan “neden kullanılır” ve “sık yapılan hata” alanları (0.9.8). */
export const TERIM_TAMAM: Record<string, { neden: string; hata: string }> = {
  "asm8086|assembler": {
    neden: "Sayısal kodları ezberlemeden okunur komut yazmanı sağlar.",
    hata: "Derleyici ile aynı sanmak. Çevirici çoğunlukla her komutu tek makine komutuna çevirir.",
  },
  "asm8086|label": {
    neden: "Atlanacak satırı ya da veriyi adres hesaplamadan adla gösterir.",
    hata: "Aynı etiketi iki yerde kullanmak. Çevirici hangisine gidileceğini bilemez.",
  },
  "asm8086|mnemonic": {
    neden: "B8h gibi bir kodu değil MOV sözcüğünü okursun.",
    hata: "Bir adın tek bir makine kodu olduğunu sanmak. MOV’un işlenenlere göre birkaç kodlaması vardır.",
  },
  "asm8086|directive": {
    neden:
      "Verinin yerini ve programın başlangıç adresini çeviriciye bildirir.",
    hata: "ORG ya da DB’nin çalışırken yürütüldüğünü sanmak. İkisi de çeviri sırasında işlenir.",
  },
  "asm8086|pointer": {
    neden: "Dizinin elemanlarını aynı komutla sırayla gezmeyi sağlar.",
    hata: "Adresi ile oradaki değeri karıştırmak. MOV AX, SI adresi, MOV AX, [SI] değeri alır.",
  },
  "asm8086|array": {
    neden: "Aynı türden çok değeri tek başlangıç adresiyle kullandırır.",
    hata: "Word dizisinde adresi 1 artırmak. Her eleman 2 bayttır.",
  },
  "cpp|compile time": {
    neden: "Hata programı kullanan kişiye ulaşmadan yakalanır.",
    hata: "Derlenen programın doğru olduğunu sanmak. Mantık hatası derleme sırasında görünmez.",
  },
  "cpp|run time": {
    neden:
      "Girdinin değeri gibi yalnız program çalışırken belli olan durumları ayırır.",
    hata: "Kullanıcının yazacağı değeri derleyicinin denetleyeceğini sanmak.",
  },
  "cpp|namespace": {
    neden: "Aynı adı kullanan iki kitaplığın birbirine karışmasını önler.",
    hata: "Başlık dosyasına using namespace std; yazmak. O dosyayı ekleyen herkesin adları karışır.",
  },
  "cpp|overflow": {
    neden: "Sayacın ya da toplamın türe sığıp sığmadığını önceden düşündürür.",
    hata: "Toplamı hesapladıktan sonra denetlemek. int taşmışsa sonuç artık güvenilir değildir; işlemden önce denetle.",
  },
  "cpp|array": {
    neden: "Sayısı belli, aynı türden değerleri tek ad altında toplar.",
    hata: "Boyuyla aynı indisi kullanmak. Beş elemanlı dizide son indis 4’tür.",
  },
  "cpp|parameter": {
    neden: "Aynı fonksiyonun farklı değerlerle çalışmasını sağlar.",
    hata: "Kopya alan parametreyi değiştirip çağırandaki değişkenin değişmesini beklemek.",
  },
  "cpp|argument": {
    neden: "Fonksiyona bu çağrıda hangi değerle çalışacağını söyler.",
    hata: "Sırasını karıştırmak. İki int’in yeri değişirse derleyici uyarmaz.",
  },
  "cpp|recursion": {
    neden: "Ağaç gibi iç içe yapılarda çözümü kısa ve okunur kılar.",
    hata: "Durma koşulunu unutmak. Çağrılar yığını doldurur ve program çöker.",
  },
  "cpp|encapsulation": {
    neden: "Nesnenin geçersiz duruma düşmesini tek yerde önler.",
    hata: "Her üye için koşulsuz get ve set yazmak. Veri yine korumasız kalır.",
  },
  "cpp|std::vector": {
    neden: "Eleman sayısı önceden bilinmediğinde belleği kendisi yönetir.",
    hata: "push_back’ten sonra eski iteratörü kullanmak. Vektör yer değiştirmiş olabilir.",
  },
  "tsql|where": {
    neden:
      "Yalnız gereken satırları getirir; UPDATE ve DELETE’te etkilenecek satırları belirler.",
    hata: "= NULL yazmak. Boş değer IS NULL ile aranır.",
  },
  "tsql|group by": {
    neden: "Müşteri başına toplam gibi özetleri tek sorguda verir.",
    hata: "SELECT’e ne gruplanan ne de özetlenen bir sütun yazmak. SQL Server hata verir.",
  },
  "tsql|having": {
    neden: "Toplamı 1000’i geçen gruplar gibi, özet üzerinden seçim yaptırır.",
    hata: "Tek satıra ait koşulu buraya yazmak. O koşulun yeri WHERE’dir; satırlar gruplanmadan önce elenir.",
  },
  "tsql|union": {
    neden: "Aynı biçimdeki iki listeyi tek sonuçta gösterir.",
    hata: "Tekrarların kalmasını beklemek. Hepsini tutmak için UNION ALL yazılır.",
  },
  "tsql|offset": {
    neden: "Uzun sonucu sayfa sayfa göstermeyi sağlar.",
    hata: "ORDER BY’da eşitlik bırakmak. Aynı satır iki sayfada görünebilir; benzersiz bir sütun da ekle.",
  },
  "tsql|references": {
    neden: "Var olmayan bir müşteriye sipariş yazılmasını önler.",
    hata: "Hedefi birincil anahtar ya da benzersiz olmayan bir sütun seçmek. SQL Server kabul etmez.",
  },
};
