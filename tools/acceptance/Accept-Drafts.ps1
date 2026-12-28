#requires -Version 5.1
# Yalnız yeni, geçici klasör. Node 26 yerleşik SQLite ile yapay kayıt engeli.
param([string]$Exe,[string]$ShotDir,[string]$WorkDir)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')
$temp = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
if ((Split-Path ([IO.Path]::GetFullPath($WorkDir)) -Parent) -ne $temp -or (Test-Path $WorkDir)) { throw 'Yeni bir geçici çalışma dizini gerekli.' }
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir
New-Item -ItemType File -Path (Join-Path $WorkDir 'draft-test.marker') | Out-Null
$cm = 'CodeMirror 6 kod editörü'
function Verify-Step([string]$name,[bool]$ok) {
    Rec $name $ok
    if (-not $ok) {throw "Doğrulanamadı: $name"}
}
function Wait-Win([scriptblock]$test,[string]$name) {
    $sw = [Diagnostics.Stopwatch]::StartNew()
    do { if (& $test) { [void](Rec $name $sw.ElapsedMilliseconds); return $true }; Start-Sleep -Milliseconds 50 } while ($sw.ElapsedMilliseconds -lt 3000)
    [void](Rec $name 'zaman_asimi'); return $false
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
    [void][Win]::Capture($script:h,(Join-Path $ShotDir "0011-$tag.png"))
}
function Save-TestCopy {
    # Yalnız başlattığımız uygulamanın Windows iletişim kutusu. Pano kullanılmaz.
    PressButton 'Farklı kaydet'
    Rec 'kurtarma_istegi' $true
    if (-not ('TestPopup' -as [type])) { Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class TestPopup {
    [DllImport("user32.dll")] public static extern IntPtr GetLastActivePopup(IntPtr hwnd);
    [DllImport("user32.dll")] public static extern IntPtr GetWindow(IntPtr hwnd, int cmd);
    [DllImport("user32.dll")] public static extern bool IsWindow(IntPtr hwnd);
}
'@
    }
    $dlg = $null
    $watch = [Diagnostics.Stopwatch]::StartNew()
    while (-not $dlg -and $watch.ElapsedMilliseconds -lt 6000) {
        $popup = [TestPopup]::GetLastActivePopup($script:h)
        if($popup -eq $script:h) { $popup = [TestPopup]::GetWindow($script:h,6) }
        if ($popup -ne [IntPtr]::Zero -and $popup -ne $script:h) {
            $win = [Windows.Automation.AutomationElement]::FromHandle($popup)
            if ($win.Current.ProcessId -eq $script:p.Id -and $win.Current.ClassName -eq '#32770' -and $win.Current.Name -like 'Kurtarma kopyası*') { $dlg = $win }
        }
        Start-Sleep -Milliseconds 200
    }
    if (-not $dlg) {
        Rec 'secici_acildi' $false
        Rec 'secici_hata' ((Has '*Kopya oluşturulamadı*') -or (Has '*kaydetme penceresi açılamadı*'))
        Rec 'secici_sahibi' ($null -ne $win -and $win.Current.ProcessId -eq $script:p.Id)
        throw 'Dosya seçici bulunamadı.'
    }
    $dest = Join-Path $WorkDir 'kurtarma.txt'
    $sent = $false
    foreach ($id in 'FileNameControlHost','1148','1152') {
        $box = $dlg.FindFirst([Windows.Automation.TreeScope]::Descendants,(New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::AutomationIdProperty,$id)))
        if (-not $box) {continue}
        $pat = $null
        $box.SetFocus()
        if ($box.TryGetCurrentPattern([Windows.Automation.ValuePattern]::Pattern,[ref]$pat)) {
            $pat.SetValue($dest)
        } else {
            if (-not [PraxPerf.Native]::SendKey($popup,[uint16[]]@($VK.Ctrl),0x41)) {throw 'Dosya adı seçilemedi.'}
            foreach ($c in $dest.ToCharArray()) {
                if (-not [PraxPerf.Native]::SendUnicodeChar($popup,$c)) {throw 'Dosya adı girilemedi.'}
                Start-Sleep -Milliseconds 15
            }
        }
        $sent = $true
        break
    }
    if (-not $sent) {throw 'Dosya adı kutusu bulunamadı.'}
    Start-Sleep -Milliseconds 200
    if (-not [PraxPerf.Native]::SendKey($popup,[uint16[]]@(),[uint16]$VK.Enter)) {throw 'Seçici etkin değil.'}
    # Windows'un ad önerisi listesi açıksa ilk Enter yalnız listeyi kapatır; pencere kapanmadıysa durum yazılır ve Kaydet düğmesi kullanılır.
    $watch.Restart()
    while ([TestPopup]::IsWindow($popup) -and $watch.ElapsedMilliseconds -lt 1500) { Start-Sleep -Milliseconds 100 }
    if ([TestPopup]::IsWindow($popup)) {
        Rec 'secici_enter_sonrasi_acik' ([Windows.Automation.AutomationElement]::FocusedElement.Current.ClassName)
        [void][Win]::Capture($popup,(Join-Path $ShotDir 'secici-acik.png'))
        # Seçicinin üstünde Windows'un kendi uyarısı varsa metni yazılır; neden tahmin edilmez.
        $ust = [TestPopup]::GetLastActivePopup($popup)
        if ($ust -ne [IntPtr]::Zero -and $ust -ne $popup) { Rec 'secici_uyarisi' (@([Windows.Automation.AutomationElement]::FromHandle($ust).FindAll([Windows.Automation.TreeScope]::Descendants,[Windows.Automation.Condition]::TrueCondition) | ForEach-Object { $_.Current.Name } | Where-Object { $_ } | Select-Object -Unique) -join ' | ') }
        $kaydet = $dlg.FindFirst([Windows.Automation.TreeScope]::Descendants,(New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::AutomationIdProperty,'1')))
        if (-not $kaydet) { throw 'Kaydet düğmesi bulunamadı.' }
        $kaydet.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke()
    }
    # 0.9.9: her aşama ayrı ölçülür. Bir ölçüm ötekini etkilemez; hepsi yazıldıktan sonra karar verilir.
    $asama = [ordered]@{ istek_olustu = $true; secici_acildi = $true; secim_yapildi = $sent }
    $watch.Restart()
    while ([TestPopup]::IsWindow($popup) -and $watch.ElapsedMilliseconds -lt 5000) { Start-Sleep -Milliseconds 50 }
    $asama.secici_kapandi = -not [TestPopup]::IsWindow($popup)
    $asama.secici_kapanma_ms = $watch.ElapsedMilliseconds
    # Dosya, bildirimden bağımsız beklenir: hangisinin önce geldiği de kaydedilir.
    $asama.dosya_ms = $null; $asama.bildirim_ms = $null
    $watch.Restart()
    do {
        if ($null -eq $asama.dosya_ms -and [IO.File]::Exists($dest)) { $asama.dosya_ms = $watch.ElapsedMilliseconds }
        if ($null -eq $asama.bildirim_ms -and (Has '*Kurtarma kopyası oluşturuldu*')) { $asama.bildirim_ms = $watch.ElapsedMilliseconds }
        if ($null -ne $asama.dosya_ms -and $null -ne $asama.bildirim_ms) { break }
        Start-Sleep -Milliseconds 100
    } while ($watch.ElapsedMilliseconds -lt 8000)
    $asama.dosya_olustu = [IO.File]::Exists($dest)
    $metin = if ($asama.dosya_olustu) { [IO.File]::ReadAllText($dest, (New-Object Text.UTF8Encoding($false, $true))) } else { '' }
    $asama.dosya_bayt = if ($asama.dosya_olustu) { (Get-Item -LiteralPath $dest).Length } else { 0 }
    $asama.icerik_dolu = $metin.Length -gt 0
    $asama.turkce_korundu = $metin.Contains('ÇığİşABC')
    # Editördeki metin tek tür satır sonu kullanır; karışıksa yazımda bozulmuştur.
    $crlf = [regex]::Matches($metin, "`r`n").Count
    $lf = [regex]::Matches($metin, "(?<!`r)`n").Count
    $asama.satir_sonu = "CRLF=$crlf LF=$lf"
    $asama.satir_sonu_tek_tur = ($crlf -eq 0) -or ($lf -eq 0)
    $asama.bildirim = [bool](Has '*Kurtarma kopyası oluşturuldu*')
    $asama.bildirim_iptal = [bool](Has '*Dosya seçimi iptal edildi*')
    $asama.bildirim_hata = [bool]((Has '*Kopya oluşturulamadı*') -or (Has '*üzerine yazılmadı*') -or (Has '*yazma iznin yok*') -or (Has '*Diskte yer kalmadığı*') -or (Has '*Bu konuma kaydedilemez*') -or (Has '*kaydetme penceresi açılamadı*'))
    $asama.asil_hata_suruyor = [bool](Has 'Kaydedilemedi')
    $asama.tani = @(Get-ChildItem -LiteralPath $WorkDir -Recurse -File -Filter 'kapanis-tanisi.txt' | ForEach-Object { Get-Content -LiteralPath $_.FullName -Encoding UTF8 } | Where-Object { $_ -like '*kurtarma*' })
    Rec 'kurtarma_asamalari' $asama
    Verify-Step 'Seçici kapandı' $asama.secici_kapandi
    Verify-Step 'Kopya dosyası oluştu' $asama.dosya_olustu
    Verify-Step 'Kopyada Türkçe metin tam' $asama.turkce_korundu
    Verify-Step 'Kopyada satır sonları tutarlı' $asama.satir_sonu_tek_tur
    Verify-Step 'Kopya bildirimi göründü' $asama.bildirim
    Verify-Step 'Asıl kayıt hatası sürüyor' $asama.asil_hata_suruyor
    Check-Database 'unchanged'
}
function Cancel-TestCopy {
    # Seçici açılıp Esc ile iptal edilir: dosya oluşmamalı, asıl hata ve veritabanı aynı kalmalı.
    PressButton 'Farklı kaydet'
    if (-not (Wait-Win { @([Windows.Automation.AutomationElement]::RootElement.FindAll([Windows.Automation.TreeScope]::Descendants,(New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::ClassNameProperty,'#32770'))) | Where-Object { $_.Current.ProcessId -eq $script:p.Id -and $_.Current.Name -like 'Kurtarma kopyası*' }).Count -gt 0 } 'iptal_secici_ms')) { throw 'İptal denemesinde seçici açılmadı.' }
    $sec = @([Windows.Automation.AutomationElement]::RootElement.FindAll([Windows.Automation.TreeScope]::Descendants,(New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::ClassNameProperty,'#32770'))) | Where-Object { $_.Current.ProcessId -eq $script:p.Id -and $_.Current.Name -like 'Kurtarma kopyası*' })[0]
    if (-not [PraxPerf.Native]::SendKey([IntPtr]$sec.Current.NativeWindowHandle,[uint16[]]@(),[uint16]$VK.Esc)) { throw 'İptal tuşu gönderilemedi.' }
    Verify-Step 'İptal bildirimi' (WaitHas '*Dosya seçimi iptal edildi*')
    Verify-Step 'İptalde dosya oluşmadı' (-not [IO.File]::Exists((Join-Path $WorkDir 'kurtarma.txt')))
    Verify-Step 'İptalden sonra asıl hata sürüyor' (Has 'Kaydedilemedi')
    Check-Database 'unchanged'
}
function Open-Last {
    [void](Start-Px -NoProfile)
    $parts = [ordered]@{ profil = [bool](WaitHas 'Profil: Kabul'); devam_karti = [bool](Has 'adim.asm*'); editor_kapali = -not (Has $cm) }
    if (-not $parts.devam_karti) { $parts.devam_karti_3sn = [bool](WaitHas 'adim.asm*' 3000) }
    [void](Rec "Otomatik giriş $turn ayrıntı" $parts)
    Verify-Step "Otomatik giriş $turn" ($parts.profil -and $parts.devam_karti -and $parts.editor_kapali)
    Snap 'Devam'
    Resume-File 'adim.asm'
    Verify-Step "Editör $turn" (WaitHas $cm)
}

