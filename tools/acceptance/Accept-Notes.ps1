#requires -Version 5.1
# 0.6C.4 not defteri kabulü. Yalnız yeni, geçici klasör; yapay profiller ve notlar.
param([string]$Exe,[string]$ShotDir,[string]$WorkDir)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')
$temp = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
if ((Split-Path ([IO.Path]::GetFullPath($WorkDir)) -Parent) -ne $temp -or (Test-Path $WorkDir)) { throw 'Yeni bir geçici çalışma dizini gerekli.' }
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir
New-Item -ItemType File -Path (Join-Path $WorkDir 'notes-test.marker') | Out-Null
$body = 'Not içeriği'
function Step([string]$name,[bool]$ok) { [void](Rec $name $ok); if (-not $ok) { throw "Doğrulanamadı: $name" } }
function Snap([string]$tag) { [void][Win]::Capture($script:h,(Join-Path $ShotDir "0012-$tag.png")) }
function Db([string]$action,[string]$arg='') {
    $dbs = @(Get-ChildItem -LiteralPath $dataDir -Recurse -File -Filter profil.sqlite | Sort-Object LastWriteTime -Descending)
    $out = node --no-warnings (Join-Path $PSScriptRoot 'notes-fixture.mjs') $dbs[0].FullName $action $arg
    if ($LASTEXITCODE) { throw "Veritabanı yardımcısı başarısız: $action" }
    if ($action -eq 'state') { return ($out | ConvertFrom-Json) }
}
function Wait-Cond([scriptblock]$test,[int]$ms=4000) {
    $sw=[Diagnostics.Stopwatch]::StartNew(); do { if (& $test) { return $true }; Start-Sleep -Milliseconds 100 } while ($sw.ElapsedMilliseconds -lt $ms); return $false
}
function Type-Into([string]$name,[string]$text) {
    FocusName $name
    Key $VK.End @($VK.Ctrl)
    foreach ($c in $text.ToCharArray()) { if (-not [PraxPerf.Native]::SendUnicodeChar($script:h,$c)) { throw 'Yazılamadı' } }
    Start-Sleep -Milliseconds 150
}
function BodyHas([string]$pat,[int]$ms=3000) { Wait-Cond { try { (Find $body 'value' 1000).P.Current.Value -like $pat } catch { $false } } $ms }
function Close-App {
    Key $VK.F4 @($VK.Alt)
    PressButton 'Uygulamadan çık'
    $x = Wait-Exit
    Cleanup
    return $x.kapandi
}

