#requires -Version 5.1
# Görünür testlerin bekçisi (0128). Bilgisayar bir süre boş kalınca verilen node komutunu başlatır; kullanıcı fareye ya
# da klavyeye dokunduğu anda testi ve testin açtığı uygulamayı kapatır. Testin kendi gönderdiği girişler Windows'ta
# "yapay" işaretlidir ve sayılmaz. Hangi tuşa basıldığı okunmaz ve saklanmaz; yalnız gerçek giriş olduğu bilinir.
# İzin vermez: görünür test izni yine calistir.mjs --izin ile verilir.
# Kullanım: powershell -File tools\test\gorunur-bekci.ps1 -Bosta 45 -EnCokBekle 600 -Komut 'tools/test/calistir.mjs masaustu --izin ...'
# Çıkış: testin kodu; 8 = bilgisayar boş kalmadı, 9 = kullanıcı döndü, 10 = süre doldu.
param([int]$Bosta = 45, [int]$EnCokBekle = 600, [int]$EnCokSure = 600, [Parameter(Mandatory = $true)][string]$Komut, [string]$Cikti)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object Text.UTF8Encoding $false
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.Threading;
public static class Bekci {
    delegate IntPtr Kanca(int kod, IntPtr w, IntPtr l);
    [DllImport("user32.dll", SetLastError = true)] static extern IntPtr SetWindowsHookEx(int tur, Kanca k, IntPtr modul, uint is_);
    [DllImport("user32.dll")] static extern IntPtr CallNextHookEx(IntPtr h, int kod, IntPtr w, IntPtr l);
    [DllImport("user32.dll")] static extern int GetMessage(out Ileti m, IntPtr h, uint a, uint b);
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern IntPtr GetModuleHandle(string ad);
    [StructLayout(LayoutKind.Sequential)] struct Ileti { public IntPtr h; public uint m; public IntPtr w, l; public uint t; public int x, y; }
    static Kanca fare, tus;
    static long son = Environment.TickCount;
    public static volatile bool Hazir;
    public static long BostaMs { get { return unchecked((uint)(Environment.TickCount - (int)Interlocked.Read(ref son))); } }
    static void Gercek() { Interlocked.Exchange(ref son, Environment.TickCount); }
    public static void Baslat() {
        var t = new Thread(() => {
            // MSLLHOOKSTRUCT.flags 12. bayttadır (bit 0 ve 1 yapay); KBDLLHOOKSTRUCT.flags 8. bayttadır (bit 1 ve 4 yapay).
            fare = (k, w, l) => { if (k >= 0 && (Marshal.ReadInt32(l, 12) & 3) == 0) Gercek(); return CallNextHookEx(IntPtr.Zero, k, w, l); };
            tus = (k, w, l) => { if (k >= 0 && (Marshal.ReadInt32(l, 8) & 0x12) == 0) Gercek(); return CallNextHookEx(IntPtr.Zero, k, w, l); };
            var m = GetModuleHandle(null);
            Hazir = SetWindowsHookEx(14, fare, m, 0) != IntPtr.Zero && SetWindowsHookEx(13, tus, m, 0) != IntPtr.Zero;
            Ileti i; while (GetMessage(out i, IntPtr.Zero, 0, 0) > 0) { }
        });
        t.IsBackground = true; t.Priority = ThreadPriority.AboveNormal; t.Start();
    }
}
'@
[Bekci]::Baslat()
Start-Sleep -Milliseconds 500
if (-not [Bekci]::Hazir) { 'ÇALIŞMADI  giriş bekçisi kurulamadı'; exit 8 }
$s = [Diagnostics.Stopwatch]::StartNew()
while ([Bekci]::BostaMs -lt $Bosta * 1000) {
    if ($s.Elapsed.TotalSeconds -gt $EnCokBekle) { "ÇALIŞMADI  bilgisayar $EnCokBekle saniye içinde $Bosta saniye boş kalmadı"; exit 8 }
    Start-Sleep -Milliseconds 250
}
"BAŞLADI  $(Get-Date -Format HH:mm:ss)"
if (-not $Cikti) { $Cikti = [IO.Path]::GetTempFileName() }
$p = Start-Process node -ArgumentList $Komut -PassThru -WindowStyle Hidden -RedirectStandardOutput $Cikti -RedirectStandardError "$Cikti.hata"
$null = $p.Handle
$s.Restart(); $neden = 0
while (-not $p.HasExited) {
    if ([Bekci]::BostaMs -lt 400) { $neden = 9; break }
    if ($s.Elapsed.TotalSeconds -gt $EnCokSure) { $neden = 10; break }
    Start-Sleep -Milliseconds 60
}
if ($neden) {
    # Yalnız bu betiğin başlattığı süreç ağacı kapatılır.
    & taskkill.exe /PID $p.Id /T /F | Out-Null
    if ($neden -eq 9) { "DURDURULDU  kullanıcı bilgisayarı kullanmaya başladı ($([int]$s.Elapsed.TotalSeconds). saniye)" } else { "DURDURULDU  $EnCokSure saniye doldu" }
    exit $neden
}
"BİTTİ  $([int]$s.Elapsed.TotalSeconds) sn, çıkış $($p.ExitCode)"
exit $p.ExitCode
