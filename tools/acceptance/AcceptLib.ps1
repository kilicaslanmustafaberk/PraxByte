#requires -Version 5.1
# Aşama 0.6B.1 üretim EXE kabul testleri. Yalnız bu betiğin başlattığı PraxByte süreci yönetilir.
# Yalıtılmış WebView2 profili ve ayrı ayar klasörü kullanılır; kullanıcının ayarlarına dokunulmaz.
# Ekran görüntüleri PrintWindow ile yalnız PraxByte penceresinden alınır.
param([string]$Exe, [string]$ShotDir, [string]$WorkDir)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')
# .NET çağrıları PowerShell konumunu bilmez; yollar mutlak yapılır.
New-Item -ItemType Directory -Force -Path $WorkDir, $ShotDir | Out-Null
$Exe = (Resolve-Path $Exe).Path; $ShotDir = (Resolve-Path $ShotDir).Path; $WorkDir = (Resolve-Path $WorkDir).Path
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName System.Drawing, System.Windows.Forms, UIAutomationClient, UIAutomationTypes
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 (Join-Path $repo 'tools\performance\PerfNative.cs')) -Language CSharp
Add-Type -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
public static class Win {
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr v);
    [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint flags);
    [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
    [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int cx, int cy, uint f);
    [DllImport("user32.dll")] public static extern IntPtr GetWindowLongPtrW(IntPtr h, int i);
    [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] public static extern bool IsZoomed(IntPtr h);
    [DllImport("user32.dll")] public static extern bool GetClientRect(IntPtr h, out RECT r);
    [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr h, int attr, out RECT r, int size);
    public struct RECT { public int L, T, R, B; }
    public static void Aware() { SetProcessDpiAwarenessContext(new IntPtr(-4)); }
    public static string Capture(IntPtr h, string path) {
        RECT w; GetWindowRect(h, out w);
        RECT f; DwmGetWindowAttribute(h, 9, out f, Marshal.SizeOf(typeof(RECT)));
        using (var bmp = new Bitmap(w.R - w.L, w.B - w.T)) {
            using (var g = Graphics.FromImage(bmp)) { var dc = g.GetHdc(); PrintWindow(h, dc, 2); g.ReleaseHdc(dc); }
            var crop = new Rectangle(Math.Max(0, f.L - w.L), Math.Max(0, f.T - w.T), Math.Min(f.R - f.L, w.R - w.L), Math.Min(f.B - f.T, w.B - w.T));
            using (var c = bmp.Clone(crop, bmp.PixelFormat)) { c.Save(path, ImageFormat.Png); }
            return crop.Width + "x" + crop.Height;
        }
    }
}
'@ -ReferencedAssemblies System.Drawing
[Win]::Aware()

$VK = @{ Tab = 0x09; Enter = 0x0D; Esc = 0x1B; Ctrl = 0x11; Alt = 0x12; H = 0x48; F4 = 0x73; F11 = 0x7A; Down = 0x28; End = 0x23 }
$results = [ordered]@{}
$settingsDir = Join-Path $WorkDir 'ayarlar'
# 0.6C.2: profil verisi de yalıtılmış test klasöründe (kullanıcının gerçek profillerine dokunulmaz).
$dataDir = Join-Path $WorkDir 'veri'
New-Item -ItemType Directory -Force $settingsDir | Out-Null
function Log([string]$t) { Write-Output ('[{0}] {1}' -f (Get-Date -Format 'HH:mm:ss'), $t) }
function Rec([string]$k, $v) { $results[$k] = $v; Log ("{0} = {1}" -f $k, ($v | ConvertTo-Json -Compress -Depth 4)) }

