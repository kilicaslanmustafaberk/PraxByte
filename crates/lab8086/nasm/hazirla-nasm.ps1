# NASM 3.02 Windows x64 ikilisini resmî siteden ext\nasm içine alır ve sabit SHA-256 değerleriyle doğrular.
# Kullanım (crates\lab8086 klasöründe): powershell -NoProfile -ExecutionPolicy Bypass -File nasm\hazirla-nasm.ps1
# ext\ Git'e girmez. NASM ikilisi imzasızdır; bütünlük yalnız aşağıdaki özetlere dayanır (rapor 0029).
$ErrorActionPreference = 'Stop'
$url = 'https://www.nasm.us/pub/nasm/releasebuilds/3.02/win64/nasm-3.02-win64.zip'
$zipSha = '161D0BFAFF53C2F9E9F3E69FD0672323EBABAFD1268976A5CEC11BE92A19AEE7'
$exeSha = '04EC2385879F7E1C45DBE76C4020970555DE48EEB97C23F59620EDE061328F51'
$root = Split-Path -Parent $PSScriptRoot
$dst = Join-Path $root 'ext\nasm'
$zip = Join-Path $dst 'indir\nasm-3.02-win64.zip'
New-Item -ItemType Directory -Force (Split-Path $zip) | Out-Null
if (-not (Test-Path $zip)) { Invoke-WebRequest -UseBasicParsing $url -OutFile $zip }
if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $zipSha) { throw "Zip özeti uyuşmuyor: $zip" }
$open = Join-Path $dst 'acik'
if (Test-Path $open) { Remove-Item -Recurse -Force $open }
Expand-Archive $zip $open
$exe = Join-Path $open 'nasm-3.02\nasm.exe'
if ((Get-FileHash $exe -Algorithm SHA256).Hash -ne $exeSha) { throw "nasm.exe özeti uyuşmuyor" }
& $exe -v
Write-Output "hazır: $exe"
