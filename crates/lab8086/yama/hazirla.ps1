# MartyPC sabit kaynağını ext\martypc içine seyrek olarak alır ve yama\*.patch dosyalarını sırayla uygular.
# Kullanım (crates\lab8086 klasöründe): powershell -NoProfile -ExecutionPolicy Bypass -File yama\hazirla.ps1
# ext\ Git'e girmez. Yeniden çalıştırınca kopyayı silip baştan kurar.
$ErrorActionPreference = 'Stop'
$rev = '05c0d088e84ad6bbfac9b3f0d051e7eadefd9f44'
$root = Split-Path -Parent $PSScriptRoot
$dst = Join-Path $root 'ext\martypc'
if (Test-Path $dst) { Remove-Item -Recurse -Force $dst }
New-Item -ItemType Directory -Force $dst | Out-Null
function G { & git -C $dst @args; if ($LASTEXITCODE -ne 0) { throw "git $args" } }
G init -q
G remote add origin https://github.com/dbalsom/martypc
G config core.sparseCheckout true
G config core.sparseCheckoutCone false
G config core.autocrlf false
$sp = Join-Path $dst '.git\info\sparse-checkout'
[IO.File]::WriteAllText($sp, "/Cargo.toml`n/LICENSE`n/crates/lib/marty_core/`n/crates/lib/marty_common/`n")
G fetch -q --depth 1 --filter=blob:none origin $rev
G checkout -q FETCH_HEAD
$head = (& git -C $dst rev-parse HEAD)
if ($head -ne $rev) { throw "Beklenmeyen commit: $head" }
foreach ($p in Get-ChildItem (Join-Path $PSScriptRoot '*.patch') | Sort-Object Name) {
    G apply --whitespace=nowarn $p.FullName
    Write-Output "uygulandı: $($p.Name)"
}
Write-Output "hazır: $dst @ $rev"
