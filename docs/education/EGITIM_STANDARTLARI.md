# Eğitim içeriği standardı

Bu belge ders anlatımının kuralıdır. Soru kuralları SORU_STANDARTLARI.md, kaynak kuralları KAYNAKLAR.md, denetim KALITE_KONTROL.md içindedir. CONTENT_RULES.md bu dört belgenin kısa özetidir.

## Hedef öğrenci

Hiç ön bilgisi olmayan biri ilk konudan başlayabilmeli. Bilen biri istediği konuya serbestçe geçebilmeli; önerilen sıra ve ön bilgi listesi yalnız yol gösterir, kilit değildir.

## Her konuda bulunacaklar

Aşağıdakiler bir kontrol listesidir, şablon değildir. Konuya uymayan başlık zorla doldurulmaz; boş bırakılan başlığın nedeni üretim notunda yazar.

1. **Neden öğreniyoruz:** bu bilgi olmadan neyin yapılamayacağı, bir iki cümle.
2. **Nerede kullanılır:** gerçek bir kullanım (ör. 8086'da sayaç, sürücü, gömülü sistem).
3. **Kısa anlatım:** temel kural ve en küçük çalışan örnek. Ekranda ilk görünen kısım budur.
4. **İsteğe bağlı ayrıntı:** sınır durumları, tarihçe, işlemcinin iç davranışı. Açılır bölümde durur; kısa anlatımı anlamak için gerekmez.
5. **Terimler:** ilk kullanımda Türkçe ad, İngilizce karşılığı ve tek cümlelik anlamı. Örnek: yazmaç (register), işlenen (operand).
6. **Sözdizimi ve işlenenler:** komutun yazılış biçimi; her işlenenin anlamı, izin verilen türleri (yazmaç, bellek, anlık değer) ve boyutu.
7. **Satır satır örnek:** her satırın ne yaptığı ve satırdan sonra değişen değerler. Adım gösterimi kullanılıyorsa değerler kaynakla ve izleyiciyle (ör. traceMov) tutarlı olmalı.
8. **Önce ve sonra:** komut çalışmadan önceki ve sonraki durum tablo olarak.
9. **Sık hatalar ve nedeni:** hatanın kendisi değil, neden yapıldığı ve nasıl fark edileceği.
10. **Gerçek hayat:** konunun bir iş veya proje senaryosunda nasıl göründüğü.
11. **Diğer dillerle karşılaştırma:** yalnız öğrencinin bildiği varsayılabilecek bir dil varsa ve fark öğreticiyse (ör. `x = y` ile `MOV x, y`).
12. **Alıştırmalar:** Kolay, Orta, Zor (SORU_STANDARTLARI.md).

### Dersin akışı (K90)

Ders şu sorulara bu sırayla yanıt verir. Uymayan adım atlanır; her derste aynı başlıklar aynı cümlelerle yinelenmez.

1. Bu derste ne öğreneceğim?
2. Neden öğreniyorum?
3. Nerede kullanılıyor?
4. Önce neyi bilmeliyim? Öğrenilmemiş bilgi varsayılmaz.
5. Kısa ve sade anlatım.
6. İsteyen için açılan ayrıntı.
7. Görsel ya da etkileşimli anlatım.
8. Çalışan örnek.
9. Örneğin satır satır açıklaması.
10. Öğrencinin değiştirebileceği örnek.
11. Sık yapılan hatalar.
12. Gerçek hayattaki kullanım.
13. Teknik İngilizce terimler; her terim ilk geçtiği yerde açıklanır.
14. Öğretici olduğunda diğer dillerdeki karşılığı.
15. Uygulama.
16. Kısa değerlendirme.
17. Yanlış yanıtın neden yanlış olduğu.
18. Daha derin okuma ve kaynaklar.

Ağır matematik gerekiyorsa önce ne işe yaradığı anlatılır ve küçük sayılarla örnek verilir.

## Yazım kuralları

- Sade Türkçe. Bir paragraf tek fikir. Kısa olmak yüzeysel olmak değildir: ayrıntı bir tık uzakta durur.
- Anlatılmamış kavram kullanılmaz. Kullanılması gerekiyorsa ya kısa açıklanır ya da ön bilgi konusuna bağlantı verilir. Ön bilgiler müfredat verisinde (`onBilgi`) kayıtlıdır ve otomatik denetlenir.
- Anlatım özgündür. Kaynaktan çeviri veya toplu kopya yapılmaz; kaynak yalnız doğrulama içindir.
- Güncel yöntem önce gelir. Eski ama geçerli biçim hatalı sayılmaz (CONTENT_RULES 2). 8086 için 8086'nın gerçek davranışı geçerlidir; sonraki x86 özellikleri yalnız "8086'da yok" notu olarak anılır.
- Doğrulanamayan bilgi "doğrulandı" diye işaretlenmez; metinde iddia edilmez ya da açıkça "doğrulama bekliyor" notu taşır.

## Seviye sınırları

Her dilin müfredat verisinde her seviyenin `sinir` alanı vardır: o seviyeyi bitiren öğrencinin ne yapabileceğini ve neyin henüz kapsam dışı olduğunu söyler. Temel ve orta seviye önce üretilir (öncelik grubu, ROADMAP).

## İçerik sürümü

Uygulamadaki ders kimliği (ör. `asm8086.01-mov`) ve müfredat kimlikleri değişmez; öğrenci ilerlemesi bu kimliklere bağlıdır. İçerik değişince yalnız `icerikSurumu` artar. Bir konuyu bölmek veya birleştirmek yeni kimlik açar; eski kimlik silinmez, yönlendirme notu alır.
