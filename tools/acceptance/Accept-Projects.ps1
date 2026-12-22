#requires -Version 5.1

# 0.6C.11 proje çalışma ekranı kabulü. Yalnız yeni, geçici klasör ve yapay profiller.

param([string]$Exe,[string]$ShotDir,[string]$WorkDir)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')

$temp = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')

if ((Split-Path ([IO.Path]::GetFullPath($WorkDir)) -Parent) -ne $temp -or (Test-Path $WorkDir)) { throw 'Yeni bir geçici çalışma dizini gerekli.' }

. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir

New-Item -ItemType File -Path (Join-Path $WorkDir 'projects-test.marker') | Out-Null

$code = 'Otopark sayacı kodu'

function Step([string]$name,[bool]$ok) { [void](Rec $name $ok); if (-not $ok) { throw "Doğrulanamadı: $name" } }

function Snap([string]$tag) { [void][Win]::Capture($script:h,(Join-Path $ShotDir "0019-$tag.png")) }

function Db([string]$action,[string]$arg='') {

    $dbs = @(Get-ChildItem -LiteralPath $dataDir -Recurse -File -Filter profil.sqlite | Sort-Object LastWriteTime -Descending)

    $out = node --no-warnings (Join-Path $PSScriptRoot 'projects-fixture.mjs') $dbs[0].FullName $action $arg

    if ($LASTEXITCODE) { throw "Veritabanı yardımcısı başarısız: $action" }

    if ($action -eq 'state') { return ($out | ConvertFrom-Json) }

}

function Wait-Cond([scriptblock]$test,[int]$ms=4000) {

    $sw=[Diagnostics.Stopwatch]::StartNew(); do { if (& $test) { return $true }; Start-Sleep -Milliseconds 100 } while ($sw.ElapsedMilliseconds -lt $ms); return $false

}

function Work { $s = Db 'state' 'JAE dolu'; return @($s.work | Where-Object { $_.id -eq 'asm8086.proje.otopark' })[0] }

function Chars([string]$t) { foreach ($c in $t.ToCharArray()) { if (-not [PraxPerf.Native]::SendUnicodeChar($script:h,$c)) { throw 'Yazılamadı' } } }

# Editör içeriğini değiştirir: Ctrl+A ve satır satır yazım. Tamamlama listesi Esc ile kapanır,

# sonra Enter yeni satır açar (Esc editörde başka bir şey yapmaz).

function Set-Code([string[]]$lines) {

    FocusName $code

    Key 0x41 @($VK.Ctrl)

    $first = $true

    foreach ($l in $lines) {

        if (-not $first) { Key $VK.Esc; Key $VK.Enter }

        $first = $false

        Chars ($l.Trim())

    }

    Key $VK.Esc

    Start-Sleep -Milliseconds 300

}

function Proc-Memory {

    $sum = 0; $priv = 0

    foreach ($p in [PraxPerf.Native]::Tree($script:p.Id)) { if ($p.Ok) { $sum += $p.WorkingSet; $priv += $p.PrivateBytes } }

    return [ordered]@{ calisma_kumesi_mib = [math]::Round($sum / 1MB, 1); ozel_mib = [math]::Round($priv / 1MB, 1) }

}

function Cpu-Ms { $t = 0; foreach ($p in [PraxPerf.Native]::Tree($script:p.Id)) { if ($p.Ok) { $t += $p.CpuTime100ns } }; return [math]::Round($t / 10000) }

function Close-App { Key $VK.F4 @($VK.Alt); PressButton 'Uygulamadan çık'; $x = Wait-Exit; Cleanup; return $x.kapandi }

$solution = @(

 'MOV BYTE [0303h], 0','MOV BYTE [0304h], 0','MOV AL, [0301h]','MOV BL, [0300h]','MOV CL, [0302h]','MOV CH, 0','MOV SI, 0310h','JCXZ bitti',

 'olay: MOV DL, [SI]','CMP DL, 1','JNE cikis','CMP AL, BL','JAE dolu','INC AL','JMP sonraki','dolu: INC BYTE [0303h]','JMP sonraki',

 'cikis: CMP AL, 0','JE bos','DEC AL','JMP sonraki','bos: INC BYTE [0304h]','sonraki: INC SI','LOOP olay','bitti: MOV [0301h], AL')



