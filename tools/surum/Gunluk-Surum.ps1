<#
.SYNOPSIS
Doğrulanmış aday sürümü günlük kullanım klasörüne kurar ve masaüstünde tek PraxByte kısayolu bırakır (0.9.1).

.DESCRIPTION
Sıra: profil yedeği alınır ve doğrulanır, kurulu sürüm "Onceki-Surum-<ad>" klasörüne kopyalanıp
karşılaştırılır, yeni dosyalar yazılır ve SHA-256 ile doğrulanır, kısayol yenilenir. Bir adım başarısız
olursa önceki sürüm geri konur. Hiçbir eski klasör, profil ya da çalışma dosyası silinmez; fazla
kısayollar "Eski-Kisayollar" klasörüne taşınır. PraxByte açıksa hiçbir şey yapmadan durur; uygulamayı
kapatmaz ve açmaz.

.EXAMPLE
powershell -NoProfile -ExecutionPolicy Bypass -File tools\surum\Gunluk-Surum.ps1 -Aday apps\desktop\src-tauri\target\aday-0.9.1 -OncekiAd 0.9.0
#>
param(
    # praxbyte.exe, nasm\ ve Lisanslar\ içeren aday klasörü.
    [Parameter(Mandatory)][string]$Aday,
    # Şu anda kurulu olan sürümün adı; yedek klasörüne yazılır.
    [Parameter(Mandatory)][string]$OncekiAd,
    [string]$Kurulum = (Join-Path ([Environment]::GetFolderPath('Desktop')) 'PraxByte-Yerel'),
    [string]$Masaustu = [Environment]::GetFolderPath('Desktop'),
    # Dosyalara dokunmadan yalnız masaüstü kısayolunu yeniler.
    [switch]$YalnizKisayol,
    # Yalnız sınama içindir: profil yedeğini ve açık uygulama denetimini atlar, gerçek klasörlerde çalışmaz.
    [switch]$Sinama
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$Aday = (Resolve-Path -LiteralPath $Aday).Path
$parcalar = 'nasm', 'Lisanslar'

if ($Sinama) {
    foreach ($k in $Kurulum, $Masaustu) {
        if (-not ([IO.Path]::GetFullPath($k)).StartsWith([IO.Path]::GetFullPath($env:TEMP), 'OrdinalIgnoreCase')) { throw 'Sınama yalnız geçici klasörde çalışır.' }
    }
}
elseif (Get-Process -Name praxbyte -ErrorAction SilentlyContinue) {
    throw 'PraxByte açık. Çalışmanı kaydedip uygulamayı kapat, sonra yeniden dene. Hiçbir dosya değişmedi.'
}

function Get-Ozetler([string]$Kok) {
    Get-ChildItem -LiteralPath $Kok -Recurse -File | ForEach-Object {
        $_.FullName.Substring($Kok.TrimEnd('\').Length + 1) + ' ' + (Get-FileHash -LiteralPath $_.FullName).Hash
    }
}
function Test-Icerir([string]$Kaynak, [string]$Hedef) {
    $h = @(Get-Ozetler $Hedef)
    foreach ($s in @(Get-Ozetler $Kaynak)) { if ($h -notcontains $s) { throw "Dosya doğrulanamadı: $Hedef ($($s.Split(' ')[0]))" } }
}
function Copy-Surum([string]$Kaynak, [string]$Hedef) {
    New-Item -ItemType Directory -Force -Path $Hedef | Out-Null
    foreach ($p in $parcalar) {
        New-Item -ItemType Directory -Force -Path (Join-Path $Hedef $p) | Out-Null
        Copy-Item -Path (Join-Path $Kaynak "$p\*") -Destination (Join-Path $Hedef $p) -Recurse -Force
        Test-Icerir (Join-Path $Kaynak $p) (Join-Path $Hedef $p)
    }
    # Sürüm kimliği (kaynak.json) EXE ile birlikte taşınır; kaynağında yoksa eskisi yanıltmasın diye kaldırılır.
    $kimlik = Join-Path $Hedef 'kaynak.json'
    if (Test-Path -LiteralPath (Join-Path $Kaynak 'kaynak.json')) { Copy-Item -LiteralPath (Join-Path $Kaynak 'kaynak.json') -Destination $kimlik -Force }
    elseif (Test-Path -LiteralPath $kimlik) { Remove-Item -LiteralPath $kimlik }
    # EXE en son yazılır; yarıda kalan kopya eski sürümü bozmaz.
    Copy-Item -LiteralPath (Join-Path $Kaynak 'praxbyte.exe') -Destination (Join-Path $Hedef 'praxbyte.exe') -Force
    if ((Get-FileHash (Join-Path $Kaynak 'praxbyte.exe')).Hash -ne (Get-FileHash (Join-Path $Hedef 'praxbyte.exe')).Hash) { throw "EXE doğrulanamadı: $Hedef" }
}

if (-not $YalnizKisayol) {
    foreach ($p in @('praxbyte.exe') + $parcalar) {
        foreach ($k in $Aday, $Kurulum) { if (-not (Test-Path -LiteralPath (Join-Path $k $p))) { throw "Eksik: $(Join-Path $k $p)" } }
    }
    $onceki = Join-Path $Kurulum "Onceki-Surum-$OncekiAd"
    if (Test-Path -LiteralPath $onceki) { throw "Bu ad zaten kullanılmış: $onceki" }

    if (-not $Sinama) {
        $betik = Join-Path $PSScriptRoot 'Profil-Yedegi.ps1'
        $yedekler = Join-Path $Kurulum 'Profil-Yedekleri'
        & $betik -Islem Yedekle -Hedef $yedekler
        $son = Get-ChildItem -LiteralPath $yedekler -Directory -Filter 'profil-yedegi-*' | Sort-Object Name | Select-Object -Last 1
        & $betik -Islem Dogrula -Hedef $son.FullName
    }

    Copy-Surum $Kurulum $onceki
    "Önceki sürüm saklandı: $(Split-Path $onceki -Leaf)"
    try { Copy-Surum $Aday $Kurulum }
    catch {
        Copy-Surum $onceki $Kurulum
        throw "Güncelleme yapılamadı, önceki sürüm geri kondu. $($_.Exception.Message)"
    }
    "Kuruldu: $((Get-FileHash (Join-Path $Kurulum 'praxbyte.exe')).Hash)"
}

$kabuk = New-Object -ComObject WScript.Shell
$exe = Join-Path $Kurulum 'praxbyte.exe'
$tek = Join-Path $Masaustu 'PraxByte.lnk'
$arsiv = Join-Path $Kurulum 'Eski-Kisayollar'
foreach ($l in Get-ChildItem -LiteralPath $Masaustu -Filter '*.lnk') {
    # Bazı uygulama kısayollarının hedefi boştur.
    if (-not $kabuk.CreateShortcut($l.FullName).TargetPath.EndsWith('\praxbyte.exe', 'OrdinalIgnoreCase')) { continue }
    New-Item -ItemType Directory -Force -Path $arsiv | Out-Null
    $ad = Join-Path $arsiv ('{0}-{1:yyyyMMdd-HHmmss}.lnk' -f $l.BaseName, (Get-Date))
    Move-Item -LiteralPath $l.FullName -Destination $ad
    "Kısayol arşive taşındı: $($l.Name)"
}
$k = $kabuk.CreateShortcut($tek)
$k.TargetPath = $exe
$k.WorkingDirectory = $Kurulum
$k.IconLocation = "$exe,0"
$k.Description = 'PraxByte'
$k.Save()
if ($kabuk.CreateShortcut($tek).TargetPath -ne $exe) { throw 'Kısayol doğrulanamadı.' }
'Masaüstü kısayolu hazır: PraxByte'
