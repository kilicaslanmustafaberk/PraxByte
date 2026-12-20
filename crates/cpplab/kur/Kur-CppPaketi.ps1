#Requires -Version 5.1
<#
.SYNOPSIS
PraxByte C++ dil paketini Program Files altına kurar (yönetici onayı gerekir).

.DESCRIPTION
Yalnız bu işlem için yönetici izni kullanılır. Yapılanlar:
1. Kaynak paketin bildirim özeti ürünün sabit özetiyle karşılaştırılır; uyuşmazsa kurulmaz.
2. Paket <Program Files>\PraxByte\Paketler\cpp-llvm-mingw-20261215 klasörüne kopyalanır.
   Program Files, Windows bilinen klasör API'siyle çözülür (sürücü harfi varsayılmaz).
3. Yalnız bu paket klasörünün izinleri ayarlanır: devralma kapatılır; SYSTEM ve Yöneticiler
   tam denetim, Kullanıcılar okuma ve çalıştırma, PraxByte araç zinciri yeteneği okuma ve
   çalıştırma. "Tüm uygulama paketleri" grubuna izin verilmez: yalıtılmış öğrenci programı
   paketi göremez, yalnız yeteneği taşıyan derleyici görür.
Program Files, PraxByte ve Paketler klasörlerinin izinleri değiştirilmez. PATH, ortam
değişkeni veya kayıt defteri değiştirilmez. Var olan kurulumun üzerine yazılmaz.

.PARAMETER Kaynak
Doğrulanmış çekirdek paket klasörü (praxbyte-paket.txt içermeli).
#>
param(
    [Parameter(Mandatory = $true)][string]$Kaynak
)
$ErrorActionPreference = 'Stop'

# Ürünün güven kökü (crates/cpplab/src/paket.rs BILDIRIM_OZETI) ve yetenek SID'i
# (crates/cpplab/src/arac.rs YETENEK = praxbyteCppAracZinciri, DeriveCapabilitySidsFromName).
$BildirimOzeti = '1D6F219DC764E2F9043AE69BE5CDCAEF8E16CE4085492851633B16248BDEE9CD'
$YetenekSid = 'S-1-15-3-1024-3601604065-2060287574-2151558711-1394886017-147803234-1080583015-3660472989-1230658596'
$PaketAdi = 'cpp-llvm-mingw-20261215'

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
    Write-Error "Hedef zaten var: $hedef. Önce Kaldir-CppPaketi.ps1 çalıştırın."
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
Write-Output "Kuruldu: $hedef"
exit 0
