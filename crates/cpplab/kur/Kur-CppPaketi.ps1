#Requires -Version 5.1
<#
.SYNOPSIS
PraxByte C++ paketlerinden birini Program Files altına kurar (yönetici onayı gerekir).

.DESCRIPTION
Yalnız bu işlem için yönetici izni kullanılır. Yapılanlar:
1. Kaynak paketin bildirim özeti ürünün sabit özetiyle karşılaştırılır; uyuşmazsa kurulmaz.
2. Paket <Program Files>\PraxByte\Paketler\<paket adı> klasörüne kopyalanır.
   Program Files, Windows bilinen klasör API'siyle çözülür (sürücü harfi varsayılmaz).
3. Yalnız bu paket klasörünün izinleri ayarlanır: devralma kapatılır; SYSTEM ve Yöneticiler
   tam denetim, Kullanıcılar okuma ve çalıştırma, PraxByte araç zinciri yeteneği okuma ve
   çalıştırma. "Tüm uygulama paketleri" grubuna izin verilmez: yalıtılmış öğrenci programı
   paketi göremez, yalnız yeteneği taşıyan derleyici görür. Wasi paketinde koşucu yalnız kendi
   klasörünü okuyabilir.
Program Files, PraxByte ve Paketler klasörlerinin izinleri değiştirilmez. PATH, ortam
değişkeni veya kayıt defteri değiştirilmez. Var olan kurulumun üzerine yazılmaz.

.PARAMETER Tur
Yerel: hazır örneklerin LLVM-MinGW paketi. Wasi: öğrenci kodunun paketi (0.7.10).

.PARAMETER Kaynak
Doğrulanmış çekirdek paket klasörü (praxbyte-paket.txt içermeli).
#>
param(
    [Parameter(Mandatory = $true)][string]$Kaynak,
    [ValidateSet('Yerel', 'Wasi')][string]$Tur = 'Yerel'
)
$ErrorActionPreference = 'Stop'

# Ürünün güven kökü (crates/cpplab/src/paket.rs BILDIRIM_OZETI) ve yetenek SID'i
# (crates/cpplab/src/arac.rs YETENEK = praxbyteCppAracZinciri, DeriveCapabilitySidsFromName).
$BildirimOzeti = '1D6F219DC764E2F9043AE69BE5CDCAEF8E16CE4085492851633B16248BDEE9CD'
$YetenekSid = 'S-1-15-3-1024-3601604065-2060287574-2151558711-1394886017-147803234-1080583015-3660472989-1230658596'
$PaketAdi = 'cpp-llvm-mingw-20261215'
$KosucuSid = $null
if ($Tur -eq 'Wasi') {
    # crates/cpplab/src/paket.rs WASI_BILDIRIM_OZETI; crates/cpplab/src/wasi.rs yetenekleri.
    $BildirimOzeti = '98D4A9469FD8A3D4C67DC88C7CAFCCFE256DA650CCACD121D9B6846CEDC69E37'
    $YetenekSid = 'S-1-15-3-1024-1793099425-2173752725-2928961210-3804559358-164466722-2988461260-3425149018-414878739'
    $KosucuSid = 'S-1-15-3-1024-1926885531-984991630-1630473362-3848226468-2682035402-2076567737-3854233731-1692469056'
    $PaketAdi = 'cpp-wasi-35'
}

$kimlik = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
if (-not $kimlik.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Error 'Bu betik yönetici olarak çalıştırılmalıdır. Kurulum yapılmadı.'
    exit 2
}

$bildirim = Join-Path $Kaynak 'praxbyte-paket.txt'
if (-not (Test-Path -LiteralPath $bildirim -PathType Leaf)) {
    Write-Error "Paket bildirimi bulunamadı: $bildirim. Kurulum yapılmadı."
    exit 3
}
$ozet = (Get-FileHash -LiteralPath $bildirim -Algorithm SHA256).Hash
if ($ozet -ne $BildirimOzeti) {
    Write-Error "Bildirim özeti beklenenden farklı ($ozet). Kurulum yapılmadı."
    exit 4
}

$pf = [Environment]::GetFolderPath([Environment+SpecialFolder]::ProgramFiles)
if (-not $pf) {
    Write-Error 'Program Files klasörü çözülemedi. Kurulum yapılmadı.'
    exit 5
}
$hedef = Join-Path (Join-Path (Join-Path $pf 'PraxByte') 'Paketler') $PaketAdi
if (Test-Path -LiteralPath $hedef) {
    Write-Error "Hedef zaten var: $hedef. Önce Kaldir-CppPaketi.ps1 -Tur $Tur çalıştırın."
    exit 6
}

New-Item -ItemType Directory -Path $hedef -Force | Out-Null
# Kopyalamadan önce izinler: yarım kopya da korumalı olsun.
& icacls.exe $hedef /inheritance:r /grant:r `
    '*S-1-5-18:(OI)(CI)F' `
    '*S-1-5-32-544:(OI)(CI)F' `
    '*S-1-5-32-545:(OI)(CI)RX' `
    "*${YetenekSid}:(OI)(CI)RX" | Out-Null
if ($LASTEXITCODE -ne 0) {
    Remove-Item -LiteralPath $hedef -Recurse -Force
    Write-Error "İzinler ayarlanamadı (icacls $LASTEXITCODE). Kurulum geri alındı."
    exit 7
}
& icacls.exe $hedef /setowner '*S-1-5-32-544' | Out-Null

if ($LASTEXITCODE -ne 0) {
    throw "Paket sahibi doğrulanamadı. Kopyalama yapılmadı."
}
Copy-Item -Path (Join-Path $Kaynak '*') -Destination $hedef -Recurse

$kopyaOzet = (Get-FileHash -LiteralPath (Join-Path $hedef 'praxbyte-paket.txt') -Algorithm SHA256).Hash
if ($kopyaOzet -ne $BildirimOzeti) {
    Remove-Item -LiteralPath $hedef -Recurse -Force
    Write-Error 'Kopyalanan bildirim doğrulanamadı. Kurulum geri alındı.'
    exit 8
}
if ($KosucuSid) {
    & icacls.exe (Join-Path $hedef 'kosucu') /grant "*${KosucuSid}:(OI)(CI)RX" | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Remove-Item -LiteralPath $hedef -Recurse -Force
        Write-Error "Koşucu izni ayarlanamadı (icacls $LASTEXITCODE). Kurulum geri alındı."
        exit 7
    }
}
Write-Output "Kuruldu: $hedef"
exit 0
