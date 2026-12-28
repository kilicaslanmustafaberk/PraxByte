#Requires -Version 5.1
<#
.SYNOPSIS
PraxByte C++ paketlerinden birini Program Files altına kurar (yönetici onayı gerekir).

.DESCRIPTION
Yalnız bu işlem için yönetici izni kullanılır. Yapılanlar:
1. Kaynak paketin bildirim özeti ürünün sabit özetiyle karşılaştırılır; uyuşmazsa kurulmaz.
2. Paket, hedefin yanında geçici adlı bir klasöre kopyalanır. Önce klasörün izinleri ayarlanır:
   devralma kapatılır; SYSTEM ve Yöneticiler tam denetim, Kullanıcılar okuma ve çalıştırma,
   PraxByte araç zinciri yeteneği okuma ve çalıştırma. "Tüm uygulama paketleri" grubuna izin
   verilmez: yalıtılmış öğrenci programı paketi göremez, yalnız yeteneği taşıyan derleyici
   görür. Wasi paketinde koşucu yalnız kendi klasörünü okuyabilir.
3. Kopyadaki her dosya bildirimdeki SHA-256 özetiyle doğrulanır; eksik, değişmiş ya da fazla
   dosya varsa kopya silinir ve kurulum yapılmaz.
4. Doğrulanan klasör son adını alır. Bu adım yeniden adlandırmadır; yarım paket oluşmaz.
Yerel paket PraxByte\Paketler, Wasi paketi PraxByte\Toolchains altındadır. Bu üst klasörlerin
izinleri değiştirilmez. PATH, ortam değişkeni veya kayıt defteri değiştirilmez.

.PARAMETER Tur
Yerel: hazır örneklerin LLVM-MinGW paketi. Wasi: öğrenci kodunun paketi (0.7.10).

.PARAMETER Kaynak
Doğrulanmış çekirdek paket klasörü (praxbyte-paket.txt içermeli).

.PARAMETER Onar
Kurulu paketi yenisiyle değiştirir. Yeni kopya doğrulanmadan eskisine dokunulmaz; değiştirme
yarıda kalırsa eski paket geri konur.

.PARAMETER SinamaKoku
Yalnız deneme içindir: Program Files yerine kullanılacak geçici klasör. Yönetici izni istenmez,
sahip değiştirilmez. Program Files altındaki bir klasör verilemez. Bu yolla kurulan paket gerçek
Program Files kurulumunun kanıtı değildir.
#>
param(
    [Parameter(Mandatory = $true)][string]$Kaynak,
    [ValidateSet('Yerel', 'Wasi')][string]$Tur = 'Yerel',
    [switch]$Onar,
    [string]$SinamaKoku
)
$ErrorActionPreference = 'Stop'
function Stop-Kurulum([string]$Ileti, [int]$Kod) {
    [Console]::Error.WriteLine($Ileti)
    exit $Kod
}

# Ürünün güven kökü (crates/cpplab/src/paket.rs BILDIRIM_OZETI) ve yetenek SID'i
# (crates/cpplab/src/arac.rs YETENEK = praxbyteCppAracZinciri, DeriveCapabilitySidsFromName).
$BildirimOzeti = '1D6F219DC764E2F9043AE69BE5CDCAEF8E16CE4085492851633B16248BDEE9CD'
$YetenekSid = 'S-1-15-3-1024-3601604065-2060287574-2151558711-1394886017-147803234-1080583015-3660472989-1230658596'
$PaketAdi = 'cpp-llvm-mingw-20261215'
$UstAdi = 'Paketler'
$KosucuSid = $null
if ($Tur -eq 'Wasi') {
    # crates/cpplab/src/paket.rs WASI_BILDIRIM_OZETI; crates/cpplab/src/wasi.rs yetenekleri.
    $BildirimOzeti = 'B5ACD3D11AF3CE0CDB6ED3065131A901EA12991DE286FD7C9529B777FADF7272'
    $YetenekSid = 'S-1-15-3-1024-1793099425-2173752725-2928961210-3804559358-164466722-2988461260-3425149018-414878739'
    $KosucuSid = 'S-1-15-3-1024-1926885531-984991630-1630473362-3848226468-2682035402-2076567737-3854233731-1692469056'
    $PaketAdi = 'cpp-wasi-35'
    $UstAdi = 'Toolchains'
}

