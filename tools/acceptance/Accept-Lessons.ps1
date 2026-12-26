#requires -Version 5.1
# 0.6C.5 ilk Assembly 8086 dersi kabulü. Yalnız yeni, geçici klasör ve yapay profil.
param([string]$Exe,[string]$ShotDir,[string]$WorkDir)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')
$temp = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
if ((Split-Path ([IO.Path]::GetFullPath($WorkDir)) -Parent) -ne $temp -or (Test-Path $WorkDir)) { throw 'Yeni bir geçici çalışma dizini gerekli.' }
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir
function Step([string]$name,[bool]$ok) { [void](Rec $name $ok); if (-not $ok) { throw "Doğrulanamadı: $name" } }
function Wait-Cond([scriptblock]$test,[int]$ms=4000) {
    $sw=[Diagnostics.Stopwatch]::StartNew(); do { if (& $test) { return $true }; Start-Sleep -Milliseconds 100 } while ($sw.ElapsedMilliseconds -lt $ms); return $false
}
# Kod satırı sözdizimi renkleri için parçalara bölünür; ekrandaki metin sırayla birleştirilip aranır.
function Screen-Text { return ((@(All | Where-Object { $_.Current.ControlType -eq [Windows.Automation.ControlType]::Text } | ForEach-Object { $_.Current.Name }) -join ' ') -replace '\s+',' ') }
function Has-Code([string]$text) { return ((Screen-Text).Contains($text)) }
function Snap([string]$tag) { [void][Win]::Capture($script:h,(Join-Path $ShotDir "0017-$tag.png")) }
function Nth([string]$name,[int]$n,[string]$type='Button') {
    $sw=[Diagnostics.Stopwatch]::StartNew()
    while ($sw.ElapsedMilliseconds -lt 6000) {
        $m = @(All | Where-Object { $_.Current.Name -eq $name -and $_.Current.ControlType.ProgrammaticName -eq "ControlType.$type" })
        if ($m.Count -gt $n) { return $m[$n] }
        Start-Sleep -Milliseconds 200
    }
    throw "Bulunamadı: $name #$n"
}
function Click([string]$name,[int]$n=0) {
    $e = Nth $name $n; $o = $null
    if ($e.TryGetCurrentPattern([Windows.Automation.InvokePattern]::Pattern,[ref]$o)) { $o.Invoke() }
    else { $e.GetCurrentPattern([Windows.Automation.TogglePattern]::Pattern).Toggle() }  # aria-pressed düğmeleri
    Start-Sleep -Milliseconds 400
}
function Pick([string]$name,[int]$n) { (Nth $name $n 'RadioButton').GetCurrentPattern([Windows.Automation.SelectionItemPattern]::Pattern).Select(); Start-Sleep -Milliseconds 200 }
# 0.6C.9: Pencere ön planda değilse (ör. kilitli ekran, arka plan süreci) SendInput gönderilmez.
# Bu durumda metin, odak gerektirmeyen UI Otomasyonu ValuePattern ile yazılır; Chromium bunu
# giriş olayı olarak iletir (Probe-Input.ps1 ölçümü). Kullanılan yöntem sonuçlara kaydedilir.
$script:inputVia = @{ sendinput = 0; valuepattern = 0 }
function Send-Chars([string]$text) {
    if (-not [PraxPerf.Native]::ForceForeground($script:h)) { return $false }
    foreach ($c in $text.ToCharArray()) { if (-not [PraxPerf.Native]::SendUnicodeChar($script:h,$c)) { return $false } }
    return $true
}
function Set-Via-Uia([string]$name,[string]$value) {
    $f = Find $name 'value' 3000; $f.P.SetValue($value); $script:inputVia.valuepattern++
}
function Type-Into([string]$name,[string]$text) {
    FocusName $name
    if (Send-Chars $text) { $script:inputVia.sendinput++ }
    else { $cur = (Find $name 'value' 3000).P.Current.Value; Set-Via-Uia $name ($cur + $text) }
    Start-Sleep -Milliseconds 200
}
function Replace-Into([string]$name,[string]$text) {
    FocusName $name
    if ([PraxPerf.Native]::ForceForeground($script:h) -and [PraxPerf.Native]::SendKey($script:h,[uint16[]]@($VK.Ctrl),[uint16]0x41) -and (Send-Chars $text)) { $script:inputVia.sendinput++ }
    else { Set-Via-Uia $name $text }
    Start-Sleep -Milliseconds 200
}
function Close-App { Key $VK.F4 @($VK.Alt); PressButton 'Uygulamadan çık'; $x = Wait-Exit; Cleanup; return $x.kapandi }

