# Yalnız verilen sürecin penceresini taşır ve çizer (0136). Başka pencerenin görüntüsü alınmaz: PrintWindow yalnız kendi
# penceresini döndürür. Komutlar standart girdiden gelir: EKRANLAR | TASI <x> <y> <durum> | YAKALA <dosya> | BILGI
param([Parameter(Mandatory)][int]$SurecNo)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing, System.Windows.Forms
Add-Type @'
using System; using System.Runtime.InteropServices; using System.Text;
public static class Pen {
  public struct R { public int L, T, Rt, B; }
  delegate bool E(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(E e, IntPtr l);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool SetProcessDpiAwarenessContext(IntPtr c);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h, IntPtr dc, uint f);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n);
  [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int t, uint f);
  [DllImport("user32.dll")] public static extern uint GetDpiForWindow(IntPtr h);
  public static IntPtr Bul(uint p) { IntPtr s = IntPtr.Zero; long en = 0; EnumWindows((h, l) => { uint q; GetWindowThreadProcessId(h, out q); R r; if (q == p && IsWindowVisible(h) && GetWindowRect(h, out r)) { long a = (long)(r.Rt - r.L) * (r.B - r.T); if (a > en) { en = a; s = h; } } return true; }, IntPtr.Zero); return s; }
}
'@
[void][Pen]::SetProcessDpiAwarenessContext([IntPtr]-4)
[Console]::Out.WriteLine('HAZIR')
while ($null -ne ($satir = [Console]::In.ReadLine())) {
  $p = $satir -split ' ', 5
  $h = [Pen]::Bul($SurecNo); $r = New-Object Pen+R
  switch ($p[0]) {
    'EKRANLAR' { $c = @([Windows.Forms.Screen]::AllScreens | Sort-Object Primary -Descending | ForEach-Object { "$($_.Bounds.X),$($_.Bounds.Y),$($_.Bounds.Width),$($_.Bounds.Height)" }) -join ' ' }
    'TASI' { [void][Pen]::ShowWindow($h, 9); Start-Sleep -Milliseconds 200; [void][Pen]::SetWindowPos($h, [IntPtr]::Zero, [int]$p[1], [int]$p[2], 1280, 800, 0x14); Start-Sleep -Milliseconds 300; if ($p[3] -eq 'BUYUK') { [void][Pen]::ShowWindow($h, 3) }; $c = 'TAMAM' }
    'YAKALA' { [void][Pen]::GetWindowRect($h, [ref]$r); $b = New-Object Drawing.Bitmap ($r.Rt - $r.L), ($r.B - $r.T); $g = [Drawing.Graphics]::FromImage($b); $dc = $g.GetHdc(); $c = [Pen]::PrintWindow($h, $dc, 2); $g.ReleaseHdc($dc); $b.Save($p[1], [Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $b.Dispose() }
    'BILGI' { [void][Pen]::GetWindowRect($h, [ref]$r); $c = "$($r.L),$($r.T),$($r.Rt - $r.L),$($r.B - $r.T),$([Pen]::GetDpiForWindow($h))" }
    default { $c = 'BILINMIYOR' }
  }
  [Console]::Out.WriteLine($c)
}
