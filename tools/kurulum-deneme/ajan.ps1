# Windows Sandbox içinde çalışır (0134). C:\girdi\komut içindeki betikleri sırayla yürütür, çıktıyı C:\cikti içine yazar.
# Ana bilgisayarda çalıştırılmaz: yalnız Sandbox'ın geçici hesabında başlar.
if ($env:USERNAME -ne 'WDAGUtilityAccount') { throw 'Bu betik yalnız Windows Sandbox içinde çalışır.' }
$ErrorActionPreference = 'Continue'
New-Item -ItemType Directory -Force C:\cikti\sonuc, C:\cikti\ekran | Out-Null
'hazir ' + (Get-Date -Format o) | Set-Content C:\cikti\sonuc\hazir.txt -Encoding UTF8
# Sandbox yeniden başlatılınca (0135) biten komutlar yinelenmez.
$biten = @{}
Get-ChildItem C:\cikti\sonuc -Filter *.txt | ForEach-Object { $biten[$_.BaseName + '.ps1'] = $true }
while ($true) {
    foreach ($k in Get-ChildItem C:\girdi\komut -Filter *.ps1 -ErrorAction SilentlyContinue | Sort-Object Name) {
        if ($biten[$k.Name]) { continue }
        $biten[$k.Name] = $true
        $t = Get-Date
        $c = & powershell.exe -NoProfile -ExecutionPolicy Bypass -Command ". C:\girdi\yardimci.ps1; . '$($k.FullName)'" 2>&1 | Out-String -Width 300
        ($c + "`n--- cikis $LASTEXITCODE, " + [int]((Get-Date) - $t).TotalSeconds + ' sn') | Set-Content "C:\cikti\sonuc\$($k.BaseName).yaz" -Encoding UTF8
        # Ana bilgisayar yarım dosya okumasın diye ad en son verilir.
        Move-Item -Force "C:\cikti\sonuc\$($k.BaseName).yaz" "C:\cikti\sonuc\$($k.BaseName).txt"
    }
    Start-Sleep -Milliseconds 400
}
