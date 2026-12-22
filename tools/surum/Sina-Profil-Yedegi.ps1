# Profil-Yedegi.ps1 için sentetik sınama. Yalnız sistem geçici klasöründe sahte uygulama
# klasörü kurar; gerçek %APPDATA% verisine dokunmaz.
$ErrorActionPreference = 'Stop'
$betik = Join-Path $PSScriptRoot 'Profil-Yedegi.ps1'
$kok = Join-Path ([IO.Path]::GetTempPath()) ("pb-yedek-sina-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
$uyg = Join-Path $kok 'uygulama'
$yedekler = Join-Path $kok 'yedekler'
$gecen = 0; $toplam = 0
function Kontrol($ad, [bool]$ok) {
    $script:toplam++
    if ($ok) { $script:gecen++; Write-Output "GEÇTİ  $ad" } else { Write-Output "KALDI  $ad" }
}
try {
    $profil = Join-Path $uyg 'veri\0123456789abcdef0123456789abcdef'
    New-Item -ItemType Directory -Force -Path $profil, $yedekler | Out-Null
    Set-Content -LiteralPath (Join-Path $uyg 'veri\profiller.sqlite') -Value 'kayit-1' -Encoding UTF8
    Set-Content -LiteralPath (Join-Path $profil 'profil.sqlite') -Value 'profil-çğü-1' -Encoding UTF8
    Set-Content -LiteralPath (Join-Path $uyg 'ayarlar.json') -Value '{"version":1}' -Encoding UTF8

    $c = & $betik -Islem Yedekle -Hedef $yedekler -UygulamaKlasoru $uyg
    $yedek = (Get-ChildItem -LiteralPath $yedekler -Directory | Select-Object -First 1).FullName
    Kontrol 'Yedek oluşturuldu ve doğrulandı' ($c -match 'doğrulandı' -and $yedek)
    Kontrol 'Yedek üç dosya içeriyor' ((Get-ChildItem -LiteralPath (Join-Path $yedek 'icerik') -Recurse -File).Count -eq 3)

    # Yeni sürüm veriyi değiştirdi ve yeni dosya ekledi.
    Set-Content -LiteralPath (Join-Path $profil 'profil.sqlite') -Value 'profil-2' -Encoding UTF8
    Set-Content -LiteralPath (Join-Path $profil 'ek.txt') -Value 'yeni' -Encoding UTF8

    # Ayarlar taşındı, fakat özgün veri henüz yerindeyken taşıma durdu.
    $deneme = Join-Path $kok 'tasima-denemesi'
    Copy-Item -LiteralPath $uyg -Destination $deneme -Recurse
    $hata = $null
    try { & $betik -Islem GeriYukle -Hedef $yedek -UygulamaKlasoru $deneme -HataEnjekte VeriTasima } catch { $hata = $_.Exception.Message }
    Kontrol 'Taşıma hatası bildirildi' ($hata -match 'Sınama için taşıma hatası')
    Kontrol 'Taşınmamış profil ve yeni dosya yerinde' ((Test-Path -LiteralPath (Join-Path $deneme 'veri\0123456789abcdef0123456789abcdef\ek.txt')) -and
        (Get-Content -LiteralPath (Join-Path $deneme 'veri\0123456789abcdef0123456789abcdef\profil.sqlite') -Raw) -match 'profil-2')
    Kontrol 'Taşınan ayarlar geri geldi' ((Get-Content -LiteralPath (Join-Path $deneme 'ayarlar.json') -Raw) -match 'version')

    # Hata enjeksiyonu: kopya sonrası hata, mevcut veri yerinde kalmalı.
    $hata = $null
    try { & $betik -Islem GeriYukle -Hedef $yedek -UygulamaKlasoru $uyg -HataEnjekte KopyaSonrasi } catch { $hata = $_.Exception.Message }
    $icerik = Get-Content -LiteralPath (Join-Path $profil 'profil.sqlite') -Raw
    Kontrol 'Yarım geri yükleme reddedildi' ($hata -match 'Geri yükleme yapılmadı')
    Kontrol 'Yarım geri yüklemede mevcut veri yerinde' ($icerik -match 'profil-2' -and (Test-Path (Join-Path $profil 'ek.txt')))
    Kontrol 'Kenar klasör artığı yok' (-not (Get-ChildItem -LiteralPath $yedekler -Directory | Where-Object Name -like 'geri-yukleme-oncesi-*'))

    # Bozuk yedek reddedilir.
    $kopya = Join-Path $yedekler 'bozuk'
    Copy-Item -LiteralPath $yedek -Destination $kopya -Recurse
    Set-Content -LiteralPath (Join-Path $kopya 'icerik\veri\profiller.sqlite') -Value 'bozuldu' -Encoding UTF8
    $hata = $null
    try { & $betik -Islem GeriYukle -Hedef $kopya -UygulamaKlasoru $uyg } catch { $hata = $_.Exception.Message }
    Kontrol 'Değişmiş yedek reddedildi' ($hata -match 'değişmiş')
    Remove-Item -LiteralPath $kopya -Recurse -Force

    # Normal geri yükleme: eski içerik döner, yeni veri kenarda korunur.
    $c = & $betik -Islem GeriYukle -Hedef $yedek -UygulamaKlasoru $uyg
    $icerik = Get-Content -LiteralPath (Join-Path $profil 'profil.sqlite') -Raw
    $kenar = (Get-ChildItem -LiteralPath $yedekler -Directory | Where-Object Name -like 'geri-yukleme-oncesi-*').FullName
    Kontrol 'Geri yükleme eski içeriği getirdi' ($icerik -match 'profil-çğü-1' -and -not (Test-Path (Join-Path $profil 'ek.txt')))
    Kontrol 'Geri yükleme öncesi veri silinmedi' ($kenar -and (Get-Content -LiteralPath (Join-Path $kenar 'veri\0123456789abcdef0123456789abcdef\profil.sqlite') -Raw) -match 'profil-2')
    $c2 = & $betik -Islem Dogrula -Hedef $yedek
    Kontrol 'Yedek geri yüklemeden sonra da sağlam' ($c2 -match 'sağlam')
} finally {
    if ($kok.StartsWith([IO.Path]::GetTempPath())) { Remove-Item -LiteralPath $kok -Recurse -Force -ErrorAction SilentlyContinue }
}
Write-Output "Sonuç: $gecen/$toplam"
if ($gecen -ne $toplam) { exit 1 }