try {

    # --- 1. Proje listesi ve ilk açılış ---------------------------------------------------

    [void](Start-Px)

    Rec 'pencere' (WinState)

    Press 'Eğitimler' 'invoke'

    [void](WaitHas 'Projeler' 6000)

    Rec 'liste_adlari' (@(All | Where-Object { $_.Current.Name -like '*Otopark*' -or $_.Current.Name -like 'Proje*' -or $_.Current.Name -like 'Başla*' } | ForEach-Object { $_.Current.ControlType.ProgrammaticName + ':' + $_.Current.Name }))

    Step 'Proje listesi' ((WaitHas 'Projeler' 4000) -and (Has 'Başla: Otopark sayacı') -and (Has 'Başla: Sensör tamponu') -and (Has '*Otopark sayacı*Başlanmadı*'))

    Rec 'bellek_liste' (Proc-Memory)

    Press 'Başla: Otopark sayacı' 'invoke'

    Step 'Proje ekranı' ((WaitHas 'Projeyi değerlendir' 8000) -and (WaitHas $code 6000))

    $w = Work

    Step 'İlk açılışta kayıt' ($w.status -eq 'devam' -and $w.revision -ge 1)

    Step 'Eğitim modeli uyarısı' (Has '*sınırlı 8086 eğitim modelinde*')

    Snap 'Proje-Ekrani'



    # --- 2. Sonsuz döngü: sınırda durur, uygulama yanıt verir ---------------------------------

    Set-Code @('dur: JMP dur')

    $cpu0 = Cpu-Ms; $sw = [Diagnostics.Stopwatch]::StartNew()

    PressButton 'Projeyi değerlendir'

    Step 'Sonsuz döngü sınırda durdu' (WaitHas '*adım sınırı aşıldı*' 6000)

    Rec 'sonsuz_dongu_ms' $sw.ElapsedMilliseconds

    Rec 'sonsuz_dongu_cpu_ms' ((Cpu-Ms) - $cpu0)

    Step 'Arayüz yanıt veriyor' (Has 'Sözdizimi denetle')



    # --- 3. Doğru çözüm, Ctrl+S, tam değerlendirme -------------------------------------------

    Set-Code $solution

    Key 0x53 @($VK.Ctrl)

    Step 'Ctrl S kaydetti' (Wait-Cond { (Work).has -eq 1 } 4000)

    $cpu0 = Cpu-Ms; $sw = [Diagnostics.Stopwatch]::StartNew()

    PressButton 'Projeyi değerlendir'

    Step 'Doğru çözüm geçti' ((WaitHas 'Proje tamamlandı' 6000) -and (WaitHas '*20/20*' 3000))

    Rec 'degerlendirme_ms' $sw.ElapsedMilliseconds

    Rec 'degerlendirme_cpu_ms' ((Cpu-Ms) - $cpu0)

    $s = Db 'state' 'JAE dolu'

    Step 'Tamamlandı ve başarılı sürüm' ((Work).status -eq 'tamam' -and (Work).completed -eq 1 -and @($s.versions | Where-Object { $_.kind -eq 'basarili' }).Count -eq 1)

    Rec 'bellek_proje' (Proc-Memory)

    Snap 'Degerlendirme'



    # --- 4. Kayıt hatası ve yeniden deneme (K31) -----------------------------------------------

    Db 'block'

    FocusName $code

    Key $VK.End @($VK.Ctrl)

    Key $VK.Enter

    Chars '; HATA-SINAMA'

    Step 'Kayıt hatası gösterildi' (WaitHas 'Kaydedilemedi*' 6000)

    Press 'Ana sayfa' 'invoke'

    Step 'Geçişte seçenekler' (WaitHas 'Yeniden dene' 4000)

    Snap 'Kayit-Hatasi'

    Db 'unblock'

    PressButton 'Yeniden dene'

    Step 'Yeniden deneme kaydetti ve geçti' ((WaitHas 'Kod editörünü aç' 6000) -and ((Db 'state' 'HATA-SINAMA').work[0].has -eq 1))



    # --- 5. Devam et, adlandırılmış sürüm, başlangıca dönüş, geri yükleme -----------------------

    Press 'Eğitimler' 'invoke'

    Step 'Devam et ve Tamamlandı' ((WaitHas 'Devam et: Otopark sayacı' 4000) -and (Has '*Otopark sayacı*Tamamlandı*'))

    Press 'Devam et: Otopark sayacı' 'invoke'

    [void](WaitHas 'Projeyi değerlendir' 8000)

    Press 'Editör' 'expand'

    Press 'Sürüm olarak kaydet…' 'invoke'

    [void](WaitHas 'Sürüm adı' 3000)

    Chars 'Kabul sürümü İş'

    PressButton 'Kaydet'

    Step 'Adlandırılmış sürüm' (Wait-Cond { @((Db 'state' 'JAE dolu').versions | Where-Object { $_.kind -eq 'elle' -and $_.name -eq 'Kabul sürümü İş' -and $_.has -eq 1 }).Count -eq 1 } 4000)

    Press 'Editör' 'expand'

    Press 'Başlangıç koduna dön…' 'invoke'

    PressButton 'Başlangıca dön'

    Step 'Başlangıca dönüş kurtarma sürümüyle' (Wait-Cond { $s = Db 'state' 'JAE dolu'; ((Work).has -eq 0) -and (@($s.versions | Where-Object { $_.kind -eq 'kurtarma' -and $_.has -eq 1 }).Count -eq 1) } 4000)

    Press 'Sürümler*' 'select'

    Press 'Geri yükle…' 'invoke'

    PressButton 'Geri yükle'

    Step 'Geri yükleme' (Wait-Cond { (Work).has -eq 1 } 4000)



    # --- 6. Yardım düzeyi, ilgili ders ve dönüş, K45 ------------------------------------------

    Press '1. yardımı aç*' 'invoke'

    Step 'Yardım düzeyi saklandı' (Wait-Cond { (Work).help -eq 1 } 3000)

    Press 'LOOP' 'invoke'

    Step 'Ders açıldı, dönüş var' ((WaitHas 'Projeye dön' 6000) -and (Has '*LOOP ile sayaçlı döngü*'))

    Press 'Eğitimler' 'invoke'

    Step 'K45 ders listesine döndü' ((WaitHas 'Devam et: Otopark sayacı' 4000) -and (Has 'Projeye dön'))

    Press 'Projeye dön' 'invoke'

    Step 'Projeye dönüldü, kod korundu' ((WaitHas 'Projeyi değerlendir' 8000) -and ((Work).has -eq 1))



    # --- 7. F11, ESC ----------------------------------------------------------------------------

    Key $VK.F11

    Step 'F11 pencere' (Wait-Cond { (WinState).baslik_cubugu } 3000)

    Snap 'Pencere'

    Key $VK.F11

    Step 'F11 tam ekran' (Wait-Cond { -not (WinState).baslik_cubugu } 3000)

    FocusName 'Sözdizimi denetle'

    Key $VK.Esc

    Step 'ESC proje listesine' (WaitHas 'Devam et: Otopark sayacı' 6000)



    # --- 8. Kapanış, yeniden açılış, ikinci profil -----------------------------------------------

    Step 'Uygulama kapandı' (Close-App)

    [void](Start-Px)

    Press 'Eğitimler' 'invoke'

    Step 'Yeniden açılışta durum' ((WaitHas 'Devam et: Otopark sayacı' 4000) -and (Has '*Otopark sayacı*Tamamlandı*'))

    Press 'Profil: Kabul' 'expand'

    Press 'Profil değiştir' 'invoke'

    Enter-Profile 'İkinci'

    Press 'Eğitimler' 'invoke'

    Step 'İkinci profil ayrı' ((WaitHas 'Başla: Otopark sayacı' 4000) -and -not (Has 'Devam et: Otopark sayacı'))

    Step 'Uygulama kapandı 2' (Close-App)

}

catch { Rec 'HATA' $_.Exception.Message; Log "HATA: $($_.Exception.Message)"; try { Snap 'Hata' } catch {} }

finally { Cleanup }

$results | ConvertTo-Json -Depth 4 | Set-Content (Join-Path $WorkDir 'projeler.json') -Encoding UTF8

if ($results.Contains('HATA')) { exit 1 }