$pf = [Environment]::GetFolderPath([Environment+SpecialFolder]::ProgramFiles)
if (-not $pf) { Stop-Kurulum 'Program Files klasörü çözülemedi. Kurulum yapılmadı.' 5 }
if ($SinamaKoku) {
    $kok = [IO.Path]::GetFullPath($SinamaKoku)
    if (($kok.TrimEnd('\') + '\').StartsWith($pf + '\', [StringComparison]::OrdinalIgnoreCase)) {
        Stop-Kurulum 'Sınama klasörü Program Files altında olamaz. Kurulum yapılmadı.' 5
    }
} else {
    $kok = $pf
    $kimlik = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
    if (-not $kimlik.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        Stop-Kurulum 'Bu betik yönetici olarak çalıştırılmalıdır. Kurulum yapılmadı.' 2
    }
}

function Get-Ozet([string]$Yol) {
    $a = [IO.File]::OpenRead($Yol)
    $h = [Security.Cryptography.SHA256]::Create()
    try { [BitConverter]::ToString($h.ComputeHash($a)).Replace('-', '') } finally { $h.Dispose(); $a.Dispose() }
}

$bildirim = Join-Path $Kaynak 'praxbyte-paket.txt'
if (-not (Test-Path -LiteralPath $bildirim -PathType Leaf)) {
    Stop-Kurulum "Paket bildirimi bulunamadı: $bildirim. Kurulum yapılmadı." 3
}
$ozet = Get-Ozet $bildirim
if ($ozet -ne $BildirimOzeti) {
    Stop-Kurulum "Bildirim özeti beklenenden farklı ($ozet). Kurulum yapılmadı." 4
}

$ust = Join-Path (Join-Path $kok 'PraxByte') $UstAdi
$hedef = Join-Path $ust $PaketAdi
$yeni = "$hedef.kuruluyor"
$eski = "$hedef.eski"
# Önceki değiştirme yarıda kaldıysa (bilgisayar kapandı gibi) eski paket yerine konur.
if ((Test-Path -LiteralPath $eski) -and -not (Test-Path -LiteralPath $hedef)) {
    Rename-Item -LiteralPath $eski -NewName $PaketAdi
}
$var = Test-Path -LiteralPath $hedef
if ($var -and -not $Onar) {
    Stop-Kurulum "Hedef zaten var: $hedef. Yenilemek için -Onar kullanın." 6
}
foreach ($k in @($yeni, $eski)) {
    if (Test-Path -LiteralPath $k) { Remove-Item -LiteralPath $k -Recurse -Force }
}

try {
    New-Item -ItemType Directory -Path $yeni -Force | Out-Null
    # Kopyalamadan önce izinler: yarım kopya da korumalı olsun. Sınama klasöründe kopyayı
    # yazabilmek için kullanıcının tam izni kopyalama bitene kadar durur.
    $izinler = @('*S-1-5-18:(OI)(CI)F', '*S-1-5-32-544:(OI)(CI)F', '*S-1-5-32-545:(OI)(CI)RX', "*${YetenekSid}:(OI)(CI)RX")
    if ($SinamaKoku) { $izinler += "*$([Security.Principal.WindowsIdentity]::GetCurrent().User.Value):(OI)(CI)F" }
    & icacls.exe $yeni /inheritance:r /grant:r $izinler | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "İzinler ayarlanamadı (icacls $LASTEXITCODE)." }
    if (-not $SinamaKoku) {
        & icacls.exe $yeni /setowner '*S-1-5-32-544' | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'Paket sahibi ayarlanamadı.' }
    }
    Copy-Item -Path (Join-Path $Kaynak '*') -Destination $yeni -Recurse

    # Kopyanın her dosyası doğrulanır; kaynak kopyalama sırasında değişmiş olabilir.
    $yb = Join-Path $yeni 'praxbyte-paket.txt'
    if ((Get-Ozet $yb) -ne $BildirimOzeti) { throw 'Kopyalanan bildirim doğrulanamadı.' }
    $beklenen = @{}
    foreach ($l in [IO.File]::ReadAllLines($yb, [Text.Encoding]::UTF8)) {
        if ($l.StartsWith('dosya ')) {
            $p = $l.Split([char[]]' ', 4)
            $beklenen[$p[3]] = $p[1]
        }
    }
    $sayi = 0
    foreach ($f in (Get-ChildItem -LiteralPath $yeni -Recurse -Force)) {
        if ($f.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Pakette bağlantı var: $($f.Name)." }
        if ($f.PSIsContainer) { continue }
        $g = $f.FullName.Substring($yeni.Length + 1).Replace('\', '/')
        if ($g -eq 'praxbyte-paket.txt') { continue }
        if (-not $beklenen.ContainsKey($g)) { throw "Bildirimde olmayan dosya: $g." }
        if ((Get-Ozet $f.FullName) -ne $beklenen[$g]) { throw "Dosya değişmiş: $g." }
        $sayi++
    }
    if ($sayi -ne $beklenen.Count) { throw "$($beklenen.Count - $sayi) dosya eksik." }

    if ($KosucuSid) {
        & icacls.exe (Join-Path $yeni 'kosucu') /grant "*${KosucuSid}:(OI)(CI)RX" | Out-Null
        if ($LASTEXITCODE -ne 0) { throw "Koşucu izni ayarlanamadı (icacls $LASTEXITCODE)." }
    }
    if ($var) { Rename-Item -LiteralPath $hedef -NewName "$PaketAdi.eski" }
    try {
        Rename-Item -LiteralPath $yeni -NewName $PaketAdi
    } catch {
        if ($var) { Rename-Item -LiteralPath $eski -NewName $PaketAdi }
        throw
    }
} catch {
    if (Test-Path -LiteralPath $yeni) { Remove-Item -LiteralPath $yeni -Recurse -Force -ErrorAction SilentlyContinue }
    $son = if ($var) { 'Kurulu paket değişmedi.' } else { 'Kurulum geri alındı.' }
    Stop-Kurulum "$($_.Exception.Message) $son" 8
}
if (Test-Path -LiteralPath $eski) { Remove-Item -LiteralPath $eski -Recurse -Force -ErrorAction SilentlyContinue }

if ($Tur -eq 'Wasi') {
    $eksik = @('MSVCP140.dll', 'VCRUNTIME140.dll', 'VCRUNTIME140_1.dll') |
        Where-Object { -not (Test-Path -LiteralPath (Join-Path ([Environment]::SystemDirectory) $_)) }
    if ($eksik) {
        Write-Output "Uyarı: Microsoft Visual C++ çalışma kitaplığı eksik ($($eksik -join ', ')). Paket kuruldu ama derleme bu kitaplık kurulunca çalışır."
    }
}
Write-Output "Kuruldu: $hedef ($sayi dosya doğrulandı)"
exit 0
