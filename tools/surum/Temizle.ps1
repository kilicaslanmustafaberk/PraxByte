<#
.SYNOPSIS
Yeniden üretilebilen derleme artıklarını bulur. Varsayılan olarak yalnız listeler; silmek için -Uygula gerekir.

.DESCRIPTION
Yalnız aşağıdaki sabit yollara bakar; korunan-adaylar.txt içindeki doğrulama adaylarını silmez; başka klasör kabul etmez. Kaynak koda, profillere, raporlara, günlük kuruluma,
derleyici paketlerine ve ölçüm kayıtlarına dokunmaz. Derleme sürüyorsa, yolda bağlantı (junction ya da symlink) varsa
veya klasörde Git'in izlediği dosya varsa o öğeyi silmez.

.EXAMPLE
powershell -NoProfile -ExecutionPolicy Bypass -File tools\surum\Temizle.ps1
.EXAMPLE
powershell -NoProfile -ExecutionPolicy Bypass -File tools\surum\Temizle.ps1 -Uygula
#>
param([switch]$Uygula)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$kok = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$hedef = Join-Path $kok 'apps\desktop\src-tauri\target'

$adaylar = [Collections.Generic.List[object]]::new()
function Add-Aday([string]$Yol, [string]$Neden) {
    if (Test-Path -LiteralPath $Yol) { $adaylar.Add([pscustomobject]@{ Yol = $Yol; Neden = $Neden }) }
}

foreach ($tur in 'debug', 'release') {
    Add-Aday (Join-Path $hedef "$tur\incremental") 'Artımlı derleme önbelleği'
    # Cargo her yapılandırma için ayrı klasör açar ve eskisini silmez. En yeni sekizi yeterlidir.
    $birim = Join-Path $hedef "$tur\build\praxbyte"
    if (Test-Path -LiteralPath $birim) {
        Get-ChildItem -LiteralPath $birim -Directory | Sort-Object LastWriteTime -Descending | Select-Object -Skip 8 |
            ForEach-Object { Add-Aday $_.FullName 'Uygulamanın eski derlemesi' }
    }
}
if (Test-Path -LiteralPath $hedef) {
    # En yeni doğrulama adayı ile korunan-adaylar.txt içindekiler kalır. Günlük kurulum bu klasörden bağımsızdır.
    # Liste okunamıyorsa hiçbir aday silinmez; korunması istenen bir sürüm yanlışlıkla gitmesin.
    $liste = Join-Path $PSScriptRoot 'korunan-adaylar.txt'
    $korunan = if (Test-Path -LiteralPath $liste) { @(Get-Content -LiteralPath $liste -Encoding UTF8 | ForEach-Object { $_.Trim() } | Where-Object { $_ -and -not $_.StartsWith('#') }) } else { @('*') }
    Get-ChildItem -LiteralPath $hedef -Directory -Filter 'aday-*' | Sort-Object LastWriteTime -Descending | Select-Object -Skip 1 | Where-Object { $ad = $_.Name; -not ($korunan | Where-Object { $ad -like $_ }) } |
        ForEach-Object { Add-Aday $_.FullName 'Eski doğrulama adayı' }
}
foreach ($y in 'crates\wasi-kosucu', 'crates\lab8086', 'research\cpp-lab\wasi\kosucu', 'research\cpu-fizibilite\marty-prototip') {
    Add-Aday (Join-Path $kok "$y\target") 'Yan paketin derleme çıktısı'
}
$arac = Join-Path $kok 'research\cpp-lab\arac'
$arsiv = Join-Path $arac 'indirme\wasi-sdk-35.0-x86_64-windows.tar.gz'
# Açılmış kopya, yalnız doğrulanmış arşiv duruyorsa gereksizdir (Hazirla-WASI.ps1 onu yeniden açar).
if ((Test-Path -LiteralPath $arsiv) -and (Test-Path -LiteralPath "$arac\.wasi-acilan") -and
    (Get-FileHash -LiteralPath $arsiv).Hash -eq '1B7B1A913800D15A033E70EC0D2EA5809023E683E08D0D57FD88C752545935AB') {
    Add-Aday "$arac\.wasi-acilan" 'Arşivi duran WASI SDK kopyası'
}

if ($Uygula -and (Get-Process -Name cargo, rustc -ErrorAction SilentlyContinue)) { throw 'Derleme sürüyor. Bitince yeniden dene; hiçbir şey silinmedi.' }

$toplam = [long]0
foreach ($a in $adaylar) {
    $goreli = $a.Yol.Substring($kok.Length + 1)
    if (-not $a.Yol.StartsWith("$kok\", 'OrdinalIgnoreCase')) { throw "Proje dışında: $($a.Yol)" }
    $ogeler = @(Get-Item -LiteralPath $a.Yol -Force) + @(Get-ChildItem -LiteralPath $a.Yol -Recurse -Force)
    if ($ogeler | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }) { "ATLANDI   $goreli (bağlantı içeriyor)"; continue }
    if (git -C $kok ls-files -- $goreli) { "ATLANDI   $goreli (Git izliyor)"; continue }
    $boyut = [long]0
    foreach ($o in $ogeler) { if ($o -is [IO.FileInfo]) { $boyut += $o.Length } }
    # Boş klasörün silinmesi yer kazandırmaz.
    if ($boyut -eq 0) { continue }
    $toplam += $boyut
    if ($Uygula) { Remove-Item -LiteralPath $a.Yol -Recurse -Force }
    '{0,9:N1} MB  {1}  ({2})' -f ($boyut / 1MB), $goreli, $a.Neden
}
'{0:N2} GB {1}' -f ($toplam / 1GB), $(if ($Uygula) { 'silindi.' } else { 'silinebilir. Silmek için -Uygula ekle.' })
