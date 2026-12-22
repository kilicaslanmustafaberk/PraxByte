#requires -Version 5.1
# 0.6C.9 teşhis: kabul betiklerindeki "Yazılamadı" sorunu için pencere odağı, WebView hazırlığı,
# klavye girişinin ulaşması ve uygulamanın tepkisi ayrı ayrı ölçülür. Yalnız yeni geçici klasör
# ve yapay profil kullanılır; sistem ayarı, kayıt defteri veya odak politikası değiştirilmez.
param([string]$Exe, [string]$ShotDir, [string]$WorkDir)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')
$temp = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\')
if ((Split-Path ([IO.Path]::GetFullPath($WorkDir)) -Parent) -ne $temp -or (Test-Path $WorkDir)) { throw 'Yeni bir geçici çalışma dizini gerekli.' }
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;
public static class Probe {
    delegate bool EnumProc(IntPtr h, IntPtr l);
    [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr p, EnumProc f, IntPtr l);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
    [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    public static List<string> Children(IntPtr parent) {
        var list = new List<string>();
        EnumChildWindows(parent, (h, l) => { var sb = new StringBuilder(256); GetClassName(h, sb, 256); list.Add(h.ToInt64().ToString("X") + ":" + sb); return true; }, IntPtr.Zero);
        return list;
    }
    public static IntPtr ChildOf(IntPtr parent, string cls) {
        IntPtr found = IntPtr.Zero;
        EnumChildWindows(parent, (h, l) => { var sb = new StringBuilder(256); GetClassName(h, sb, 256); if (sb.ToString() == cls) { found = h; return false; } return true; }, IntPtr.Zero);
        return found;
    }
}
'@
$diag = [ordered]@{}
try {
    $sw = [Diagnostics.Stopwatch]::StartNew()
    $shown = Start-Px -Natural
    $diag['pencere_gorundu_ms'] = $shown
    # 1) Pencere odağı: süreç başlatıldığında ve ForceForeground sonrası ön planda mı?
    $diag['acilista_on_planda'] = ([Probe]::GetForegroundWindow() -eq $script:h)
    $ff = [PraxPerf.Native]::ForceForeground($script:h)
    $diag['ForceForeground_sonucu'] = $ff
    $diag['ForceForeground_sonra_on_planda'] = ([Probe]::GetForegroundWindow() -eq $script:h)
    # 2) WebView hazırlığı: UIA ağacında ilk ekran öğesi görünene kadar geçen süre.
    $w = [Diagnostics.Stopwatch]::StartNew(); $ready = $false
    while ($w.ElapsedMilliseconds -lt 20000) { if ((Has 'Kim çalışıyor?') -or (Has 'Takma ad')) { $ready = $true; break }; Start-Sleep -Milliseconds 200 }
    $diag['webview_hazir'] = $ready; $diag['webview_hazir_ms'] = $w.ElapsedMilliseconds
    $diag['alt_pencereler'] = (([Probe]::Children($script:h)) | ForEach-Object { ($_ -split ':')[1] } | Select-Object -Unique) -join ', '
    if (Has 'Kim çalışıyor?') { Press 'Yeni profil' 'invoke' }
    $diag['takma_ad_alani'] = (WaitHas 'Takma ad' 4000)
    # 3a) Klavye: SendInput yalnız ön plandaysa gönderilir (yanlış pencereye yazmamak için).
    FocusName 'Takma ad'
    $diag['SetFocus_sonra_on_planda'] = ([Probe]::GetForegroundWindow() -eq $script:h)
    $diag['SendInput_ilk_karakter'] = [PraxPerf.Native]::SendUnicodeChar($script:h, [char]'K')
    # 3b) UI Otomasyonu ValuePattern: odak gerektirmez; Chromium "değer ata" eylemini giriş olayı olarak iletir.
    $f = Find 'Takma ad' 'value' 3000
    $f.P.SetValue('Deneme')
    Start-Sleep -Milliseconds 500
    $diag['ValuePattern_okunan'] = $f.P.Current.Value
    # 4) Uygulama tepkisi: React durumu değeri aldıysa profil oluşturulur ve ana ekran açılır.
    PressButton 'Profil oluştur'
    $diag['profil_olustu'] = (WaitHas 'Profil: Deneme' 6000)
    # 3c) Arka plan iletisi: WM_CHAR doğrudan WebView alt penceresine (odak politikasını aşmaz, yalnız ileti kuyruğu).
    $child = [Probe]::ChildOf($script:h, 'Chrome_RenderWidgetHostHWND')
    $diag['render_penceresi_bulundu'] = ($child -ne [IntPtr]::Zero)
    $diag['toplam_ms'] = $sw.ElapsedMilliseconds
    Shot '0017-probe.png'
}
catch { $diag['hata'] = $_.Exception.Message }
finally {
    foreach ($k in $diag.Keys) { Log ("{0} = {1}" -f $k, $diag[$k]) }
    Cleanup
}
