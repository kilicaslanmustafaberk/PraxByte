#requires -Version 5.1
# Yalnız yeni, geçici klasör. Node 26 yerleşik SQLite ile yapay kayıt engeli.
param([string]$Exe,[string]$ShotDir,[string]$WorkDir)
$temp = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
if ((Split-Path ([IO.Path]::GetFullPath($WorkDir)) -Parent) -ne $temp -or (Test-Path $WorkDir)) { throw 'Yeni bir geçici çalışma dizini gerekli.' }
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir
New-Item -ItemType File -Path (Join-Path $WorkDir 'draft-test.marker') | Out-Null
$cm = 'CodeMirror 6 kod editörü'
function Verify-Step([string]$name,[bool]$ok) {
    Rec $name $ok
    if (-not $ok) {throw "Doğrulanamadı: $name"}
}
function Send-TestKey([int]$key,[int[]]$mods=@()) {
    if (-not [PraxPerf.Native]::SendKey($script:h,[uint16[]]$mods,[uint16]$key)) { throw 'Test penceresi etkin değil.' }
}
function Append-Test([string]$value) {
    FocusName $cm
    Send-TestKey $VK.End @($VK.Ctrl)
    Start-Sleep -Milliseconds 80
    foreach ($c in $value.ToCharArray()) {
        if (-not [PraxPerf.Native]::SendUnicodeChar($script:h,$c)) {throw 'Yapay giriş başarısız.'}
    }
    Start-Sleep -Milliseconds 90
}
function Check-Database([string]$action) {
    $db = @(Get-ChildItem -LiteralPath $dataDir -Recurse -File -Filter profil.sqlite)
    if ($db.Count -ne 1) {throw 'Tek yapay profil gerekli.'}
    node --no-warnings (Join-Path $PSScriptRoot 'draft-fixture.mjs') $db[0].FullName $action
    if ($LASTEXITCODE) {throw "Veritabanı testi başarısız: $action"}
}
function Snap([string]$tag) {
    [void][Win]::Capture($script:h,(Join-Path $ShotDir "0010-$tag.png"))
}
function Open-Last {
    [void](Start-Px -NoProfile)
    Verify-Step "Otomatik giriş $turn" ((WaitHas 'Profil: Kabul') -and (Has 'Kaldığın yerden devam et') -and -not (Has $cm))
    Snap 'Devam'
    PressButton 'Devam et'
    Verify-Step "Editör $turn" (WaitHas $cm)
}

