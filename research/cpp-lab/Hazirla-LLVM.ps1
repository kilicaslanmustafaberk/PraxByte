# PraxByte 0.7.2C: LLVM-MinGW UCRT x64 araç zincirini sabit sürümle araştırma klasörüne hazırlar.
# Kurulum yapmaz, PATH ve ortam değişkenlerini değiştirmez, yönetici izni istemez.
# Çıktı: research/cpp-lab/arac/llvm-mingw-<sürüm>-ucrt-x86_64 (Git dışında).
# Kullanım (proje kökünde): powershell -NoProfile -ExecutionPolicy Bypass -File research\cpp-lab\Hazirla-LLVM.ps1
[CmdletBinding()]
param([switch]$YenidenAc)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# Sabit sürüm. Değer GitHub sürüm API'sindeki "digest" alanından alındı (sunucunun yüklemede hesapladığı özet).
# Proje imza, checksum dosyası veya GitHub attestation yayımlamıyor (20.12.2026 sorgusu: 404).
$Surum = '20261215'
$Ad = "llvm-mingw-$Surum-ucrt-x86_64"
$Url = "https://github.com/mstorsjo/llvm-mingw/releases/download/$Surum/$Ad.zip"
$Sha256 = '3A8A99A53BA23F48E8F9C41214E3170A97AEB1B0B7D9DD2EB4E2C514669A2797'
$Boyut = 190743735

$kok = Join-Path $PSScriptRoot 'arac'
$indirme = Join-Path $kok 'indirme'
$arsiv = Join-Path $indirme "$Ad.zip"
$hedef = Join-Path $kok $Ad
New-Item -ItemType Directory -Force -Path $indirme | Out-Null

if (!(Test-Path -LiteralPath $arsiv)) {
    $gecici = "$arsiv.part"
    Write-Host "İndiriliyor: $Url"
    & "$env:SystemRoot\System32\curl.exe" --fail --location --proto '=https' --tlsv1.2 --silent --show-error -o $gecici $Url
    if ($LASTEXITCODE -ne 0) { Remove-Item -LiteralPath $gecici -ErrorAction SilentlyContinue; throw "İndirme başarısız ($LASTEXITCODE)." }
    Move-Item -LiteralPath $gecici -Destination $arsiv
}
$len = (Get-Item -LiteralPath $arsiv).Length
$ozet = (Get-FileHash -LiteralPath $arsiv -Algorithm SHA256).Hash
if ($len -ne $Boyut -or $ozet -ne $Sha256) {
    throw "Arşiv doğrulanamadı: boyut $len (beklenen $Boyut), SHA-256 $ozet (beklenen $Sha256). Arşiv kullanılmadı."
}
Write-Host "Arşiv doğrulandı: $len bayt, SHA-256 $ozet"

if ((Test-Path -LiteralPath $hedef) -and !$YenidenAc) {
    Write-Host "Zaten açılmış: $hedef"
} else {
    if (Test-Path -LiteralPath $hedef) { Remove-Item -LiteralPath $hedef -Recurse -Force }
    $acilan = Join-Path $kok ".acilan-$([guid]::NewGuid().ToString('N'))"
    New-Item -ItemType Directory -Path $acilan | Out-Null
    try {
        & "$env:SystemRoot\System32\tar.exe" -xf $arsiv -C $acilan
        if ($LASTEXITCODE -ne 0) { throw "Arşiv açılamadı ($LASTEXITCODE)." }
        $ic = Join-Path $acilan $Ad
        if (!(Test-Path -LiteralPath (Join-Path $ic 'bin\clang++.exe'))) { throw 'Beklenen klasör düzeni bulunamadı.' }
        Move-Item -LiteralPath $ic -Destination $hedef
    } finally {
        Remove-Item -LiteralPath $acilan -Recurse -Force -ErrorAction SilentlyContinue
    }
}
$clang = Join-Path $hedef 'bin\clang++.exe'
& $clang --version | Select-Object -First 3
