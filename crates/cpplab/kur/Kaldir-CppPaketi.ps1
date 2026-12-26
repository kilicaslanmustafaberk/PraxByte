#Requires -Version 5.1
<#
.SYNOPSIS
PraxByte C++ paketlerinden birini Program Files altından kaldırır (yönetici onayı gerekir).

.DESCRIPTION
Yalnız seçilen paket silinir: Yerel paket PraxByte\Paketler, Wasi paketi PraxByte\Toolchains
altındadır. Boş kalan üst klasörler de kaldırılır; içinde başka dosya varsa dokunulmaz.
Öğrencinin dosyaları, notları ve ilerlemesi bu klasörlerde durmaz; silinmez.

.PARAMETER SinamaKoku
Yalnız deneme içindir: Program Files yerine kullanılacak geçici klasör (Kur-CppPaketi.ps1 ile aynı).
#>
param(
    [ValidateSet('Yerel', 'Wasi')][string]$Tur = 'Yerel',
    [string]$SinamaKoku
)
$ErrorActionPreference = 'Stop'
$pf = [Environment]::GetFolderPath([Environment+SpecialFolder]::ProgramFiles)
if ($SinamaKoku) {
    $pf = [IO.Path]::GetFullPath($SinamaKoku)
} else {
    $kimlik = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
    if (-not $kimlik.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        [Console]::Error.WriteLine('Bu betik yönetici olarak çalıştırılmalıdır.')
        exit 2
    }
}
$ust = Join-Path $pf 'PraxByte'
$paketler = Join-Path $ust $(if ($Tur -eq 'Wasi') { 'Toolchains' } else { 'Paketler' })
$hedef = Join-Path $paketler $(if ($Tur -eq 'Wasi') { 'cpp-wasi-35' } else { 'cpp-llvm-mingw-20261215' })
foreach ($k in @($hedef, "$hedef.kuruluyor", "$hedef.eski")) {
    if (Test-Path -LiteralPath $k) { Remove-Item -LiteralPath $k -Recurse -Force }
}
foreach ($k in @($paketler, $ust)) {
    if ((Test-Path -LiteralPath $k) -and -not (Get-ChildItem -LiteralPath $k -Force)) {
        Remove-Item -LiteralPath $k -Force
    }
}
Write-Output "Kaldırıldı: $hedef"
exit 0