$script:p = $null; $script:h = [IntPtr]::Zero; $script:udf = $null
function Start-Px([switch]$Measure, [switch]$NoProfile, [switch]$Natural) {
    $script:udf = Join-Path $WorkDir ('udf-' + [guid]::NewGuid().ToString('N').Substring(0, 6))
    New-Item -ItemType Directory -Force $script:udf | Out-Null
    $env:WEBVIEW2_USER_DATA_FOLDER = $script:udf
    # Sınama kipi (0132): uygulama işaretsiz klasörü ve gerçek depoları açmaz. Doğrudan çalıştırırken klasörü önce tools/test/koruma.mjs hazırlar.
    $env:PRAXBYTE_SINAMA = '1'
    $env:PRAXBYTE_AYAR_KLASORU = $settingsDir
    $env:PRAXBYTE_VERI_KLASORU = $dataDir
    if ($Measure) { $env:PRAXBYTE_OLCUM = '1' }
    try { $script:p = Start-Process -FilePath $Exe -PassThru }
    finally { Remove-Item Env:\WEBVIEW2_USER_DATA_FOLDER, Env:\PRAXBYTE_AYAR_KLASORU, Env:\PRAXBYTE_VERI_KLASORU -ErrorAction SilentlyContinue; Remove-Item Env:\PRAXBYTE_OLCUM -ErrorAction SilentlyContinue }
    $sw = [Diagnostics.Stopwatch]::StartNew(); $script:h = [IntPtr]::Zero
    while ($sw.ElapsedMilliseconds -lt 20000) {
        $script:h = [PraxPerf.Native]::MainWindow($script:p.Id)
        if ($script:h -ne [IntPtr]::Zero -and [Win]::IsWindowVisible($script:h)) { break }
        Start-Sleep -Milliseconds 50
    }
    if (-not [Win]::IsWindowVisible($script:h)) { throw 'Pencere görünmedi.' }
    $shownMs = $sw.ElapsedMilliseconds
    if ($Natural) { return $shownMs }
    Start-Sleep -Seconds 3
    [void][PraxPerf.Native]::ForceForeground($script:h)
    # Chromium erişilebilirlik ağacı ilk UIA sorgusunda kurulur; hazır olana kadar beklenir.
    $warm = [Diagnostics.Stopwatch]::StartNew()
    while ($warm.ElapsedMilliseconds -lt 20000) {
        $n = 0; foreach ($e in (All)) { if ($e.Current.Name -eq 'Ayarlar') { $n++ } }
        if ($n -gt 0) { break }
        Start-Sleep -Milliseconds 300
    }
    Start-Sleep -Seconds 1
    if (-not $NoProfile) { Enter-Profile 'Kabul' }
    return $shownMs
}
# Profil ekranı açıksa test profiline girer (yoksa oluşturur).
# Yeni profilin ilk açılışındaki karşılama penceresi menüyü örter; ESC ile kapanır.
function Close-Welcome {
    $kosul = New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::AutomationIdProperty, 'welcome')
    $sw = [Diagnostics.Stopwatch]::StartNew()
    while ($sw.ElapsedMilliseconds -lt 6000) {
        if ([Windows.Automation.AutomationElement]::FromHandle($script:h).FindFirst([Windows.Automation.TreeScope]::Descendants, $kosul)) { Start-Sleep -Milliseconds 300; Key $VK.Esc; Start-Sleep -Milliseconds 700; return }
        Start-Sleep -Milliseconds 200
    }
}
function Enter-Profile([string]$name) {
    if (WaitHas "Profil: $name" 1500) { return }
    if (Has 'Kim çalışıyor?') {
        if (Has "$name profilini aç*") { Press "$name profilini aç*" 'invoke' } else { Press 'Yeni profil' 'invoke' }
    }
    # Takma ad alanı ekran açılınca odaktadır.
    if (WaitHas 'Takma ad' 3000) { Start-Sleep -Milliseconds 500; TypeText $name; PressButton 'Profil oluştur'; Close-Welcome }
    if (-not (WaitHas "Profil: $name" 10000)) { throw "Profile girilemedi: $name" }
    Start-Sleep -Milliseconds 800
}
function WinState {
    $r = New-Object Win+RECT; [void][Win]::GetWindowRect($script:h, [ref]$r)
    $style = [Win]::GetWindowLongPtrW($script:h, -16).ToInt64()
    $scr = [Windows.Forms.Screen]::FromHandle($script:h)
    $b = $scr.Bounds
    [ordered]@{
        pencere = "$($r.L),$($r.T) $($r.R - $r.L)x$($r.B - $r.T)"
        ekran = "$($b.X),$($b.Y) $($b.Width)x$($b.Height)"
        baslik_cubugu = (($style -band 0x00C00000) -eq 0x00C00000)
        ekrani_kaplar = ($r.L -le $b.X -and $r.T -le $b.Y -and $r.R -ge $b.Right -and $r.B -ge $b.Bottom)
        buyutulmus = [Win]::IsZoomed($script:h)
        ic_alan = $(
            $c = New-Object Win+RECT; [void][Win]::GetClientRect($script:h, [ref]$c)
            $sc = [PraxPerf.Native]::Monitors()[0].Dpi / 96.0
            "$($c.R)x$($c.B) fiziksel, $([int]($c.R / $sc))x$([int]($c.B / $sc)) mantıksal")
    }
}
function Key([int]$vk, [int[]]$mods = @()) {
    [void][PraxPerf.Native]::ForceForeground($script:h)
    if (-not [PraxPerf.Native]::SendKey($script:h, [uint16[]]$mods, [uint16]$vk)) { throw "Tuş gönderilemedi: $vk" }
    Start-Sleep -Milliseconds 600
}
function TypeText([string]$t) {
    [void][PraxPerf.Native]::ForceForeground($script:h)
    $sent = $true
    foreach ($c in $t.ToCharArray()) { if (-not [PraxPerf.Native]::SendUnicodeChar($script:h, $c)) { $sent = $false; break }; Start-Sleep -Milliseconds 40 }
    if (-not $sent) {
        # 0.6C.9: ön plan alınamazsa odaktaki alana UI Otomasyonu ValuePattern ile yazılır (odak politikası değiştirilmez).
        $fe = [Windows.Automation.AutomationElement]::FocusedElement; $vp = $null
        if (-not $fe.TryGetCurrentPattern([Windows.Automation.ValuePattern]::Pattern, [ref]$vp)) { throw 'Yazılamadı: pencere ön planda değil ve odaktaki öğe değer kabul etmiyor.' }
        $vp.SetValue($t)
    }
    Start-Sleep -Milliseconds 400
}
function All { [Windows.Automation.AutomationElement]::FromHandle($script:h).FindAll([Windows.Automation.TreeScope]::Descendants, [Windows.Automation.Condition]::TrueCondition) }
function Has([string]$pattern) { foreach ($e in (All)) { if ($e.Current.Name -like $pattern) { return $true } }; return $false }
function WaitHas([string]$pattern, [int]$ms = 8000) {
    $sw = [Diagnostics.Stopwatch]::StartNew()
    while ($sw.ElapsedMilliseconds -lt $ms) { if (Has $pattern) { return $true }; Start-Sleep -Milliseconds 200 }
    return $false
}
function Find([string]$pattern, [string]$kind = 'any', [int]$ms = 10000) {
    $pats = @{ invoke = [Windows.Automation.InvokePattern]::Pattern; select = [Windows.Automation.SelectionItemPattern]::Pattern; toggle = [Windows.Automation.TogglePattern]::Pattern; value = [Windows.Automation.ValuePattern]::Pattern; expand = [Windows.Automation.ExpandCollapsePattern]::Pattern }
    $sw = [Diagnostics.Stopwatch]::StartNew()
    while ($sw.ElapsedMilliseconds -lt $ms) {
        foreach ($e in (All)) {
            if ($e.Current.Name -notlike $pattern) { continue }
            foreach ($k in $pats.Keys) {
                if ($kind -ne 'any' -and $k -ne $kind) { continue }
                $o = $null
                if ($e.TryGetCurrentPattern($pats[$k], [ref]$o)) { return @{ E = $e; K = $k; P = $o } }
            }
        }
        Start-Sleep -Milliseconds 200
    }
    throw "Bulunamadı: $pattern ($kind)"
}
function PressButton([string]$name) {
    $sw = [Diagnostics.Stopwatch]::StartNew()
    while ($sw.ElapsedMilliseconds -lt 6000) {
        foreach ($e in (All)) {
            if ($e.Current.Name -eq $name -and $e.Current.ControlType -eq [Windows.Automation.ControlType]::Button) {
                $e.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke(); Start-Sleep -Milliseconds 800; return
            }
        }
        Start-Sleep -Milliseconds 250
    }
    throw "Düğme bulunamadı: $name"
}
function Press([string]$pattern, [string]$kind = 'any') {
    $f = Find $pattern $kind
    switch ($f.K) { 'invoke' { $f.P.Invoke() } 'select' { $f.P.Select() } 'toggle' { $f.P.Toggle() } 'expand' { $f.P.Expand() } }
    Start-Sleep -Milliseconds 800
}
function FocusName([string]$pattern) {
    foreach ($e in (All)) { if ($e.Current.Name -like $pattern -and $e.Current.IsKeyboardFocusable) { $e.SetFocus(); Start-Sleep -Milliseconds 400; return } }
    throw "Odaklanamadı: $pattern"
}
# 0.9.7 kabuğu: üst gezinmedeki düğmeler her ekranda vardır; bu yüzden ana sayfa başlığından tanınır.
function WaitHome([int]$ms = 8000) { return (WaitHas 'Merhaba*' $ms) }
# Eğitim merkezi > Assembly 8086 > verilen sekme.
function Open-Course([string]$tab) {
    Press 'Eğitimler' 'invoke'
    if (-not (WaitHas $tab 1500)) { Press 'Assembly 8086' 'invoke' }
    Press $tab 'select'
}
# Ana sayfadaki "Son çalışmaların" listesinden örnek dosyaya döner.
function Resume-File([string]$name) { if (-not (WaitHome)) { throw 'Ana sayfa yok.' }; Press "$name*" 'invoke' }
function Open-Projects { Open-Course 'Bitirme projeleri' }
function Open-Lesson([string]$name) {
    Open-Course 'Bütün dersler'
    if (Has 'Bütün modülleri aç') { PressButton 'Bütün modülleri aç' }
    Press "*$name*" 'invoke'
}
# Kaydedilen sonuçlarda hata ya da "hayır" varsa betik başarısız sayılır. Pencere durumu alanları ölçümdür, denetim değildir.
function Exit-IfFailed {
    $durum = 'baslik_cubugu', 'ekrani_kaplar', 'buyutulmus'
    $kalan = @()
    foreach ($k in $results.Keys) {
        $v = $results[$k]
        if ($k -eq 'HATA') { $kalan += "HATA: $v" }
        elseif ($v -is [bool]) { if (-not $v) { $kalan += $k } }
        elseif ($v -is [Collections.IDictionary]) { foreach ($a in $v.Keys) { if ($v[$a] -is [bool] -and -not $v[$a] -and $a -notin $durum) { $kalan += "$k.$a" } } }
    }
    if ($kalan.Count) { Log ('KALDI: ' + ($kalan -join '; ')); exit 1 }
}
function WriteSettings([string]$json) { [IO.File]::WriteAllText((Join-Path $settingsDir 'ayarlar.json'), $json, (New-Object Text.UTF8Encoding $false)) }
function ReadMeasure {
    Press 'Tanılama' 'select'
    Start-Sleep -Seconds 1
    $f = Find 'Ölçüm sonucu' 'value' 3000
    return ($f.P.Current.Value | ConvertFrom-Json | Select-Object editor, csp)
}
# Dosyayı açar; zaten açıksa (düğmesi devre dışı) dokunmaz. Sekme adı "dosya · editör" biçimindedir.
function OpenFile([string]$name) {
    if (Has "$name · *") { return }
    Press "$name*" 'invoke'
    if (-not (WaitHas "$name · *" 5000)) { throw "Dosya açılmadı: $name" }
}
function Shot([string]$file) { Start-Sleep -Milliseconds 1200; $s = [Win]::Capture($script:h, (Join-Path $ShotDir $file)); Log "$file $s" }
function Wait-Exit([int]$ms = 15000) {
    $sw = [Diagnostics.Stopwatch]::StartNew()
    while (-not $script:p.HasExited -and $sw.ElapsedMilliseconds -lt $ms) { Start-Sleep -Milliseconds 100 }
    Start-Sleep -Seconds 2
    $left = @(Get-Process -Name praxbyte -ErrorAction SilentlyContinue).Count
    return [ordered]@{ kapandi = $script:p.HasExited; cikis_kodu = $(if ($script:p.HasExited) { $script:p.ExitCode } else { $null }); kalan_praxbyte = $left; sure_ms = $sw.ElapsedMilliseconds }
}
function Cleanup {
    if ($script:p -and -not $script:p.HasExited) { Stop-Process -Id $script:p.Id -Force; Start-Sleep -Seconds 2 }
    if ($script:udf) { for ($k = 0; $k -lt 10 -and (Test-Path $script:udf); $k++) { Remove-Item -Recurse -Force $script:udf -ErrorAction SilentlyContinue; Start-Sleep -Milliseconds 500 } }
}
