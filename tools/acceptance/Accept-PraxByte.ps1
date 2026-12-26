<#
.SYNOPSIS
  Aşama 0.6B.1 üretim EXE kabul testleri (tam ekran, F11, ESC, Alt+F4, çıkış paneli, ayar
  kalıcılığı, editör geçişi, satır açıklaması, CSP denetimi, bozuk ayar dosyası).
.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File tools\acceptance\Accept-PraxByte.ps1 -Exe apps\desktop\src-tauri\target\release\praxbyte.exe -ShotDir Raporlar -WorkDir $env:TEMP\pb-kabul
.NOTES
  Çalışan PraxByte olmamalıdır. Testler ekranı birkaç kez tam ekran kaplar. Sonuç WorkDir\kabul.json.
#>
param([string]$Exe, [string]$ShotDir, [string]$WorkDir)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')

. (Join-Path $PSScriptRoot "AcceptLib.ps1") -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir

$DLG = "PraxByte'tan çıkmak istiyor musun?"

try {
    # --- Oturum A: ilk açılış (ayar dosyası yok) --------------------------------
    Rec 'A_pencere_gorunme_ms' (Start-Px)
    Rec 'A_ilk_acilis' (WinState)
    Shot '0007-Tam-Ekran.png'
    Key $VK.F11; Start-Sleep -Seconds 1
    Rec 'A_F11_pencere' (WinState)
    Key $VK.F11; Start-Sleep -Seconds 1
    Rec 'A_F11_tekrar_tam_ekran' (WinState)

    Key $VK.Esc
    Rec 'A_esc_ana_sayfa_panel_acildi' (WaitHas $DLG)
    Key $VK.Esc
    Rec 'A_esc_panel_kapandi' (-not (Has $DLG))

    Key $VK.F4 @($VK.Alt)
    $panel = WaitHas $DLG
    Rec 'A_altf4_panel_acildi_uygulama_acik' ([ordered]@{ panel = $panel; surec_acik = -not $script:p.HasExited })
    Key $VK.Enter
    Rec 'A_devam_et_sonrasi' ([ordered]@{ panel_kapandi = -not (Has $DLG); surec_acik = -not $script:p.HasExited })

    # Ayarlar: editör ve tema
    Press 'Ayarlar' 'invoke'
    Start-Sleep -Seconds 1
    Shot '0007-Editor-Ayarlari.png'
    Key $VK.Esc
    Rec 'A_ayarlar_esc_ile_kapandi' (-not (Has 'Ayar bölümleri'))

    # CodeMirror ve C++
    Press 'Kod editörü' 'invoke'
    Start-Sleep -Seconds 3
    OpenFile 'ornek.cpp'
    Start-Sleep -Seconds 1
    Shot '0007-CodeMirror-Cpp.png'

    # 8086 satır açıklaması: imleç ADD AX, CX satırında
    OpenFile 'adim.asm'
    Start-Sleep -Seconds 1
    FocusName 'CodeMirror 6 kod editörü'
    Key $VK.Down; Key $VK.Down
    Rec 'A_add_aciklamasi' (WaitHas "CX değerini AX'e ekler ve sonucu AX'e yazar.")
    Shot '0007-Assembly-Aciklama.png'
    Key $VK.Esc
    Rec 'A_editor_icinde_esc_ekranda_kalir' ([ordered]@{ editor_var = (Has 'CodeMirror 6 kod editörü'); panel_kapali = -not (Has $DLG) })

    # Kaydedilmemiş kod (Türkçe karakterli)
    Key $VK.End @($VK.Ctrl)
    TypeText ' ; not ğüşİı'
    Key $VK.H @($VK.Ctrl, $VK.Alt)
    Start-Sleep -Seconds 1
    Key $VK.F4 @($VK.Alt)
    Rec 'A_kalici_kayit' ((WaitHas $DLG) -and -not (Has 'Kaydedilmemiş kod var*'))
    Shot '0007-Cikis-Paneli.png'
    PressButton 'Devam et'

    # Monaco'ya geçiş: kod korunur mu
    Press 'Ayarlar' 'invoke'
    Press 'Monaco Editor*' 'select'
    Key $VK.Esc
    Press 'Kod editörü' 'invoke'
    Start-Sleep -Seconds 5
    $monaco = WaitHas 'Monaco Editor kod editörü' 10000
    OpenFile 'adim.asm'
    Start-Sleep -Seconds 1
    $kept = WaitHas '*ğüşİı*' 4000
    Rec 'A_monaco_gecisi' ([ordered]@{ monaco_acildi = $monaco; degisiklik_isareti = ((Has '*Kaydedildi · orijinal örnekten farklı*') -and -not (Has '*Kaydedilmemiş değişiklik*')); turkce_metin_korundu = $kept })
    OpenFile 'ornek.cpp'
    Start-Sleep -Seconds 2
    Shot '0007-Monaco-Cpp.png'

    # Pencere ayarı: normal pencere ile açıl; şimdi pencereye geç ve en küçük boyuta indir
    Press 'Ayarlar' 'invoke'
    Press 'Pencere' 'select'
    Press 'Normal pencere*' 'select'
    PressButton 'Normal pencere'
    Start-Sleep -Seconds 1
    Key $VK.Esc
    Rec 'A_normal_pencere' (WinState)
    # En küçük iç boyut 640x480 mantıksal; ölçek, görünmez çerçeve ve başlık çubuğu payı eklenir.
    $scale = [PraxPerf.Native]::Monitors()[0].Dpi / 96.0
    [void][Win]::SetWindowPos($script:h, [IntPtr]::Zero, 0, 0, [int](640 * $scale) + 22, [int](480 * $scale) + 22 + [int](30 * $scale), 0x0016)
    Start-Sleep -Seconds 2
    Rec 'A_dar_pencere' (WinState)
    Shot '0007-Dar-Pencere.png'

    # Çıkış: Alt+F4 → Uygulamadan çık → kayıt tamamlanır
    Key $VK.F4 @($VK.Alt)
    [void](WaitHas $DLG)
    PressButton 'Uygulamadan çık'
    Rec 'A_kayip_onayi_gerekmedi' ($script:p.HasExited -or -not (Has 'Kaydetmeden çık'))
    Rec 'A_cikis' (Wait-Exit)
    Cleanup
    $doc = Get-Content -Raw -Encoding UTF8 (Join-Path $settingsDir 'ayarlar.json')
    Rec 'A_ayar_dosyasi' ([ordered]@{ bayt = (Get-Item (Join-Path $settingsDir 'ayarlar.json')).Length; normal = ($doc -match '"startMode":\s*"normal"'); monaco_profilde_ayarlar_jsonda_degil = -not ($doc -match '"kind":\s*"monaco"'); kod_icermez = -not ($doc -match 'ğüş|MOV|not ') })

    # --- Oturum B: tercih kalıcı mı ----------------------------------------------
    Rec 'B_pencere_gorunme_ms' (Start-Px)
    Rec 'B_acilis' (WinState)
    # Tercih, durum çubuğundaki yazıdan değil gerçekten açılan editörden okunur.
    Press 'Kod editörü' 'invoke'
    Rec 'B_monaco_tercihi' (WaitHas 'Monaco Editor kod editörü' 10000)
    Press 'Ana sayfa' 'invoke'
    [void][PraxPerf.Native]::PostMessageW($script:h, 0x0010, [IntPtr]::Zero, [IntPtr]::Zero)
    $panel = WaitHas $DLG
    Rec 'B_wm_close_panel' ([ordered]@{ panel = $panel; surec_acik = -not $script:p.HasExited })
    PressButton 'Uygulamadan çık'
    Rec 'B_cikis' (Wait-Exit)
    Cleanup

    # --- Oturum C: ölçüm modu, CSP denetimi ve tamamlama ---------------------------
    WriteSettings '{"version":1,"window":{"startMode":"normal","monitor":"primary"},"editor":{"kind":"codemirror"}}'
    [void](Start-Px -Measure)
    # 0.6C.2: editör seçimi profildedir; ayar dosyası değil, Ayarlar ekranı kullanılır.
    Press 'Ayarlar' 'invoke'
    Press 'CodeMirror 6*' 'select'
    Key $VK.Esc
    Press 'Kod editörü' 'invoke'
    Start-Sleep -Seconds 3
    Rec 'C_codemirror_olcum' (ReadMeasure)
    Press 'Ayarlar' 'invoke'
    Press 'Monaco Editor*' 'select'
    Start-Sleep -Seconds 6
    [void](WaitHas 'Monaco Editor kod editörü' 10000)
    Rec 'C_monaco_olcum' (ReadMeasure)
    Key $VK.F4 @($VK.Alt)
    [void](WaitHas $DLG)
    PressButton 'Uygulamadan çık'
    Rec 'C_cikis' (Wait-Exit)
    Cleanup

    # --- Oturum D: bozuk ayar dosyası açılışı engellemez ----------------------------
    WriteSettings '{ bozuk'
    Rec 'D_pencere_gorunme_ms' (Start-Px)
    Rec 'D_acilis' (WinState)
    Rec 'D_bozuk_dosya_ayrildi' (Test-Path (Join-Path $settingsDir 'ayarlar.bozuk.json'))
    Key $VK.Esc
    [void](WaitHas $DLG)
    PressButton 'Uygulamadan çık'
    Rec 'D_cikis' (Wait-Exit)
}
catch {
    Rec 'HATA' ($_.Exception.Message + ' @ ' + $_.InvocationInfo.ScriptLineNumber)
    try { [void][Win]::Capture($script:h, (Join-Path $WorkDir 'hata.png')) } catch { }
}
finally {
    Cleanup
    $results | ConvertTo-Json -Depth 6 | Set-Content -Encoding UTF8 (Join-Path $WorkDir 'kabul.json')
}
Exit-IfFailed
