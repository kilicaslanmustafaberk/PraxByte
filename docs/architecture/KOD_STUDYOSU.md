# Kod stüdyosu tasarımı

28.12.2026 · 0136. **Plan aşamasında, kod yazılmadı.** Bugünkü kod editörü ve laboratuvarlar olduğu gibi çalışır. Karar: K91, iş: U04.

## Amaç

Öğrenci birden çok dosyadan oluşan bir programı internet olmadan yazar, çalıştırır, hatasını bulur ve saklar. Genel amaçlı bir geliştirme ortamı yapmak hedef değildir.

## Var olan parçalar

| Gerekli parça | Bugün | Yapılacak |
|---|---|---|
| Metin editörü | `src/editor` (CodeMirror ve Monaco) | Aynı bileşen kullanılır |
| Çalıştırma | Her dilin laboratuvar motoru | Çok dosyayı destekleyen ortak giriş |
| Kalıcı kayıt | `storage/drafts.rs`, `cpp_files` ve `project_work` | Proje ve dosya tablosu, sürümlü geçiş |
| Adım adım izleme | C, C++, JavaScript ve Assembly izleyicileri | Aynı izleyici, açık dosyaya bağlanır |
| Öğretmen | Merkez paneli | Açık dosya ve hata, öğrencinin onayıyla aktarılır |

Yeni bir motor ya da ikinci bir editör eklenmez.

## Veri modeli

- **Proje:** kimlik, ad, dil, giriş dosyası, son değişiklik.
- **Dosya:** proje kimliği, göreli yol, içerik, sıra. Yol yalnız proje içinde kalabilir; `..`, sürücü harfi ve aygıt adları reddedilir.
- **Taslak:** kaydedilmemiş içerik ayrı durur. Uygulama beklenmedik kapanırsa açılışta "kurtar" ya da "vazgeç" seçeneği sunulur.
- Veriler profil veritabanındadır; profil yedeğine kendiliğinden girer.

## Aşamalar ve kabul ölçütleri

1. **Proje ve dosya kaydı.** Oluşturma, adlandırma ve silme geri alınabilir. Eski sürümden geçişte hiçbir taslak kaybolmaz. Bozuk yol reddedilir.
2. **Sekmeler ve proje ağacı.** Bütün işlemler klavyeyle yapılır; kaydedilmemiş dosya renk dışında bir işaretle de gösterilir.
3. **C++ ile çalıştırma.** İki dosyalı örnek derlenir; hata satırına tıklayınca doğru dosya ve satır açılır. Kod bugünkü yalıtım sınırlarının içinde kalır.
4. **Arama ve değiştirme.** Bütün dosyalarda arar; toplu değiştirme önce önizleme gösterir ve tek adımda geri alınır.
5. **Diğer diller, izleme, laboratuvara ve öğretmene aktarma.** Dil dil açılır; hazır olmayan dil seçenek olarak gösterilmez.
6. **Örnek projeler, dışa ve içe aktarma.** Zip paketi yol denetiminden, dosya sayısı ve boyut sınırından geçer.

Her aşama tek başına yayımlanabilir. Bir aşama bitmeden bugünkü editör kaldırılmaz.

## Prototipten önce kullanıcıya sorulacaklar

- Stüdyo ana menüde ayrı bir yer mi olsun, yoksa bugünkü kod editörünün yerini mi alsın?
- Projeler uygulama içinde mi kalsın, yoksa öğrencinin seçtiği klasöre de yazılsın mı?
