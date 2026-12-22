#requires -Version 5.1
# K44. Her editör için yeni geçici profilde aynı iki proje ve 120 sn dönüş ölçümü.
param([string]$Exe, [ValidateSet('monaco','codemirror')][string]$Editor='codemirror',
      [ValidateRange(0,600)][int]$SettleSec=120, [switch]$ExtraOnly, [switch]$CancelOnly)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')
$WorkDir = Join-Path ([IO.Path]::GetTempPath()) ('prax-k44-' + [guid]::NewGuid())
if (Test-Path -LiteralPath $WorkDir) { throw 'Yeni klasör gerekli.' }
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir (Join-Path $WorkDir 'shots') -WorkDir $WorkDir

function Assert-Step([string]$Name, [bool]$Ok) {
    Rec $Name $Ok
    if (-not $Ok) { throw $Name }
}
function Measure-ProjectMemory([string]$Phase) {
    $bytes=0.0
    $privateWs=0.0
    foreach ($proc in [PraxPerf.Native]::Tree($script:p.Id)) {
        if (-not $proc.Ok) { throw 'Süreç ölçülemedi.' }
        $pages = [PraxPerf.Native]::Proportional($proc.Pid)
        if ($null -eq $pages) { throw 'Orantılı bellek okunamadı.' }
        $bytes += $pages[2]
        $privateWs += $proc.PrivateWorkingSet
    }
    Rec $Phase @([math]::Round($bytes/1MB,1),[math]::Round($privateWs/1MB,1))
}
function Invoke-Fixture([string]$Action) {
    $dbs = @(Get-ChildItem -LiteralPath $dataDir -Recurse -File -Filter profil.sqlite)
    if ($dbs.Count -ne 1) { throw 'Tek test profili gerekli.' }
    $out = node --no-warnings (Join-Path $PSScriptRoot 'projects-fixture.mjs') $dbs[0].FullName $Action
    if ($LASTEXITCODE) { throw "Test verisi: $Action" }
    if ($Action -eq 'state') { return ($out | ConvertFrom-Json) }
}
function Test-ExtraPaths {
    Invoke-Fixture 'loop'
    Press 'Eğitimler' 'invoke'
    Press 'Devam et: Otopark sayacı' 'invoke'
    Assert-Step 'Otopark açıldı' (WaitHas 'Otopark sayacı kodu*' 12000)
    $run = Find 'Projeyi değerlendir' 'invoke'
    $root=[Windows.Automation.TreeWalker]::RawViewWalker.GetParent($run.E)
    $condition=New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::NameProperty,'Durdur')
    $run.P.Invoke()
    $sw=[Diagnostics.Stopwatch]::StartNew()
    do {
        $stop=$root.FindFirst([Windows.Automation.TreeScope]::Descendants,$condition)
    } while (-not $stop -and $sw.ElapsedMilliseconds -lt 3000)
    $elapsed = $sw.ElapsedMilliseconds
    if ($stop) {
        try { $stop.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke() }
        catch { Rec 'Durdur hatası' $_.Exception.Message; $stop=$null }
    }
    Rec 'Durdur araması ms' $elapsed
    Start-Sleep -Milliseconds 1000
    $cancelled = ($null -ne $stop -and -not (Has 'Durdur') -and -not (Has 'Süre aşıldı*') -and (Invoke-Fixture 'state').work[0].evaluated -eq 0)
    Rec 'İptal' $cancelled
    if ($CancelOnly) {
        Rec 'Değerlendirme kaydı' (Invoke-Fixture 'state').work[0].evaluated
        Rec 'Durum' @(All | Where-Object { $_.Current.Name -like '*sınama geçti*' -or $_.Current.Name -like '*Süre aşıldı*' -or $_.Current.Name -like '*Değerlendirilmedi*' } | ForEach-Object { $_.Current.Name })
        return
    }
    if (-not $cancelled) { Start-Sleep -Seconds 5 }
    Press 'Editör' 'expand'
    Press 'Sürüm olarak kaydet…' 'invoke'
    (Find 'Sürüm adı' 'value').P.SetValue('Kabul')
    PressButton 'Kaydet'
    Assert-Step 'Elle kayıt' (@((Invoke-Fixture 'state').versions | Where-Object kind -eq 'elle').Count -eq 1)
    Invoke-Fixture 'block'
    Press 'Editör' 'expand'
    Press 'Başlangıç koduna dön…' 'invoke'
    PressButton 'Başlangıca dön'
    Assert-Step 'Hata ve işlem geri alma' ((WaitHas 'İşlem tamamlanamadı*' 4000) -and (Invoke-Fixture 'state').work[0].revision -eq 1 -and (Invoke-Fixture 'state').versions.Count -eq 1)
    Invoke-Fixture 'unblock'
    Press 'Editör' 'expand'
    Press 'Başlangıç koduna dön…' 'invoke'
    PressButton 'Başlangıca dön'
    Assert-Step 'Yeniden kayıt' ((Invoke-Fixture 'state').work[0].revision -eq 2)
    Press '1. yardımı aç*' 'invoke'
    Press 'LOOP' 'invoke'
    Assert-Step 'Derse geçiş' (WaitHas 'Projeye dön')
    Press 'Eğitimler' 'invoke'
    Assert-Step 'Ders listesi' (WaitHas 'Devam et: Otopark sayacı')
    Press 'Projeye dön' 'invoke'
    Assert-Step 'Dönüş' (WaitHas 'Otopark sayacı kodu*')
    Press 'Ana sayfa' 'invoke'
    Press 'Profil: Kabul' 'expand'
    Press 'Profil değiştir' 'invoke'
    Press 'Yeni profil' 'invoke'
    (Find 'Takma ad' 'value').P.SetValue('Ikinci')
    PressButton 'Profil oluştur'
    Press 'Eğitimler' 'invoke'
    Assert-Step 'İkinci profil ayrı' ((WaitHas 'Başla: Otopark sayacı') -and -not (Has 'Devam et: Otopark sayacı'))
}
function Test-ProjectPaths {
    Invoke-Fixture 'prepare'
    Start-Sleep -Seconds 3
    Measure-ProjectMemory 'Ana ekran'
    foreach ($title in @('Depo sayım denetimi','Sensör tamponu')) {
        Press 'Eğitimler' 'invoke'
        Press "Devam et: $title" 'invoke'
        Assert-Step "$title açıldı" (WaitHas "$title kodu*" 12000)
        Measure-ProjectMemory "$title giriş"
        PressButton 'Projeyi değerlendir'
        Assert-Step "$title yanlış" (WaitHas 'Geçmedi*' 5000)
        Press 'Sürümler*' 'select'
        Press 'Geri yükle…' 'invoke'
        PressButton 'Geri yükle'
        Assert-Step "$title eski sonuç temiz" (-not (Has 'Geçmedi*'))
        PressButton 'Projeyi değerlendir'
        Assert-Step "$title doğru" (WaitHas 'Proje tamamlandı' 6000)
        Measure-ProjectMemory "$title sonuç"
        Press 'Ana sayfa' 'invoke'
        Assert-Step "$title dönüş" (WaitHas 'Kod editörünü aç' 6000)
        Start-Sleep -Seconds 3
        Measure-ProjectMemory "$title dönüş 3 sn"
    }
    $s=Invoke-Fixture 'state'
    Assert-Step 'İki başarı' (@($s.versions | Where-Object kind -eq 'basarili').Count -eq 2)
    Assert-Step 'İki kurtarma' (@($s.versions | Where-Object kind -eq 'kurtarma').Count -eq 2)
    Start-Sleep -Seconds $SettleSec
    Measure-ProjectMemory "Dönüş $SettleSec sn"
}

