<#
.SYNOPSIS
  Aşama 0.6C.3 profil kabul testleri: ilk profil, benzer ad uyarısı, ikinci profil, kalıcı
  kod kaydı ile profil değişimi, yeniden açılışta korunma, ESC ve F11, bozuk kayıt dosyası.
.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File tools\acceptance\Accept-Profiles.ps1 -Exe apps\desktop\src-tauri\target\release\praxbyte.exe -ShotDir Raporlar -WorkDir $env:TEMP\pb-profil
.NOTES
  Yapay profiller yalnız WorkDir\veri içinde oluşur. Sonuç WorkDir\kabul.json.
#>
param([string]$Exe, [string]$ShotDir, [string]$WorkDir)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')

. (Join-Path $PSScriptRoot "AcceptLib.ps1") -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir

$DLG = "PraxByte'tan çıkmak istiyor musun?"
function Exit-App {
    Start-Sleep -Seconds 1
    Key $VK.Esc
    if (-not (WaitHas $DLG 2500)) { Key $VK.Esc; [void](WaitHas $DLG) }
    PressButton 'Uygulamadan çık'
    Start-Sleep -Milliseconds 800
    if (-not $script:p.HasExited -and (WaitHas 'Kaydetmeden çık' 1500)) { PressButton 'Kaydetmeden çık' }
    return (Wait-Exit)
}

