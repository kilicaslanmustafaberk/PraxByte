#requires -Version 5.1
# 0.6C.5 ilk Assembly 8086 dersi kabulü. Yalnız yeni, geçici klasör ve yapay profil.
param([string]$Exe,[string]$ShotDir,[string]$WorkDir)
$temp = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
if ((Split-Path ([IO.Path]::GetFullPath($WorkDir)) -Parent) -ne $temp -or (Test-Path $WorkDir)) { throw 'Yeni bir geçici çalışma dizini gerekli.' }
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir
function Step([string]$name,[bool]$ok) { [void](Rec $name $ok); if (-not $ok) { throw "Doğrulanamadı: $name" } }
function Snap([string]$tag) { [void][Win]::Capture($script:h,(Join-Path $ShotDir "0013-$tag.png")) }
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
function Type-Into([string]$name,[string]$text) {
    FocusName $name
    foreach ($c in $text.ToCharArray()) { if (-not [PraxPerf.Native]::SendUnicodeChar($script:h,$c)) { throw 'Yazılamadı' } }
    Start-Sleep -Milliseconds 200
}
function Close-App { Key $VK.F4 @($VK.Alt); PressButton 'Uygulamadan çık'; $x = Wait-Exit; Cleanup; return $x.kapandi }

try {
    # --- Açılış: Eğitimler > Assembly 8086 > Ders 1 ---------------------------------------
    [void](Start-Px)
    Press 'Eğitimler' 'invoke'
    Step 'Eğitimler listesi' ((WaitHas 'Assembly 8086' 4000) -and (Has '*İşlemci, yazmaçlar ve ilk MOV komutu*'))
    Press 'Ders 1*' 'invoke'
    Step 'Ders açıldı' ((WaitHas 'Adım gösterimi' 4000) -and (Has '*Yazmaç (register)*') -and (Has 'Kaynaklar'))
    Snap 'Ders'

    # --- Adım gösterimi ------------------------------------------------------------------------
    Step 'Varsayım belirtildi' (Has '*Başlangıç değerleri varsayımdır*')
    Step 'Kod çalıştırılmıyor notu' (Has '*kod çalıştırılmıyor*')
    Click 'Sonraki adım'
    Step 'Adım 1: AX 0→10, CX aynı' ((WaitHas 'Adım 1 / 2' 2000) -and (Has '*Hedef AX, kaynak 10*') -and (Has '10 (000Ah) · değişti'))
    Click 'Sonraki adım'
    Step 'Adım 2: CX 0→10, AX 10 kalır' ((WaitHas 'Adım 2 / 2' 2000) -and (Has '*AX hâlâ 10*') -and (@(All | Where-Object { $_.Current.Name -eq '10 (000Ah)' }).Count -ge 2))
    FocusName 'Önceki adım'
    Snap 'Adim-Gosterimi'

    # --- Kolay: hedef ve kaynak -----------------------------------------------------------------
    Click 'Kontrol et' 0
    Step 'Kolay: yanlışta ipucu' (WaitHas 'Henüz değil. İpucu: MOV komutun*' 2000)
    Pick 'DX' 0; Pick 'BX' 1
    Click 'Kontrol et' 0
    Step 'Kolay: doğru' (WaitHas 'Doğru! Hedefi ve kaynağı*' 2000)

    # --- Orta: değer tahmini --------------------------------------------------------------------
    Type-Into 'AX değeri' '3'; Type-Into 'BX değeri' '7'; Type-Into 'CX değeri' '6'
    Click 'Kontrol et' 1
    Step 'Orta: yanlışta ipucu' (WaitHas 'Henüz değil. İpucu: Her satır*' 2000)
    FocusName 'CX değeri'; Key 0x08; Type-Into 'CX değeri' '7'
    Click 'Kontrol et' 1
    Step 'Orta: doğru' (WaitHas 'Doğru! Satırları*' 2000)
    Click 'Çözümü göster' 1
    Step 'Orta: açıklamalı çözüm' (WaitHas '*Sonuç: AX = 3, BX = 7, CX = 7*' 2000)
    Snap 'Alistirma'

    # --- Zor: tamamlama, özel ipucu, tekrar -----------------------------------------------------
    Type-Into 'Eksik satır' 'MOV AX, CX'
    Click 'Kontrol et' 2
    Step 'Zor: yer değiştirme ipucu' (WaitHas '*yer değiştirmiş*' 2000)
    Click 'Yeniden dene' 2
    Step 'Zor: tekrar temiz' (-not (Has '*yer değiştirmiş*'))
    Type-Into 'Eksik satır' 'mov cx, ax'
    Click 'Kontrol et' 2
    Step 'Zor: doğru' (WaitHas "Doğru! AX'teki hedef*" 2000)
    Snap 'Alistirma-Zor'

    # --- İşaretler ve yeniden açılış ------------------------------------------------------------
    Click 'Tamamladım'; Click 'Tekrar çalışacağım'
    Step 'İşaretlendi' ((WaitHas '✓ Tamamladım' 2000) -and (Has '✓ Tekrar çalışacağım'))
    Step 'Kapanış' (Close-App)
    [void](Start-Px)
    Press 'Eğitimler' 'invoke'
    Step 'Yeniden açılışta işaretler' ((WaitHas 'Ders 1*Tamamlandı*' 4000) -and (Has 'Ders 1*Tekrar çalışılacak*'))
    Snap 'Egitimler'
    Press 'Ders 1*' 'invoke'
    Step 'Derste işaretler' ((WaitHas '✓ Tamamladım' 3000) -and (Has '✓ Tekrar çalışacağım'))
    Click '✓ Tekrar çalışacağım'
    Step 'İşaret kaldırıldı' (WaitHas 'Tekrar çalışacağım' 2000)
    Step 'Uygulama kapandı' (Close-App)
}
catch { Rec 'HATA' $_.Exception.Message; Log "HATA: $($_.Exception.Message)" }
finally { Cleanup }
$results | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $WorkDir 'dersler.json') -Encoding UTF8
if ($results.Contains('HATA')) { exit 1 }
