#requires -Version 5.1
# Programı görünmez, ayrı bir Windows masaüstünde açar. masaustu.mjs tarafından kullanılır.
param([Parameter(Mandatory)][string]$Exe, [string]$Argumanlar = '', [string]$Klasor = '')
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object Text.UTF8Encoding $false
Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot 'GizliMasaustu.cs')) -Language CSharp
exit [GizliMasaustu]::Calistir($Exe, $Argumanlar, $Klasor)
