# PraxByte 0.7.7A: WASI SDK (Clang + wasi-libc + libc++) araştırma paketini hazırlar.
# Kurulum yapmaz, PATH ve ortam değişkenlerini değiştirmez, yönetici izni istemez.
# Çıktı (Git dışında): research/cpp-lab/arac/wasi-sdk-35-cekirdek
# Kullanım (proje kökünde): powershell -NoProfile -ExecutionPolicy Bypass -File research\cpp-lab\Hazirla-WASI.ps1
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
# Özet, GitHub sürüm API'sindeki "digest" alanından alındı (22.12.2026).
$Ad = 'wasi-sdk-35.0-x86_64-windows'
$Url = "https://github.com/WebAssembly/wasi-sdk/releases/download/wasi-sdk-35/$Ad.tar.gz"
$Sha256 = '1B7B1A913800D15A033E70EC0D2EA5809023E683E08D0D57FD88C752545935AB'
$kok = Join-Path $PSScriptRoot 'arac'
$arsiv = Join-Path $kok "indirme\$Ad.tar.gz"
$acik = Join-Path $kok ".wasi-acilan\$Ad"
$hedef = Join-Path $kok 'wasi-sdk-35-cekirdek'
New-Item -ItemType Directory -Force -Path (Split-Path $arsiv), (Split-Path $acik) | Out-Null
if (!(Test-Path -LiteralPath $arsiv)) {
    # Büyük dosya (643 MiB): bağlantı koparsa aynı komut kaldığı yerden sürer.
    & "$env:SystemRoot\System32\curl.exe" --fail --location -C - --proto '=https' --tlsv1.2 --silent --show-error -o "$arsiv.part" $Url
    if ($LASTEXITCODE -ne 0) { throw "İndirme başarısız ($LASTEXITCODE). Komutu yeniden çalıştırın." }
    Move-Item -LiteralPath "$arsiv.part" -Destination $arsiv
}
if ((Get-FileHash -LiteralPath $arsiv -Algorithm SHA256).Hash -ne $Sha256) { throw 'Arşiv doğrulanamadı. Arşiv kullanılmadı.' }
if (!(Test-Path -LiteralPath "$acik\VERSION")) {
    & "$env:SystemRoot\System32\tar.exe" -xf $arsiv -C (Split-Path $acik)
    if ($LASTEXITCODE -ne 0) { throw "Arşiv açılamadı ($LASTEXITCODE)." }
}
if (Test-Path -LiteralPath $hedef) { Write-Host "Zaten hazır: $hedef"; exit 0 }
# Yalnız wasm32-wasip1 hedefinin derleme ve bağlaması için gereken dosyalar.
$kopya = @(
    @('bin\clang.exe', 'bin'), @('bin\wasm-ld.exe', 'bin'), @('VERSION', '.'),
    @('lib\clang\23\include', 'lib\clang\23'),
    @('lib\clang\23\lib\wasm32-unknown-wasip1', 'lib\clang\23\lib'),
    @('share\wasi-sysroot\lib\wasm32-wasip1', 'share\wasi-sysroot\lib')
)
foreach ($k in $kopya) {
    $d = Join-Path $hedef $k[1]
    New-Item -ItemType Directory -Force -Path $d | Out-Null
    Copy-Item -LiteralPath (Join-Path $acik $k[0]) -Destination $d -Recurse
}
$inc = Join-Path $hedef 'share\wasi-sysroot\include'
New-Item -ItemType Directory -Force -Path $inc | Out-Null
Get-ChildItem -LiteralPath "$acik\share\wasi-sysroot\include" |
    Where-Object { $_.Name -notmatch '^wasm32-(wasip1-threads|wasip2|wasip3|webp2)$' } |
    Copy-Item -Destination $inc -Recurse
$t = Get-ChildItem -LiteralPath $hedef -Recurse -File | Measure-Object Length -Sum
Write-Host ("Hazır: {0} dosya, {1:N1} MiB" -f $t.Count, ($t.Sum / 1MB))