try {
    [void](Start-Px)
    Verify-Step 'Tam ekran' ((WinState).ekrani_kaplar -and -not (WinState).baslik_cubugu)
    # Sabit bekleme yerine en çok 3 sn yoklama; gecikme ayrıca kaydedilir (0011).
    Key $VK.F11
    Verify-Step 'F11 pencere' (Wait-Win { (WinState).baslik_cubugu } 'F11_pencere_ms')
    Key $VK.F11
    Verify-Step 'F11 tam ekran' (Wait-Win { $s = WinState; $s.ekrani_kaplar -and -not $s.baslik_cubugu } 'F11_tam_ekran_ms')
    $panel = "PraxByte'tan çıkmak istiyor musun?"
    Key $VK.Esc
    Verify-Step 'ESC panel' (WaitHas $panel)
    Key $VK.Esc
    Verify-Step 'ESC kapat' (-not (Has $panel))
    Key $VK.F4 @($VK.Alt)
    Verify-Step 'Alt F4 panel' ((WaitHas $panel) -and -not $script:p.HasExited)
    Key $VK.Enter
    Verify-Step 'Enter devam' (-not (Has $panel) -and -not $script:p.HasExited)
    Press 'Profil: Kabul' 'expand'
    FocusName 'Açılışta bu profille otomatik gir'
    Key $VK.Enter
    PressButton 'Kod editörü'
    Verify-Step 'Editör hazır' (WaitHas $cm)
    OpenFile 'adim.asm'
    Verify-Step 'İlk kayıt' (WaitHas 'Kaydedildi')
    Append-Test ' ; Çığİş'
    Verify-Step 'Bekleyen metin işareti' (Has '*Kaydedilmemiş değişiklik*')
    Snap 'Degisiklik'
    Send-TestKey 0x53 @($VK.Ctrl)
    Start-Sleep -Milliseconds 280
    Check-Database 'turkish'
    Verify-Step 'Ctrl S ve adım engeli' ((Has 'Kaydedildi') -and (Has '*Hazırlanmış adım gösterimi*'))
    Verify-Step 'Kayıt sonrası farklı örnek işareti' ((Has '*Kaydedildi · orijinal örnekten farklı*') -and -not (Has '*Kaydedilmemiş değişiklik*'))
    Snap 'Kaydedildi'
    Append-Test 'A'
    # UIA tıklaması klavye kuyruğunu beklemez; harf editöre ulaşmadan geçiş yapılmasın (0011).
    # Kayıt gecikmesi sürdüğü için metin hâlâ bekleyen durumdadır.
    Verify-Step 'Bekleyen harf editörde' ((WaitHas '*ÇığİşA*' 1500) -and (Has '*Kaydedilmemiş değişiklik*'))
    (Find 'ornek.py*' 'invoke').P.Invoke()
    Verify-Step 'Hızlı dosya değiştirme' (WaitHas 'ornek.py · *')
    FocusName $cm
    Key 0x41 @($VK.Ctrl)
    Verify-Step 'Python metni seçildi' (WaitHas '*seçili*' 1800)
    Send-TestKey 0x08
    Verify-Step 'Silme editöre ulaştı' (WaitHas 'Değişiklik var' 600)
    Start-Sleep -Milliseconds 120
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
    Cancel-TestCopy
    Save-TestCopy
    PressButton 'Kaydetmeden profil değiştir'
    Verify-Step 'İkinci onay' ((WaitHas 'Kaydedilmemiş değişiklikler silinecek') -and (Has '*adim.asm*') -and ([Windows.Automation.AutomationElement]::FocusedElement.Current.Name -eq 'Vazgeç'))
    Verify-Step 'Onayda yalnız riskli dosya' ((Has '*adim.asm*') -and -not (Has '*ornek.py*'))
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
    Check-Database 'block'
    Append-Test ' ; geçici'
    Verify-Step 'Çıkış için kayıt hatası' (WaitHas 'Kaydetmeden çık')
    PressButton 'Kaydetmeden çık'
    Verify-Step 'Çıkışta da ikinci onay' ((WaitHas 'Kaydedilmemiş değişiklikler silinecek') -and (Has '*adim.asm*') -and ([Windows.Automation.AutomationElement]::FocusedElement.Current.Name -eq 'Vazgeç'))
    PressButton 'Kaydetmeden çık'
    Verify-Step 'Açık onaylı çıkış' (Wait-Exit).kapandi
    Cleanup
    Check-Database 'reset'
    Check-Database 'unblock'
    $turn=3
    Open-Last
    Verify-Step 'Vazgeçilen taslak dönmedi' (-not (Has '*geçici*'))
    # Yazım ile profil değişimi arasında zamanlayıcı süresini bekleme.
    Append-Test ' ; Birinci'
    (Find 'Profil: Kabul' 'expand').P.Expand()
    (Find 'Profil değiştir' 'invoke').P.Invoke()
    Verify-Step 'Hızlı profil geçişi' (WaitHas 'Kim çalışıyor?')
    Check-Database 'first'
    Press 'Kabul profilini aç*' 'invoke'
    Resume-File 'adim.asm'
    Verify-Step 'Kayıtlı dosya açık' (WaitHas '*Birinci*')
    Check-Database 'block'
    Append-Test ' ; silinsin'
    Verify-Step 'Geçiş için kayıt hatası' (WaitHas 'Kaydetmeden profil değiştir')
    PressButton 'Kaydetmeden profil değiştir'
    Verify-Step 'Geçişte de ikinci onay' (WaitHas 'Kaydedilmemiş değişiklikler silinecek')
    PressButton 'Kaydetmeden profil değiştir'
    Verify-Step 'Açık onaylı profil değişimi' (WaitHas 'Kim çalışıyor?')
    Check-Database 'unblock'
    Check-Database 'first'
    PressButton 'Yeni profil'
    [void](WaitHas 'Takma ad')
    TypeText 'Deniz'
    PressButton 'Profil oluştur'
    Close-Welcome
    PressButton 'Kod editörü'
    OpenFile 'adim.asm'
    Verify-Step 'İkinci profilde temiz başlangıç' (-not (Has '*Birinci*') -and -not (Has '*silinsin*'))
    Append-Test ' ; İkinci'
    Press 'Profil: Deniz' 'expand'
    Press 'Profil değiştir' 'invoke'
    Press 'Kabul profilini aç*' 'invoke'
    Resume-File 'adim.asm'
    Verify-Step 'Birinci korundu' ((WaitHas '*Birinci*') -and -not (Has '*İkinci*'))
    Press 'Profil: Kabul' 'expand'
    Press 'Profil değiştir' 'invoke'
    Press 'Deniz profilini aç*' 'invoke'
    Resume-File 'adim.asm'
    Verify-Step 'İkinci korundu' ((WaitHas '*İkinci*') -and -not (Has '*Birinci*'))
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
