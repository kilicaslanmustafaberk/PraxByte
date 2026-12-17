# sst\secim.txt içindeki dosyaları SingleStepTests/8086 sabit commit'inden indirir ve SHA-256 ile doğrular.
# Kullanım (prototip klasöründe): powershell -NoProfile -ExecutionPolicy Bypass -File sst\indir.ps1
# İndirilenler ext\sst altına gider (Git'e girmez). Bütün arşiv indirilmez.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$rev = 'b5cf1e37482db4f185964bca7804ef3c9d7a4c1f'
$base = "https://raw.githubusercontent.com/SingleStepTests/8086/$rev/v2"
$root = Split-Path -Parent $PSScriptRoot
$dst = Join-Path $root 'ext\sst'
New-Item -ItemType Directory -Force (Join-Path $dst 'core') | Out-Null
$man = Join-Path $dst 'manifest.csv'
Invoke-WebRequest -UseBasicParsing "$base/manifest.csv" -OutFile $man
Invoke-WebRequest -UseBasicParsing "$base/revocation_list.txt" -OutFile (Join-Path $dst 'revocation_list.txt')
$sha = @{}
foreach ($l in Get-Content $man) { $p = $l.Split(','); $sha[$p[0]] = $p[4] }
$n = 0
foreach ($l in Get-Content (Join-Path $PSScriptRoot 'secim.txt')) {
    if ($l.StartsWith('#') -or -not $l.Trim()) { continue }
    foreach ($f in ($l.Split(' ', [StringSplitOptions]::RemoveEmptyEntries) | Select-Object -Skip 1)) {
        $key = "minimal/core/$f.MOO.gz"
        $out = Join-Path $dst "core\$f.MOO.gz"
        if (-not (Test-Path $out) -or (Get-FileHash $out -Algorithm SHA256).Hash -ne $sha[$key].ToUpper()) {
            Invoke-WebRequest -UseBasicParsing "$base/$key" -OutFile $out
        }
        $h = (Get-FileHash $out -Algorithm SHA256).Hash
        if ($h -ne $sha[$key].ToUpper()) { throw "SHA-256 uyuşmadı: $key" }
        $n++
    }
}
Write-Output "indirildi ve doğrulandı: $n dosya, $dst"
