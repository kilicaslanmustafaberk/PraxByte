# Gizli test masaüstündeki Windows kaydetme penceresini doldurur ya da vazgeçer (Yol verilmezse).
# Yalnız verilen süreç kimliğine ait ve başlığı uyan pencereye ileti gönderir; tuş, fare ve pano kullanmaz.
# Kullanıcının etkin masaüstü (Default) hiç aranmaz.
param([Parameter(Mandatory)][int]$Surec, [Parameter(Mandatory)][string]$Baslik, [string]$Yol = '')
$ErrorActionPreference = 'Stop'
Add-Type @'
using System; using System.Collections.Generic; using System.Text; using System.Threading; using System.Runtime.InteropServices;
public static class Secici {
  delegate bool W(IntPtr h, IntPtr p);
  [UnmanagedFunctionPointer(CallingConvention.StdCall, CharSet=CharSet.Unicode)] delegate bool D(string ad, IntPtr p);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern bool EnumDesktopsW(IntPtr ist, D f, IntPtr p);
  [DllImport("user32.dll")] static extern IntPtr GetProcessWindowStation();
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern IntPtr OpenDesktopW(string ad, uint b, bool m, uint e);
  [DllImport("user32.dll")] static extern bool SetThreadDesktop(IntPtr d);
  [DllImport("user32.dll")] static extern bool EnumDesktopWindows(IntPtr d, W f, IntPtr p);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr h, W f, IntPtr p);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetClassNameW(IntPtr h, StringBuilder b, int n);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowTextW(IntPtr h, StringBuilder b, int n);
  [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern IntPtr GetParent(IntPtr h);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern IntPtr SendMessageTimeoutW(IntPtr h, uint m, IntPtr w, string l, uint f, uint ms, out IntPtr r);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern IntPtr SendMessageTimeoutW(IntPtr h, uint m, IntPtr w, StringBuilder l, uint f, uint ms, out IntPtr r);
  [DllImport("user32.dll")] static extern bool PostMessageW(IntPtr h, uint m, IntPtr w, IntPtr l);
  static string Sinif(IntPtr h) { var b = new StringBuilder(64); GetClassNameW(h, b, 64); return b.ToString(); }
  static string Ad(IntPtr h) { var b = new StringBuilder(256); GetWindowTextW(h, b, 256); return b.ToString(); }
  public static string Calis(uint surec, string baslik, string yol) {
    string sonuc = "Kaydetme penceresi bulunamadi.";
    var son = DateTime.UtcNow.AddSeconds(15);
    while (DateTime.UtcNow < son) {
      var adlar = new List<string>();
      EnumDesktopsW(GetProcessWindowStation(), (ad, p) => { if (ad != "Default" && ad != "Winlogon") adlar.Add(ad); return true; }, IntPtr.Zero);
      foreach (var ad in adlar) {
        bool bitti = false;
        var t = new Thread(() => {
          var d = OpenDesktopW(ad, 0, false, 0x10000000); // GENERIC_ALL: yalniz testin actigi masaustu
          if (d == IntPtr.Zero || !SetThreadDesktop(d)) return;
          IntPtr h = IntPtr.Zero;
          EnumDesktopWindows(d, (w, p) => { uint s; GetWindowThreadProcessId(w, out s); if (s == surec && IsWindowVisible(w) && Sinif(w) == "#32770" && Ad(w).StartsWith(baslik, StringComparison.Ordinal)) h = w; return true; }, IntPtr.Zero);
          if (h == IntPtr.Zero) return;
          bitti = true; Thread.Sleep(700); IntPtr r;
          if (yol.Length > 0) {
            IntPtr kutu = IntPtr.Zero;
            EnumChildWindows(h, (w, p) => { if (Sinif(w) == "Edit" && IsWindowVisible(w) && Sinif(GetParent(w)) == "ComboBox") { kutu = w; return false; } return true; }, IntPtr.Zero);
            if (kutu == IntPtr.Zero) { sonuc = "Dosya adi kutusu bulunamadi."; return; }
            SendMessageTimeoutW(kutu, 0x000C, IntPtr.Zero, yol, 2, 3000, out r);
            var b = new StringBuilder(1024); SendMessageTimeoutW(kutu, 0x000D, (IntPtr)1024, b, 2, 3000, out r);
            if (b.ToString() != yol) { sonuc = "Dosya adi yazilamadi."; return; }
          }
          PostMessageW(h, 0x0111, (IntPtr)(yol.Length > 0 ? 1 : 2), IntPtr.Zero);
          for (int i = 0; i < 80 && IsWindow(h); i++) Thread.Sleep(100);
          sonuc = IsWindow(h) ? "Kaydetme penceresi kapanmadi." : "";
        });
        t.Start(); t.Join();
        if (bitti) return sonuc;
      }
      Thread.Sleep(150);
    }
    return sonuc;
  }
}
'@
$s = [Secici]::Calis([uint32]$Surec, $Baslik, $Yol)
if ($s) { throw $s }
