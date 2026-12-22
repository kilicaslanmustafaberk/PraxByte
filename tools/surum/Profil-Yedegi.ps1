<#
.SYNOPSIS
PraxByte sürüm değişiminden önce profil verisini yedekler ve gerekirse geri yükler (0.7.3D).

.DESCRIPTION
Yedekle: uygulama klasöründeki ayarlar.json ile veri\ klasörünün (profiller.sqlite ve her
profilin klasörü) birebir kopyasını yeni, tarihli bir klasöre alır. Her dosyanın SHA-256 özeti
yedek-bildirimi.json dosyasına yazılır ve kopya bu özetlerle yeniden doğrulanır.

GeriYukle: önce yedeği doğrular. Mevcut veriyi silmez; "geri-yukleme-oncesi-<zaman>" adıyla
yedek klasörünün yanına taşır, sonra yedeği yerine kopyalar ve yeniden doğrular. Herhangi bir
adım başarısız olursa taşınan mevcut veri yerine geri konur.

PraxByte çalışıyorsa iki işlem de durur; SQLite dosyaları açıkken kopyalanmaz.
Betik yalnız verilen klasörlerde çalışır; ağ, kayıt defteri veya sistem ayarı kullanmaz.

.EXAMPLE
powershell -NoProfile -ExecutionPolicy Bypass -File tools\surum\Profil-Yedegi.ps1 -Islem Yedekle -Hedef "$HOME\Desktop\PraxByte-Yerel\Profil-Yedekleri"
#>
param(
    [Parameter(Mandatory)][ValidateSet('Yedekle', 'GeriYukle', 'Dogrula')][string]$Islem,
    # Yedeklerin tutulacağı üst klasör (Yedekle) ya da tek bir yedek klasörü (GeriYukle, Dogrula).
    [Parameter(Mandatory)][string]$Hedef,
    # Uygulama klasörü. Varsayılan %APPDATA%\app.praxbyte.desktop (ayarlar.json ve veri\ burada).
    [string]$UygulamaKlasoru = (Join-Path $env:APPDATA 'app.praxbyte.desktop'),
    # Yalnız sınama içindir: çalışan PraxByte denetimini atlamaz, ek bir adımı hata için zorlar.
    [ValidateSet('', 'VeriTasima', 'KopyaSonrasi')][string]$HataEnjekte = ''
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

function Test-Calisiyor {
    $p = Get-Process -Name praxbyte -ErrorAction SilentlyContinue
    if ($p) { throw "PraxByte açık görünüyor (süreç $($p.Id -join ', ')). Uygulamayı kapatıp yeniden deneyin." }
}

function Get-Ozetler([string]$Kok) {
    $sonuc = [ordered]@{}
    if (-not (Test-Path -LiteralPath $Kok)) { return $sonuc }
    Get-ChildItem -LiteralPath $Kok -Recurse -File | Sort-Object FullName | ForEach-Object {
        $goreli = $_.FullName.Substring($Kok.TrimEnd('\').Length + 1)
        $sonuc[$goreli] = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash
    }
    return $sonuc
}

function Test-Yedek([string]$Klasor) {
    $bildirimYolu = Join-Path $Klasor 'yedek-bildirimi.json'
    if (-not (Test-Path -LiteralPath $bildirimYolu)) { throw "Yedek bildirimi yok: $Klasor" }
    $bildirim = Get-Content -LiteralPath $bildirimYolu -Raw -Encoding UTF8 | ConvertFrom-Json
    $icerik = Join-Path $Klasor 'icerik'
    $gercek = Get-Ozetler $icerik
    $beklenen = @{}
    foreach ($o in $bildirim.dosyalar.PSObject.Properties) { $beklenen[$o.Name] = $o.Value }
    if ($gercek.Count -ne $beklenen.Count) { throw "Yedekteki dosya sayısı bildirimle uyuşmuyor ($($gercek.Count) / $($beklenen.Count))." }
    foreach ($k in $gercek.Keys) {
        if ($beklenen[$k] -ne $gercek[$k]) { throw "Yedek dosyası değişmiş veya eksik: $k" }
    }
    if (-not ($gercek.Keys | Where-Object { $_ -eq 'veri\profiller.sqlite' })) { throw 'Yedekte profiller.sqlite yok.' }
    return $bildirim
}

function Copy-Veri([string]$Kaynak, [string]$Hedef) {
    New-Item -ItemType Directory -Force -Path $Hedef | Out-Null
    foreach ($ad in 'ayarlar.json', 'veri') {
        $k = Join-Path $Kaynak $ad
        if (Test-Path -LiteralPath $k) { Copy-Item -LiteralPath $k -Destination $Hedef -Recurse -Force }
    }
}

switch ($Islem) {
    'Yedekle' {
        Test-Calisiyor
        $veri = Join-Path $UygulamaKlasoru 'veri'
        if (-not (Test-Path -LiteralPath (Join-Path $veri 'profiller.sqlite'))) {
            throw "Profil kaydı bulunamadı: $veri"
        }
        $zaman = Get-Date -Format 'yyyyMMdd-HHmmss'
        $klasor = Join-Path $Hedef "profil-yedegi-$zaman"
        if (Test-Path -LiteralPath $klasor) { throw "Hedef zaten var: $klasor" }
        $icerik = Join-Path $klasor 'icerik'
        Copy-Veri $UygulamaKlasoru $icerik
        $ozetler = Get-Ozetler $icerik
        $kaynakOzet = Get-Ozetler $UygulamaKlasoru
        foreach ($k in $ozetler.Keys) {
            if ($kaynakOzet[$k] -ne $ozetler[$k]) { throw "Kopya kaynakla uyuşmuyor: $k (yedek tamamlanmadı)" }
        }
        $bildirim = [ordered]@{
            surum = 1
            olusturma = (Get-Date).ToString('o')
            dosyaSayisi = $ozetler.Count
            dosyalar = $ozetler
        }
        $bildirim | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $klasor 'yedek-bildirimi.json') -Encoding UTF8
        Test-Yedek $klasor | Out-Null
        Write-Output "Yedek doğrulandı: $klasor ($($ozetler.Count) dosya)"
    }
    'Dogrula' {
        $b = Test-Yedek $Hedef
        Write-Output "Yedek sağlam: $($b.dosyaSayisi) dosya, $($b.olusturma)"
    }
    'GeriYukle' {
        Test-Calisiyor
        Test-Yedek $Hedef | Out-Null
        $zaman = Get-Date -Format 'yyyyMMdd-HHmmss'
        $kenar = Join-Path (Split-Path $Hedef -Parent) "geri-yukleme-oncesi-$zaman"
        New-Item -ItemType Directory -Path $kenar | Out-Null
        $tasinan = @()
        $kopyaBasladi = $false
        try {
            foreach ($ad in 'ayarlar.json', 'veri') {
                $k = Join-Path $UygulamaKlasoru $ad
                if (Test-Path -LiteralPath $k) {
                    if ($ad -eq 'veri' -and $HataEnjekte -eq 'VeriTasima') { throw 'Sınama için taşıma hatası.' }
                    Move-Item -LiteralPath $k -Destination $kenar
                    $tasinan += $ad
                }
            }
            $kopyaBasladi = $true
            Copy-Veri (Join-Path $Hedef 'icerik') $UygulamaKlasoru
            if ($HataEnjekte -eq 'KopyaSonrasi') { throw 'Sınama için enjekte edilen hata.' }
            $yedekOzet = Get-Ozetler (Join-Path $Hedef 'icerik')
            $yeni = Get-Ozetler $UygulamaKlasoru
            foreach ($k in $yedekOzet.Keys) {
                if ($yeni[$k] -ne $yedekOzet[$k]) { throw "Geri yüklenen dosya uyuşmuyor: $k" }
            }
            Write-Output "Geri yüklendi. Önceki veri korunuyor: $kenar"
        } catch {
            $neden = $_.Exception.Message
            # Taşıma tamamlanmadan yerinde duran öğeler özgün veridir.
            if ($kopyaBasladi) {
                foreach ($ad in 'ayarlar.json', 'veri') {
                    $k = Join-Path $UygulamaKlasoru $ad
                    if (Test-Path -LiteralPath $k) { Remove-Item -LiteralPath $k -Recurse -Force }
                }
            }
            foreach ($ad in $tasinan) { Move-Item -LiteralPath (Join-Path $kenar $ad) -Destination $UygulamaKlasoru }
            # Birimler arası taşıma kısmen gerçekleşmişse kalan dosyaları koru.
            if (Get-ChildItem -LiteralPath $kenar -Force) {
                throw "Geri yükleme durdu. Kısmen taşınan dosyalar korunuyor: $kenar. $neden"
            }
            Remove-Item -LiteralPath $kenar
            throw "Geri yükleme yapılmadı, mevcut veri yerinde bırakıldı: $neden"
        }
    }
}