try {
    New-Item -ItemType File -Path (Join-Path $WorkDir 'projects-test.marker') | Out-Null
    [void](Start-Px -NoProfile)
    (Find 'Takma ad' 'value').P.SetValue('Kabul')
    PressButton 'Profil oluştur'
    Assert-Step 'Profil' (WaitHas 'Profil: Kabul')
    if ($Editor -eq 'monaco') {
        Press 'Ayarlar' 'invoke'
        Press 'Monaco Editor*' 'select'
        Press 'Ayarları kapat' 'invoke'
    }
    if ($ExtraOnly -or $CancelOnly) { Test-ExtraPaths } else { Test-ProjectPaths }
    [void]$script:p.CloseMainWindow()
    PressButton 'Uygulamadan çık'
    Assert-Step 'Kapanış' (Wait-Exit).kapandi
    if (($ExtraOnly -or $CancelOnly) -and -not $results['İptal']) { throw 'İptal doğrulanamadı' }
} catch {
    Rec 'Hata' $_.Exception.Message
    if ($script:h -and -not $script:p.HasExited) { try { [void][Win]::Capture($script:h,(Join-Path $ShotDir 'hata.png')) } catch {} }
    throw
} finally {
    $results | ConvertTo-Json | Set-Content (Join-Path $WorkDir 'k44.json') -Encoding UTF8
    Log $WorkDir
    Cleanup
}