try {
    # --- Açılış: Eğitimler > Assembly 8086 > Ders 1 ---------------------------------------
    [void](Start-Px)
    Open-Course 'Bütün dersler'
    PressButton 'Bütün modülleri aç'
    Step 'Eğitimler listesi' ((WaitHas '*MOV: hedef, kaynak ve kopyalama*' 4000) -and (Has '*Program, işlemci ve komut*') -and (Has '*Bütün modülleri kapat*'))
    Press '*MOV: hedef, kaynak ve kopyalama*' 'invoke'
    [void](WaitHas 'Başka bir örneği adım adım izle*' 6000)
    Press 'Başka bir örneği adım adım izle*'
    Step 'Ders açıldı' ((WaitHas 'Adım adım izle' 4000) -and (Has '*MOV: değeri kopyala*') -and (Has 'Kaynaklar'))
    Snap 'Ders'

    # --- Adım gösterimi ------------------------------------------------------------------------
    Step 'Varsayım belirtildi' (Has '*Başlangıç değerleri varsayımdır*')
    Step 'Kod çalıştırmaz notu' (Has '*kod çalıştırmaz*')
    Click 'Sonraki adım'
    Step 'Adım 1: AX 0→10, CX aynı' ((WaitHas 'Adım 1 / 2' 2000) -and (Has '*Hedef AX, kaynak 10*') -and (Has '10 (000Ah) · değişti'))
    Click 'Sonraki adım'
    Step 'Adım 2: CX 0→10, AX 10 kalır' ((WaitHas 'Adım 2 / 2' 2000) -and (Has '*AX hâlâ 10*') -and (@(All | Where-Object { $_.Current.Name -eq '10 (000Ah)' }).Count -ge 2))
    FocusName 'Önceki adım'
    Snap 'Adim-Gosterimi'

    # --- Kolay: boş giriş, yanlış → ipucu, doğru; tekrar ve yeni örnek ----------------------
    Click 'Kontrol et' 0
    Step 'Kolay: boş seçim açıklandı' (WaitHas 'Önce her soruda bir seçim yap.' 2000)
    Pick 'BX' 0; Pick 'DX' 1
    Click 'Kontrol et' 0
    Step 'Kolay: yanlışta cevapsız ipucu' (WaitHas 'Henüz değil.*İpucu:*' 2000)
    Pick 'DX' 0; Pick 'BX' 1
    Click 'Kontrol et' 0
    Step 'Kolay: doğru' (WaitHas 'Doğru!*' 2000)
    Click 'Aynı soruyu tekrar çöz' 0
    Step 'Kolay: aynı soru aynı veri' ((Wait-Cond { Has-Code 'MOV DX, BX' } 2000) -and -not (Has 'Doğru!*'))
    Click 'Soruyu değiştir' 0
    Step 'Kolay: yeni örnek farklı veri' (Wait-Cond { -not (Has-Code 'MOV DX, BX') } 2000)

    # --- Orta: geçersiz giriş, yanlış → ipucu → çözüm, doğru -----------------------------------
    Click 'Kontrol et' 1
    Step 'Orta: boş giriş açıklandı' (WaitHas '*AX için bir sayı yaz*' 2000)
    Type-Into 'AX değeri' '3'; Type-Into 'BX değeri' '7'; Type-Into 'CX değeri' '70000'
    Click 'Kontrol et' 1
    Step 'Orta: 16 bit sınırı açıklandı' (WaitHas '*en çok 65535*' 2000)
    Replace-Into 'CX değeri' '6'
    Click 'Kontrol et' 1
    Step 'Orta: yanlışta ipucu' (WaitHas '*Yeniden bakman gereken: CX*' 2000)
    Click 'Çözümü göster' 1
    Step 'Orta: istenince açıklamalı çözüm' (WaitHas '*Sonuç: AX = 3, BX = 7, CX = 7*' 2000)
    Snap 'Alistirma'
    Replace-Into 'CX değeri' '7'
    Click 'Kontrol et' 1
    Step 'Orta: doğru' (WaitHas 'Doğru! Değerleri*' 2000)

    # --- Zor: yeni örnek, boş/sabit/ters reddi; yanlış örnek profilde kalır ---------------------
    # Zor üretecinde üç kurgu ailesi var; "Yeni örnek" başka aile verebilir. Sayaca kopyala ailesi gelene kadar yenilenir.
    for ($k = 0; $k -lt 12; $k++) {
        Click 'Soruyu değiştir' 2
        [void](Wait-Cond { -not (Has '*AX = 250 ve CX = 250*') } 2000)
        if ((Screen-Text) -match 'MOV [A-D]X, \d+ ; vardiya hedef') { break }
    }
    $m0 = [regex]::Match((Screen-Text), '(MOV ([A-D]X), (\d+) ; vardiya hedef.*?); şimdi ([^;]*?)olmalı')
    $line0 = $m0.Groups[1].Value; $last = $m0.Groups[4].Value; $m0 = [regex]::Match($line0, '^MOV ([A-D]X), (\d+)'); $src = $m0.Groups[1].Value; $val = $m0.Groups[2].Value
    $dest = [regex]::Match($last, 've ([A-D]X) =').Groups[1].Value
    Step 'Zor: yeni örnek verisi okundu' ($src -and $dest -and $src -ne $dest -and $line0 -notlike 'MOV AX, 250*')
    Click 'Kontrol et' 2
    Step 'Zor: boş satır açıklandı' (WaitHas 'Boş satıra*' 2000)
    Type-Into 'Eksik satır' "MOV $dest, $val"
    Click 'Kontrol et' 2
    Step 'Zor: sabit değer reddedildi' (WaitHas '*sayısal olarak aynı olur*' 2000)
    Click 'Aynı soruyu tekrar çöz' 2
    Step 'Zor: tekrar aynı veri' ((Wait-Cond { Has-Code "MOV $src, $val" } 2000) -and -not (Has '*sayısal olarak*'))
    Type-Into 'Eksik satır' "mov $($src.ToLower()) , $dest ; ters"
    Click 'Kontrol et' 2
    Step 'Zor: ters yazım reddedildi' (WaitHas '*yer değiştirmiş*' 2000)
    Snap 'Alistirma-Zor'

    # --- Yeniden açılış: aynı yanlış örnek geri gelir ----------------------------------------
    Step 'Kapanış' (Close-App)
    [void](Start-Px)
    Open-Lesson 'MOV: hedef, kaynak ve kopyalama'
    Step 'Yeniden açılışta bekleyen örnek' ((WaitHas 'Tekrar bekleyen örnek: 1*' 4000) -and (Has-Code "MOV $src, $val") -and (@(All | Where-Object { $_.Current.Name -like 'Daha önce yanlış*' }).Count -eq 1))
    Snap 'Tekrar-Ornek'
    Type-Into 'Eksik satır' "  MOV $dest,$src   ; kopya"
    Click 'Kontrol et' 2
    Step 'Zor: doğru, tekrar listesinden çıktı' ((WaitHas 'Doğru!*' 2000) -and (@(All | Where-Object { $_.Current.Name -like 'Daha önce yanlış*' }).Count -eq 0))

    # --- Profil ayrımı -----------------------------------------------------------------------
    Press 'Profil: Kabul' 'expand'
    Press 'Profil değiştir' 'invoke'
    Enter-Profile 'İkinci'
    Open-Lesson 'MOV: hedef, kaynak ve kopyalama'
    Step 'İkinci profilde bekleyen örnek yok' ((WaitHas 'Kaynaklar' 4000) -and -not (Has 'Tekrar bekleyen örnek*') -and -not (Has 'Daha önce yanlış*') -and (Has-Code 'MOV DX, BX'))
    Rec 'giris_yontemi' $script:inputVia
    Step 'Uygulama kapandı' (Close-App)
}
catch { Rec 'HATA' $_.Exception.Message; Log "HATA: $($_.Exception.Message)" }
finally { Cleanup }
$results | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $WorkDir 'dersler.json') -Encoding UTF8
if ($results.Contains('HATA')) { exit 1 }