try {
    # --- 1. İlk not, Türkçe, otomatik kayıt, Ctrl+S, uzun metin -------------------------
    [void](Start-Px)
    Press 'Not defterim' 'invoke'
    Step 'Boş karşılama' (WaitHas 'Henüz notun yok')
    Snap 'Bos-Not-Defteri'
    PressButton 'İlk notunu oluştur'
    Step 'Başlık odakta' (Wait-Cond { [Windows.Automation.AutomationElement]::FocusedElement.Current.Name -eq 'Not başlığı' })
    TypeText 'IĞDIR gezisi ıİşğüöç'
    Type-Into $body 'ılık bir gün; ŞİŞE çığ öğün'
    Step 'Otomatik kayıt' (WaitHas 'Kaydedildi' 4000)
    $s = Db 'state' 'ŞİŞE çığ'
    Step 'Türkçe veritabanında' ($s.v -eq 6 -and $s.notes[0].title -eq 'IĞDIR gezisi ıİşğüöç' -and $s.notes[0].has -eq 1)
    $long = ('Uzun satır 0123456789 ' * 4600)
    (Find $body 'value').P.SetValue($long)
    Start-Sleep -Milliseconds 300
    Key 0x53 @($VK.Ctrl)
    Step 'Ctrl S uzun metin' ((Wait-Cond { (Db 'state').notes[0].len -ge 100000 }) -and (WaitHas 'Kaydedildi' 3000))
    (Find $body 'value').P.SetValue('')
    Step 'Boş içerik kaydı' (Wait-Cond { (Db 'state').notes[0].len -eq 0 } 4000)
    Type-Into $body 'ılık bir gün; ŞİŞE çığ öğün'
    [void](WaitHas 'Kaydedildi' 4000)

    # --- 2. İkinci not ve hızlı not değiştirme ----------------------------------------------
    PressButton 'Yeni not'
    [void](Wait-Cond { [Windows.Automation.AutomationElement]::FocusedElement.Current.Name -eq 'Not başlığı' })
    TypeText 'Assembly notları'
    Type-Into $body 'MOV AX, 5'
    Type-Into $body ' son'
    # Bekleyen harf ekrana ulaştıktan hemen sonra, kayıt gecikmesi bitmeden not değiştirilir.
    Step 'Bekleyen metin' (BodyHas '*MOV AX, 5 son' 1500)
    Press 'IĞDIR gezisi*' 'invoke'
    Step 'Hızlı geçişte kayıt' ((Wait-Cond { @((Db 'state' 'MOV AX, 5 son').notes | Where-Object { $_.has -eq 1 }).Count -eq 1 }) -and (BodyHas '*ŞİŞE çığ*'))
    Snap 'Not-Duzenleme'
    Press 'Assembly notları*' 'invoke'
    Snap 'Notlar'

    # --- 3. Arama (Türkçe I/İ) ---------------------------------------------------------------
    Type-Into 'Notlarda ara' 'ığdır'
    Step 'Arama başlıkta' ((Wait-Cond { (Has 'IĞDIR gezisi*') -and -not (Has 'Assembly notları*20[0-9][0-9]*') } 3000))
    Step 'Açık not arama dışında gösterildi' ((Has 'Açık not aramada görünmüyor*') -and (BodyHas '*MOV AX, 5 son'))
    Snap 'Arama'
    FocusName 'Notlarda ara'; Key 0x41 @($VK.Ctrl); Key 0x08
    Type-Into 'Notlarda ara' 'ŞİŞE'
    Step 'Arama içerikte' (Wait-Cond { (Has 'IĞDIR gezisi*') -and -not (Has 'Assembly notları*20[0-9][0-9]*') } 3000)
    FocusName 'Notlarda ara'; Key 0x41 @($VK.Ctrl); Key 0x08
    Step 'Arama temizlendi' (Wait-Cond { Has 'Assembly notları*' } 3000)

    # --- 4. Çöp kutusu, geri yükleme, kalıcı silme ve iptal -------------------------------
    Press 'Assembly notları*' 'invoke'
    PressButton 'Notu çöp kutusuna taşı'
    Step 'Çöpe taşındı' (Wait-Cond { -not (Has 'Assembly notları*') } 3000)
    PressButton 'Çöp kutusu'
    Step 'Çöp listesi' (WaitHas 'Assembly notları*' 3000)
    Snap 'Cop-Kutusu'
    PressButton 'Geri yükle'
    PressButton 'Notlarıma dön'
    Step 'Geri yüklendi' (WaitHas 'Assembly notları*' 3000)
    Press 'Assembly notları*' 'invoke'
    PressButton 'Notu çöp kutusuna taşı'
    PressButton 'Çöp kutusu'
    PressButton 'Kalıcı sil'
    Step 'Onayda Vazgeç odakta' (Wait-Cond { [Windows.Automation.AutomationElement]::FocusedElement.Current.Name -eq 'Vazgeç' } 2000)
    Key $VK.Esc
    Step 'ESC kalıcı silmeyi iptal' ((Wait-Cond { -not (Has 'Not kalıcı olarak silinsin mi?') } 2000) -and ((Db 'state').notes.Count -eq 2))
    PressButton 'Kalıcı sil'
    PressButton 'Evet, kalıcı sil'
    Step 'Kalıcı silindi' (Wait-Cond { (Db 'state').notes.Count -eq 1 } 3000)
    PressButton 'Notlarıma dön'

    # --- 5. Kayıt hatası ve yeniden deneme ---------------------------------------------------
    Press 'IĞDIR gezisi*' 'invoke'
    Db 'block'
    Type-Into $body ' HATA-SINAMA'
    Step 'Kayıt hatası gösterildi' (WaitHas 'Kaydedilemedi*' 5000)
    Step 'Metin korundu' (BodyHas '*HATA-SINAMA')
    Db 'unblock'
    PressButton 'Yeniden dene'
    Step 'Yeniden deneme kaydetti' ((WaitHas 'Kaydedildi' 4000) -and (@((Db 'state' 'HATA-SINAMA').notes | Where-Object has).Count -eq 1))

    # --- 6. ESC ve F11 ------------------------------------------------------------------------
    Key $VK.F11
    Step 'F11 pencere' (Wait-Cond { (WinState).baslik_cubugu } 3000)
    Key $VK.F11
    Step 'F11 tam ekran' (Wait-Cond { -not (WinState).baslik_cubugu } 3000)
    FocusName 'Notlarda ara'
    Key $VK.Esc
    Step 'ESC ana sayfa' (WaitHas 'Kod editörünü aç' 3000)
    Press 'Not defterim' 'invoke'
    [void](WaitHas 'IĞDIR gezisi*' 4000)

    # --- 7. Hızlı kapanış ve yeniden açılış ---------------------------------------------------
    Type-Into $body ' KAPANIS'
    Step 'Hızlı kapanış' (Close-App)
    Step 'Kapanışta kaydedildi' (@((Db 'state' 'KAPANIS').notes | Where-Object has).Count -eq 1)
    [void](Start-Px)
    Press 'Not defterim' 'invoke'
    Step 'Yeniden açılışta son not' ((BodyHas '*KAPANIS' 5000) -and ((Db 'state').last -eq 'IĞDIR gezisi ıİşğüöç'))

    # --- 8. İkinci profil: notlar ayrı ------------------------------------------------------
    Press 'Profil: Kabul' 'expand'
    Press 'Profil değiştir' 'invoke'
    Enter-Profile 'İkinci'
    Press 'Not defterim' 'invoke'
    Step 'İkinci profil boş' ((WaitHas 'Henüz notun yok' 4000) -and -not (Has 'IĞDIR gezisi*'))
    Step 'Uygulama kapandı' (Close-App)
}
catch { Rec 'HATA' $_.Exception.Message; Log "HATA: $($_.Exception.Message)" }
finally { Cleanup }
$results | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $WorkDir 'notlar.json') -Encoding UTF8
if ($results.Contains('HATA')) { exit 1 }

