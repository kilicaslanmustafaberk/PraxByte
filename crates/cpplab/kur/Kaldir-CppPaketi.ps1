#Requires -Version 5.1
<#
.SYNOPSIS
PraxByte C++ dil paketini Program Files altından kaldırır (yönetici onayı gerekir).

.DESCRIPTION
Yalnız <Program Files>\PraxByte\Paketler\cpp-llvm-mingw-20261215 silinir. Boş kalırsa
Paketler ve PraxByte klasörleri de kaldırılır; içinde başka dosya varsa dokunulmaz.
#>
$ErrorActionPreference = 'Stop'
$kimlik = [Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()
if (-not $kimlik.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Error 'Bu betik yönetici olarak çalıştırılmalıdır.'
    exit 2
}
$pf = [Environment]::GetFolderPath([Environment+SpecialFolder]::ProgramFiles)
$ust = Join-Path $pf 'PraxByte'
$paketler = Join-Path $ust 'Paketler'
$hedef = Join-Path $paketler 'cpp-llvm-mingw-20261215'
if (Test-Path -LiteralPath $hedef) {
    Remove-Item -LiteralPath $hedef -Recurse -Force
}
foreach ($k in @($paketler, $ust)) {
    if ((Test-Path -LiteralPath $k) -and -not (Get-ChildItem -LiteralPath $k -Force)) {
        Remove-Item -LiteralPath $k -Force
    }
}
Write-Output "Kaldırıldı: $hedef"
exit 0
