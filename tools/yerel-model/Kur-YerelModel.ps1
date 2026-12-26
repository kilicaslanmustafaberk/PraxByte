# 0.9.6: denetlenmiş motoru ve model dosyasını PraxByte'ın kullanıcı klasörüne kopyalar.
#   .\Kur-YerelModel.ps1 -Kaynak <motor\ ve modeller\ bulunan klasör> [-Hedef <klasör>]
# İnternete bağlanmaz ve yönetici yetkisi istemez. Motor dosyaları motor-b13714.txt özetleriyle, model ise
# uygulama ilk açtığında kendi SHA-256 özetiyle denetlenir. Kaldırmak için hedef klasörü silmek yeterlidir.
param(
    [Parameter(Mandatory)][string]$Kaynak,
    [string]$Hedef = (Join-Path $env:LOCALAPPDATA 'app.praxbyte.desktop\yapay-zeka')
)
$ErrorActionPreference = 'Stop'
$liste = Get-Content (Join-Path $PSScriptRoot 'motor-b13714.txt') | Where-Object { $_ -match '^[0-9a-f]{64}\s' }
$motor = Join-Path $Hedef 'motor'
$modeller = Join-Path $Hedef 'modeller'
New-Item -ItemType Directory -Force $motor, $modeller | Out-Null
foreach ($s in $liste) {
    $ozet, $ad = $s -split '\s+\*?', 2
    $k = Join-Path $Kaynak "motor\$ad"
    if ((Get-FileHash $k -Algorithm SHA256).Hash -ne $ozet) { throw "Özet uyuşmuyor: $ad" }
    Copy-Item $k $motor -Force
}
Get-ChildItem (Join-Path $Kaynak 'motor') -Filter 'LICENSE*' | Copy-Item -Destination $motor -Force
foreach ($m in Get-ChildItem (Join-Path $Kaynak 'modeller') -Filter '*.gguf') {
    $h = Join-Path $modeller $m.Name
    if ((Test-Path $h) -and (Get-Item $h).Length -eq $m.Length) { "Zaten var: $($m.Name)"; continue }
    Copy-Item $m.FullName $h
}
"Kuruldu: $Hedef"
Get-ChildItem $Hedef -Recurse -File | Measure-Object Length -Sum | ForEach-Object { "$($_.Count) dosya, $([math]::Round($_.Sum / 1GB, 2)) GB" }
