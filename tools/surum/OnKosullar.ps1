# Salt okunur paket denetimi. 64 bit Windows PowerShell veya PowerShell 7 ile çalışır.
param([Parameter(Mandatory)][string]$Aday)
$ErrorActionPreference = 'Stop'
$eksik = [Collections.Generic.List[string]]::new()
function Test-Bilesen([string]$Ad, [bool]$Var, [bool]$Zorunlu = $false) {
    if ($Var) { "VAR  $Ad" }
    elseif ($Zorunlu) { $eksik.Add($Ad); "EKSİK  $Ad" }
    else { "İSTEĞE BAĞLI, BULUNAMADI  $Ad" }
}
Test-Bilesen 'Windows x64, 64 bit kabuk' ([Environment]::Is64BitProcess -and $env:PROCESSOR_ARCHITECTURE -eq 'AMD64') $true
$id = '{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'
$web = $false
foreach ($k in 'HKLM:\SOFTWARE\WOW6432Node','HKCU:\Software') {
    $v = Get-ItemPropertyValue -LiteralPath "$k\Microsoft\EdgeUpdate\Clients\$id" -Name pv -ErrorAction SilentlyContinue
    if ($v -and $v -as [version] -and [version]$v -gt [version]'0.0.0.0') { $web = $true }
}
Test-Bilesen 'WebView2 Runtime' $web $true
foreach ($f in 'praxbyte.exe','nasm\nasm.exe','nasm\LICENSE.txt','Lisanslar\BILESENLER.md','Lisanslar\UCUNCU-TARAF-BILDIRIMLERI.txt') {
    Test-Bilesen $f (Test-Path -LiteralPath (Join-Path $Aday $f) -PathType Leaf) $true
}
foreach ($dll in 'MSVCP140.dll','VCRUNTIME140.dll','VCRUNTIME140_1.dll') {
    Test-Bilesen $dll (Test-Path -LiteralPath "$env:WINDIR\System32\$dll" -PathType Leaf)
}
Test-Bilesen 'C/C++ WASI' (Test-Path -LiteralPath "$env:ProgramFiles\PraxByte\Toolchains\cpp-wasi-35\praxbyte-paket.txt" -PathType Leaf)
Test-Bilesen 'LocalDB' (Test-Path "$env:ProgramFiles\Microsoft SQL Server\*\Tools\Binn\SqlLocalDB.exe" -PathType Leaf)
$kok = Join-Path $env:LOCALAPPDATA 'app.praxbyte.desktop'
Test-Bilesen 'MySQL' (Test-Path -LiteralPath "$kok\sql\mysql\bin\mysqld.exe" -PathType Leaf)
Test-Bilesen 'Yerel model' (Test-Path "$kok\yapay-zeka\modeller\*.gguf" -PathType Leaf)
if ($eksik.Count) { throw "Gerekli bileşenler eksik: $($eksik -join ', ')" }
