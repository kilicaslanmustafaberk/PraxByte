#requires -Version 5.1
param([string]$Exe,[ValidateSet('codemirror','monaco')][string]$Editor='codemirror',[switch]$SavePaths,[switch]$RaceOnly,[switch]$RetryKeys)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')
$WorkDir = Join-Path ([IO.Path]::GetTempPath()) ('prax-13a-' + [guid]::NewGuid())
if (Test-Path -LiteralPath $WorkDir) { throw 'Yeni klasör gerekli.' }
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir (Join-Path $WorkDir 'shots') -WorkDir $WorkDir
function Verify([string]$Name,[bool]$Ok) {
    Rec $Name $Ok
    if (-not $Ok) { throw $Name }
}
function Fixture([string]$action,[string]$arg='testdongu') {
    $output = node --no-warnings (Join-Path $PSScriptRoot 'projects-fixture.mjs') $script:database $action $arg
    if ($LASTEXITCODE) { throw $action }
    if ($action -eq 'state') { return ($output | ConvertFrom-Json) }
    return $output
}
function FastKey([int]$k,[int[]]$mods=@()) {
    if (-not [PraxPerf.Native]::SendKey($script:h,[uint16[]]$mods,[uint16]$k)) { throw 'Odak kaybı' }
}
function Open-Work {
    Press 'Eğitimler' 'invoke'
    Press 'Devam et: Otopark sayacı' 'invoke'
    Verify 'Editör' (WaitHas 'Otopark sayacı kodu*' 12000)
}
function Hold-Writer {
    $signal=Join-Path $WorkDir ([guid]::NewGuid().ToString()+'.txt')
    $helper=Join-Path $PSScriptRoot 'projects-fixture.mjs'
    $pr=Start-Process node.exe -ArgumentList "--no-warnings `"$helper`" `"$script:database`" hold" -WindowStyle Hidden -PassThru -RedirectStandardOutput $signal
    $sw=[Diagnostics.Stopwatch]::StartNew()
    while ((Get-Content $signal -ErrorAction SilentlyContinue) -ne 'ready') {
        if ($sw.ElapsedMilliseconds -gt 3000 -or $pr.HasExited) { throw 'Test yazıcısı hazır değil' }
        Start-Sleep -Milliseconds 15
    }
    return $pr
}
function Edit-Text([string]$value) {
    $edit=@(All | Where-Object { $_.Current.Name -like 'Otopark sayacı kodu*' -and $_.Current.IsKeyboardFocusable })[0]
    $edit.SetFocus()
    Start-Sleep -Milliseconds 80
    if (-not $edit.Current.HasKeyboardFocus) { throw 'Editör odağı yok' }
    FastKey $VK.End @($VK.Ctrl)
    Start-Sleep -Milliseconds 40
    foreach ($ch in (" ;"+$value).ToCharArray()) {
        if (-not [PraxPerf.Native]::SendUnicodeChar($script:h,$ch)) { throw 'Editör girişi kesildi' }
    }
}
function Test-RetryKeys {
    Fixture 'block'
    Edit-Text 'KAYIT'
    Verify 'Yazım engeli' (WaitHas 'Kaydedilemedi*')
    Key $VK.F4 @($VK.Alt)
    PressButton 'Uygulamadan çık'
    PressButton 'Kaydetmeden çık'
    Verify 'Güvenli odak' ([Windows.Automation.AutomationElement]::FocusedElement.Current.Name -eq 'Vazgeç')
    Key $VK.Enter
    Verify 'İkinci onay kapandı' (-not (Has 'Kaydedilmemiş değişiklikler silinecek'))
    Fixture 'unblock'
    FocusName 'Otopark sayacı kodu*'
    # SendKey sanal tuş kodu gönderir. Fiziksel S konumu için tarama kodu da gerekli.
    Add-Type -TypeDefinition @"
using System.Runtime.InteropServices;
public static class Scan13 {
    [DllImport("user32.dll")] public static extern void keybd_event(byte vk,byte scan,uint flags,System.UIntPtr extra);
}
"@
    if ([PraxPerf.Native]::GetForegroundWindow() -ne $script:h) { throw 'Odak kaybı' }
    [Scan13]::keybd_event(17,29,0,[UIntPtr]::Zero)
    [Scan13]::keybd_event(83,31,0,[UIntPtr]::Zero)
    [Scan13]::keybd_event(83,31,2,[UIntPtr]::Zero)
    [Scan13]::keybd_event(17,29,2,[UIntPtr]::Zero)
    Start-Sleep -Milliseconds 600
    Verify 'Ctrl+S yazımı' ((Fixture 'state' 'KAYIT').work[0].has -eq 1)
    $menu=Find 'Profil: Kabul' 'expand'
    Edit-Text 'PROFIL'
    $sw=[Diagnostics.Stopwatch]::StartNew()
    $menu.P.Expand()
    (Find 'Profil değiştir' 'invoke').P.Invoke()
    Rec 'İkinci profile geçiş isteği ms' $sw.ElapsedMilliseconds
    Press 'Yeni profil' 'invoke'
    (Find 'Takma ad' 'value').P.SetValue('Ikinci')
    PressButton 'Profil oluştur'
    Press 'Eğitimler' 'invoke'
    Verify 'İkinci profil temiz' ((WaitHas 'Başla: Otopark sayacı') -and -not (Has 'Devam et: Otopark sayacı'))
    Verify 'İlk profil son metin' ((Fixture 'state' 'PROFIL').work[0].has -eq 1)
}
function Test-Saves {
    if (-not $RaceOnly) {
    Key $VK.F11
    Verify 'F11 pencere' (WinState).baslik_cubugu
    Key $VK.F11
    Verify 'F11 tam ekran' (-not (WinState).baslik_cubugu)
    FocusName 'Sözdizimi denetle'
    Key $VK.Esc
    Verify 'ESC liste' (WaitHas 'Devam et: Otopark sayacı')
    Press 'Devam et: Otopark sayacı' 'invoke'
    [void](WaitHas 'Otopark sayacı kodu*')
    $menu=Find 'Profil: Kabul' 'expand'
    Edit-Text 'HIZLI'
    $sw=[Diagnostics.Stopwatch]::StartNew()
    $menu.P.Expand()
    (Find 'Profil değiştir' 'invoke').P.Invoke()
    Rec 'Geçiş isteği ms' $sw.ElapsedMilliseconds
    Verify 'Profil çıkışı ve son metin' ((WaitHas 'Kabul profilini aç*') -and (Fixture 'state' 'HIZLI').work[0].has -eq 1)
    Press 'Kabul profilini aç*' 'invoke'
    Open-Work
    Fixture 'block'
    Edit-Text 'HATADA'
    Verify 'Kayıt engeli' (WaitHas 'Kaydedilemedi*')
    Press 'Profil: Kabul' 'expand'
    Press 'Profil değiştir' 'invoke'
    Verify 'K31 profil' ((WaitHas 'Yeniden dene') -and (Has 'Kaydetmeden profil değiştir') -and (Has 'Farklı kaydet') -and (Has 'Kodu panoya kopyala'))
    PressButton 'Kaydetmeden profil değiştir'
    Verify 'İkinci onay' ((Has 'Kaydedilmemiş değişiklikler silinecek') -and (Has '*Otopark sayacı.asm*') -and [Windows.Automation.AutomationElement]::FocusedElement.Current.Name -eq 'Vazgeç')
    Key $VK.Esc
    Key $VK.F4 @($VK.Alt)
    PressButton 'Uygulamadan çık'
    Verify 'K31 çıkış' ((WaitHas 'Yeniden dene') -and (Has 'Kaydetmeden çık') -and (Fixture 'state' 'HATADA').work[0].has -eq 0)
    PressButton 'Kaydetmeden çık'
    Verify 'Çıkışta ikinci onay' (WaitHas 'Kaydedilmemiş değişiklikler silinecek')
    Key $VK.Enter
    Verify 'Enter silmedi' ((WaitHas 'Projeyi değerlendir') -and -not $script:p.HasExited)
    if (Has 'Kaydedilmemiş değişiklikler silinecek') { Key $VK.Esc }
    Press 'Ana sayfa' 'invoke'
    Verify 'Yeniden deneme penceresi' (WaitHas 'Yeniden dene')
    Fixture 'unblock'
    PressButton 'Yeniden dene'
    Verify 'Ana ekrana dönüş' (WaitHas 'Kod editörünü aç')
    Verify 'Metin kurtarıldı' ((Fixture 'state' 'HATADA').work[0].has -eq 1)
    Open-Work
    }
    Press 'Sürümler*' 'select'
    Press 'Geri yükle…' 'invoke'
    $button=Find 'Geri yükle' 'invoke'
    $held=Hold-Writer
    $button.P.Invoke()
    Start-Sleep -Milliseconds 120
    Edit-Text 'YENI'
    Verify 'Geri yüklemede yazıldı' (-not $held.HasExited)
    Start-Sleep -Seconds 3
    $saved=Fixture 'state' 'YENI'
    Verify 'Yeni kod kalıcı ve kurtarma var' ($saved.work[0].has -eq 1 -and @($saved.versions | Where-Object kind -eq 'kurtarma').Count -eq 1)
    Edit-Text 'KAPANIS'
    $held=Hold-Writer
    Verify 'Otomatik kayıt başladı' (WaitHas 'Kaydediliyor*' 1400)
    FastKey $VK.F4 @($VK.Alt)
    (Find 'Uygulamadan çık' 'invoke').P.Invoke()
    Verify 'Yazım sürerken çıkış' (-not $held.HasExited)
    Verify 'Kapanış kaydı' ((Wait-Exit).kapandi -and (Fixture 'state' 'KAPANIS').work[0].has -eq 1)
}
function Test-Cancel {
    $before=Fixture 'snapshot'
    $run=Find 'Projeyi değerlendir' 'invoke'
    $group=[Windows.Automation.TreeWalker]::RawViewWalker.GetParent($run.E)
    $name=New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::NameProperty,'Durdur')
    $run.E.SetFocus()
    Start-Sleep -Milliseconds 200
    $timer=[Diagnostics.Stopwatch]::StartNew()
    FastKey $VK.Enter
    do { $stop=$group.FindFirst([Windows.Automation.TreeScope]::Descendants,$name) } while (-not $stop -and $timer.ElapsedMilliseconds -lt 3000)
    if (-not $stop) { throw 'Çalışma penceresi yakalanamadı, iptal sınanmadı.' }
    $seen=$timer.ElapsedMilliseconds
    $stop.SetFocus()
    while (-not $stop.Current.HasKeyboardFocus -and $timer.ElapsedMilliseconds -lt 350) { Start-Sleep -Milliseconds 10 }
    if (-not $stop.Current.HasKeyboardFocus) { throw 'Durdur odaklanmadı' }
    FastKey $VK.Enter
    Rec 'Durdur görüldü ve Enter gönderildi ms' @($seen,$timer.ElapsedMilliseconds)
    Start-Sleep -Milliseconds 250
    Verify 'İşçi durdu' (-not (Has 'Durdur'))
    if ((Fixture 'snapshot') -ne $before) { throw 'Sonuç yazıldı, bitiş sırasını denetle' }
    Verify 'Kod, özet, durum ve sürümler korundu' ((Fixture 'snapshot') -eq $before)
    Press 'Sürümler*' 'select'
    Press 'Geri yükle…' 'invoke'
    PressButton 'Geri yükle'
    PressButton 'Projeyi değerlendir'
    Verify 'Yeni işçi' (WaitHas '*20/20*')
    Start-Sleep -Seconds 4
    $row=Fixture 'state'
    Verify 'Geç yanıt yok' ($row.work[0].status -eq 'tamam' -and $row.work[0].evaluated -eq 1 -and @($row.versions | Where-Object kind -eq 'basarili').Count -eq 1 -and (Has '*20/20*'))
}
try {
    New-Item -ItemType File -Path (Join-Path $WorkDir 'projects-test.marker') | Out-Null
    [void](Start-Px -NoProfile)
    Verify 'Ön plan' ([PraxPerf.Native]::ForceForeground($script:h))
    FocusName 'Takma ad'
    TypeText 'Kabul'
    PressButton 'Profil oluştur'
    Verify 'Profil' (WaitHas 'Profil: Kabul')
    $script:database = (Get-ChildItem -LiteralPath $dataDir -Recurse -File -Filter profil.sqlite).FullName
    Fixture 'reliability'
    if ($Editor -eq 'monaco') {
        Press 'Ayarlar' 'invoke'
        Press 'Monaco Editor*' 'select'
        Press 'Ayarları kapat' 'invoke'
    }
    Open-Work
    if ($SavePaths) { Test-Saves } else {
        if ($RetryKeys) { Test-RetryKeys } else { Test-Cancel }
        Key $VK.F4 @($VK.Alt)
        PressButton 'Uygulamadan çık'
        Verify 'Alt+F4' (Wait-Exit).kapandi
    }
    if ($RetryKeys) { return }
    $snap=Fixture 'snapshot'
    Cleanup
    [void](Start-Px)
    Open-Work
    Verify 'Yeniden açılış' ((Fixture 'snapshot') -eq $snap -and ($SavePaths -or (Has '*20/20*')))
    Key $VK.F4 @($VK.Alt)
    PressButton 'Uygulamadan çık'
    Verify 'Tekrar kapanış' (Wait-Exit).kapandi
} catch {
    Rec 'Hata' $_.Exception.Message
    throw
} finally {
    $results | ConvertTo-Json | Set-Content (Join-Path $WorkDir 'kabul.json') -Encoding utf8
    Log $WorkDir
    Cleanup
}