try {
    # --- 1. Boş veri klasörü: ilk profil ---------------------------------------
    Rec '1_pencere_gorunme_ms' (Start-Px -NoProfile)
    Rec '1_olusturma_ekrani' (WaitHas '*hoş geldin*')
    Rec '1_tam_ekran' (WinState)
    Key $VK.Esc
    Rec '1_esc_cikis_paneli' (WaitHas $DLG)
    Key $VK.Esc
    Rec '1_esc_panel_kapandi' (-not (Has $DLG))
    Start-Sleep -Milliseconds 500
    TypeText '  Çağrı Işık '
    Press 'Kırmızı yıldız' 'select'
    Shot '0009-Profil-Olusturma.png'
    PressButton 'Profil oluştur'
    Close-Welcome
    Rec '1_aktif_profil_basligi' (WaitHas 'Profil: Çağrı Işık')
    Shot '0009-Aktif-Profil.png'
    Key $VK.F11; Start-Sleep -Seconds 1
    Rec '1_F11_pencere' (WinState)
    Key $VK.F11; Start-Sleep -Seconds 1
    Rec '1_F11_tam_ekran' (WinState)

    # Editörde değişiklik, otomatik kayıt sonrası profil değiştirme.
    Press 'Kod editörü' 'invoke'
    [void](WaitHas 'CodeMirror 6 kod editörü' 10000)
    OpenFile 'adim.asm'
    Start-Sleep -Seconds 1
    FocusName 'CodeMirror 6 kod editörü'
    Key $VK.End @($VK.Ctrl)
    TypeText ' ; profil-A-kodu'
    Rec '1_kod_yazildi' (WaitHas '*profil-A-kodu*' 3000)
    Press 'Profil: Çağrı Işık' 'expand'
    Press 'Profil değiştir' 'invoke'
    Rec '1_secim_ekrani' (WaitHas 'Kim çalışıyor?')

    # --- 2. Benzer ad uyarısı ve ikinci, üçüncü profil -------------------------
    Press 'Yeni profil' 'invoke'
    [void](WaitHas 'Takma ad'); Start-Sleep -Milliseconds 500
    TypeText 'cagri isik'
    Rec '2_benzer_ad_uyarisi' (WaitHas 'Benzer adlı profil var*')
    PressButton 'Yine de oluştur'
    Close-Welcome
    Rec '2_ikinci_profil' (WaitHas 'Profil: cagri isik')
    Press 'Kod editörü' 'invoke'
    [void](WaitHas 'CodeMirror 6 kod editörü' 10000)
    OpenFile 'adim.asm'
    Rec '2_eski_kod_tasinmadi' (-not (Has '*profil-A-kodu*'))
    Press 'Profil: cagri isik' 'expand'
    Press 'Profil değiştir' 'invoke'
    [void](WaitHas 'Kim çalışıyor?')
    Press 'Yeni profil' 'invoke'
    [void](WaitHas 'Takma ad'); Start-Sleep -Milliseconds 500
    TypeText 'Deniz'
    Press 'Turkuaz altıgen' 'select'
    PressButton 'Profil oluştur'
    Close-Welcome
    [void](WaitHas 'Profil: Deniz')
    Press 'Profil: Deniz' 'expand'
    Press 'Oturumu kapat' 'invoke'
    Rec '2_oturum_kapatildi' (WaitHas 'Kim çalışıyor?')
    Shot '0009-Profil-Secimi.png'
    Rec '2_cikis' (Exit-App)
    Cleanup

    # --- 3. Yeniden açılış: profiller korunur --------------------------------
    [void](Start-Px -NoProfile)
    Rec '3_profiller_korundu' ([ordered]@{
            secim = (WaitHas 'Kim çalışıyor?'); cagri = (Has 'Çağrı Işık profilini aç*')
            benzer = (Has 'cagri isik profilini aç*'); deniz = (Has 'Deniz profilini aç*')
        })
    Press 'Çağrı Işık profilini aç*' 'invoke'
    Rec '3_profil_acildi' (WaitHas 'Profil: Çağrı Işık')
    Rec '3_devam' (WaitHas 'adim.asm*')
    Resume-File 'adim.asm'
    Rec '3_kod_korundu' (WaitHas '*profil-A-kodu*')
    Key $VK.H @($VK.Ctrl,$VK.Alt)
    Rec '3_cikis' (Exit-App)
    Cleanup
    $files = @(Get-ChildItem -Recurse -File $dataDir | ForEach-Object { $_.Name })
    $profilSayisi = @($files | Where-Object { $_ -eq 'profil.sqlite' }).Count
    Rec '3_uc_profil' ($profilSayisi -eq 3)
    Rec '3_veri_dosyalari' ([ordered]@{ kayit = ($files -contains 'profiller.sqlite'); profil_dosyasi = @($files | Where-Object { $_ -eq 'profil.sqlite' }).Count })

    # --- 4. Bozuk kayıt dosyası: liste okunamaz, dosya değişmez ----------------
    $reg = Join-Path $dataDir 'profiller.sqlite'
    Copy-Item $reg "$reg.yedek"
    [IO.File]::WriteAllBytes($reg, [Text.Encoding]::UTF8.GetBytes(('bozuk kayit ' * 200)))
    $before = (Get-FileHash $reg).Hash
    [void](Start-Px -NoProfile)
    Rec '4_okunamadi_ekrani' (WaitHas 'Profil listesi okunamadı')
    Rec '4_olusturma_ekrani_yok' (-not (Has 'Takma ad'))
    PressButton 'Profilsiz devam et'
    Rec '4_profilsiz_ana_sayfa' (WaitHas '*hoş geldin*')
    PressButton 'Kod editörü'
    Rec '4_gecici' (WaitHas '*Kalıcı kayıt yok*')
    FocusName 'CodeMirror 6 kod editörü'
    TypeText 'gecici'
    Key $VK.F4 @($VK.Alt)
    Rec '4_uyari' (WaitHas 'Kaydedilmemiş kod var*')
    PressButton 'Uygulamadan çık'
    Rec '4_ikinci_onay' (WaitHas 'Kaydedilmemiş kod silinecek')
    PressButton 'Vazgeç'
    PressButton 'Devam et'
    Rec '4_vazgec_korundu' (Has '*gecici*')
    Key $VK.F4 @($VK.Alt)
    PressButton 'Uygulamadan çık'
    PressButton 'Kaydetmeden çık'
    Rec '4_cikis' (Wait-Exit)
    Cleanup
    Rec '4_dosya_degismedi' ((Get-FileHash $reg).Hash -eq $before)
    Rec '4_profil_dosyalari_duruyor' (@(Get-ChildItem -Recurse -File $dataDir -Filter 'profil.sqlite').Count -eq $profilSayisi)
    Move-Item -Force "$reg.yedek" $reg
}
catch { Rec 'HATA' "$($_.Exception.Message) @ $($_.InvocationInfo.ScriptLineNumber)" }
finally {
    Cleanup
    $results | ConvertTo-Json -Depth 6 | Set-Content -Encoding UTF8 (Join-Path $WorkDir 'kabul.json')
}
Exit-IfFailed