try {
    [void](Start-Px)
    Press 'Profil: Kabul' 'expand'
    FocusName 'Açılışta bu profille otomatik gir'
    Key $VK.Enter
    PressButton 'Kod editörünü aç'
    Verify-Step 'Editör hazır' (WaitHas $cm)
    OpenFile 'adim.asm'
    Verify-Step 'İlk kayıt' (WaitHas 'Kaydedildi')
    Append-Test ' ; Çığİş'
    Snap 'Degisiklik'
    Send-TestKey 0x53 @($VK.Ctrl)
    Start-Sleep -Milliseconds 280
    Check-Database 'turkish'
    Verify-Step 'Ctrl S ve adım engeli' ((Has 'Kaydedildi') -and (Has '*Hazırlanmış adım gösterimi*'))
    Snap 'Kaydedildi'
    Append-Test 'A'
    (Find 'ornek.py*' 'invoke').P.Invoke()
    Verify-Step 'Hızlı dosya değiştirme' (WaitHas 'ornek.py · *')
    FocusName $cm
    Send-TestKey 0x41 @($VK.Ctrl)
    Send-TestKey 0x08
    Start-Sleep -Milliseconds 100
    (Find 'adim.asm*' 'invoke').P.Invoke()
    Verify-Step 'Boş metin ve önceki dosya' (WaitHas '*ÇığİşA*')
    Check-Database 'blank'
    Append-Test 'B'
    Send-TestKey $VK.F4 @($VK.Alt)
    PressButton 'Uygulamadan çık'
    Verify-Step 'Hemen normal kapanış' (Wait-Exit).kapandi
    Cleanup
    $turn=1
    Open-Last
    Verify-Step 'Son metin' (WaitHas '*ÇığİşAB*')
    Check-Database 'block'
    Append-Test 'C'
    Verify-Step 'Yazma hatası' (WaitHas 'Yeniden dene')
    Snap 'Hata'
    Verify-Step 'Güvenli odak' ([Windows.Automation.AutomationElement]::FocusedElement.Current.Name -eq 'Vazgeç')
    PressButton 'Kaydetmeden profil değiştir'
    Verify-Step 'İkinci onay' ((WaitHas 'Kaydedilmemiş değişiklikler silinecek') -and (Has '*adim.asm*') -and ([Windows.Automation.AutomationElement]::FocusedElement.Current.Name -eq 'Vazgeç'))
    Snap 'Onay'
    FocusName 'Kaydetmeden profil değiştir'
    Key $VK.Enter
    Verify-Step 'Enter silmedi' (Has 'Kaydedilmemiş değişiklikler silinecek')
    Key $VK.Esc
    Verify-Step 'ESC korudu' (Has '*ÇığİşABC*')
    FocusName $cm
    Key 0x53 @($VK.Ctrl)
    Verify-Step 'Yeniden deneme sunuldu' (WaitHas 'Yeniden dene')
    Check-Database 'unblock'
    PressButton 'Yeniden dene'
    Verify-Step 'Yeniden deneme başarılı' (WaitHas 'Kaydedildi')
    Check-Database 'retry'
    # SQLite yazıcısını kısa süre meşgul tut, gerçek bekleme durumunu yakala.
    $db = (Get-ChildItem -LiteralPath $dataDir -Recurse -File -Filter profil.sqlite).FullName
    $fixture = Join-Path $PSScriptRoot 'draft-fixture.mjs'
    $lock = Start-Process -FilePath node.exe -ArgumentList "--no-warnings ""$fixture"" ""$db"" lock" -WindowStyle Hidden -PassThru
    $sw=[Diagnostics.Stopwatch]::StartNew()
    while (-not (Test-Path "$db.ready") -and $sw.ElapsedMilliseconds -lt 4000) {Start-Sleep -Milliseconds 20}
    Verify-Step 'Kısa kilit' (Test-Path "$db.ready")
    Append-Test 'D'
    Send-TestKey 0x53 @($VK.Ctrl)
    Verify-Step 'Kayıt bekleniyor' (WaitHas 'Kaydediliyor' 1100)
    Snap 'Kaydediliyor'
    Verify-Step 'Kilit sonrası kayıt' ((WaitHas 'Kaydedildi') -and $lock.WaitForExit(3000))
    Append-Test 'E'
    if ($script:p.HasExited -or $script:p.Path -ne $Exe -or -not (Test-Path "$db.ready")) {throw 'Yalıtılmış süreç doğrulanamadı.'}
    Stop-Process -InputObject $script:p -Force
    [void]$script:p.WaitForExit(5000)
    Cleanup
    $turn=2
    Open-Last
    Verify-Step 'Ani kapanış son başarılı kayıt' ((WaitHas '*ÇığİşABCD*') -and -not (Has '*ÇığİşABCDE*'))
    PressButton 'Orijinal örneğe dön'
    Snap 'Orijinal'
    PressButton 'Vazgeç'
    Verify-Step 'İptal korudu' (Has '*ÇığİşABCD*')
    PressButton 'Orijinal örneğe dön'
    PressButton 'Geri yükle'
    Start-Sleep -Seconds 1
    Check-Database 'reset'
    Verify-Step 'Özgün örnek' ((Has 'Kaydedildi') -and -not (Has '*ÇığİşABCD*'))
    Key $VK.F4 @($VK.Alt)
    PressButton 'Uygulamadan çık'
    Verify-Step 'Kapanış' (Wait-Exit).kapandi
}
catch { Rec 'HATA' "$($_.Exception.Message) @ $($_.InvocationInfo.ScriptLineNumber)" }
finally {
    Cleanup
    $results | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 (Join-Path $WorkDir 'kabul.json')
}
if ($results.Contains('HATA')) {exit 1}
