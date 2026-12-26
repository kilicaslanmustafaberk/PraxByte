# Görünür masaüstü testleri için gerçek klavye (0.9.6). Komutlar standart girişten satır satır gelir:
#   ONE | TUS <değiştirici,…|-> <sanal tuş> | YAZ <metin (JSON)> | BOYUT
#   EKRANLAR (sol,üst,sağ,alt,ölçek;…) | TASI <x,y,g,y> | FARE <geri|ileri> | TEKER <adım> | ONDEKI (süreç no)
#   YARDIMCIONE <yardımcı süreç no>
#   ALTTAB <yardımcı süreç no>  (yalnız uygulama ya da testin açtığı yardımcı pencere öndeyken)
# Yalnız verilen süreç öndeyken tuş gönderir. Son girdi bu betiğin değilse kullanıcı bilgisayarı kullanıyor
# demektir; betik "KULLANICI" yazıp durur ve başka tuş göndermez.
param([Parameter(Mandatory)][int]$SurecNo)
. (Join-Path $PSScriptRoot 'Izin.ps1')
$ErrorActionPreference = 'Stop'
[Console]::InputEncoding = [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$kok = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 (Join-Path $kok 'tools\performance\PerfNative.cs')) -Language CSharp
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class SonGirdi {
    [StructLayout(LayoutKind.Sequential)] struct L { public uint boy; public uint an; }
    [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref L l);
    public static uint An() { var l = new L { boy = 8 }; GetLastInputInfo(ref l); return l.an; }
}
'@
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class Pencere {
    [StructLayout(LayoutKind.Sequential)] public struct P { public int X, Y; }
    [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int g, int k, uint f);
    [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
    [DllImport("user32.dll")] public static extern bool GetCursorPos(out P p);
    [DllImport("user32.dll")] public static extern void mouse_event(uint f, int x, int y, int veri, UIntPtr ek);
    [DllImport("user32.dll")] public static extern void keybd_event(byte vk, byte tarama, uint f, UIntPtr ek);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr v);
    public static void Olcekli() { SetProcessDpiAwarenessContext(new IntPtr(-4)); }
    public static uint Sahip(IntPtr h) { uint p; GetWindowThreadProcessId(h, out p); return p; }
    // İmleç pencerenin ortasına gider, olay gönderilir ve imleç eski yerine döner.
    public static void Fare(int x, int y, uint olay, int veri) {
        P eski; GetCursorPos(out eski); SetCursorPos(x, y); System.Threading.Thread.Sleep(60);
        mouse_event(olay, 0, 0, veri, UIntPtr.Zero);
        if (olay == 0x80) mouse_event(0x100, 0, 0, veri, UIntPtr.Zero);
        System.Threading.Thread.Sleep(80); SetCursorPos(eski.X, eski.Y);
    }
    public static void AltTab() {
        keybd_event(0x12, 0, 0, UIntPtr.Zero); keybd_event(9, 0, 0, UIntPtr.Zero); System.Threading.Thread.Sleep(80);
        keybd_event(9, 0, 2, UIntPtr.Zero); System.Threading.Thread.Sleep(120); keybd_event(0x12, 0, 2, UIntPtr.Zero);
        System.Threading.Thread.Sleep(500);
    }
}
'@
[Pencere]::Olcekli()
$h = [PraxPerf.Native]::MainWindow($SurecNo)
function Orta { $r = New-Object PraxPerf.Native+RECT; [void][PraxPerf.Native]::GetWindowRect($h, [ref]$r); return @([int](($r.Left + $r.Right) / 2), [int](($r.Top + $r.Bottom) / 2)) }
function Onde { return [PraxPerf.Native]::GetForegroundWindow() -eq $h }
$son = [SonGirdi]::An()
[Console]::WriteLine('HAZIR')
while ($null -ne ($s = [Console]::ReadLine())) {
    if ([SonGirdi]::An() -ne $son) { [Console]::WriteLine('KULLANICI'); break }
    $p = $s -split ' ', 3
    $ok = switch ($p[0]) {
        'ONE' { [PraxPerf.Native]::ForceForeground($h) }
        'TUS' {
            [uint16[]]$d = @(if ($p[1] -ne '-') { $p[1] -split ',' })
            [PraxPerf.Native]::SendKey($h, $d, [uint16]$p[2])
        }
        'YAZ' {
            $tamam = $true
            foreach ($c in ($s.Substring(4) | ConvertFrom-Json).ToCharArray()) {
                if (-not [PraxPerf.Native]::SendUnicodeChar($h, $c)) { $tamam = $false; break }
                Start-Sleep -Milliseconds 15
            }
            $tamam
        }
        'EKRANLAR' { @([PraxPerf.Native]::Monitors() | ForEach-Object { "$($_.Left),$($_.Top),$($_.Right),$($_.Bottom),$($_.Dpi)" }) -join ';' }
        'TASI' { $k = $p[1] -split ',' | ForEach-Object { [int]$_ }; [Pencere]::SetWindowPos($h, [IntPtr]::Zero, $k[0], $k[1], $k[2], $k[3], 0x14) }
        'FARE' { if (Onde) { $o = Orta; [Pencere]::Fare($o[0], $o[1], 0x80, $(if ($p[1] -eq 'geri') { 1 } else { 2 })); $true } else { $false } }
        'TEKER' { if (Onde) { $o = Orta; [Pencere]::Fare($o[0], $o[1], 0x800, -120 * [int]$p[1]); $true } else { $false } }
        'YARDIMCIONE' { [PraxPerf.Native]::ForceForeground([PraxPerf.Native]::MainWindow([int]$p[1])) }
        'ONDEKI' { [Pencere]::Sahip([PraxPerf.Native]::GetForegroundWindow()) }
        'ALTTAB' { if ([Pencere]::Sahip([PraxPerf.Native]::GetForegroundWindow()) -in @([uint32]$SurecNo, [uint32]$p[1])) { [Pencere]::AltTab(); $true } else { $false } }
        'BOYUT' { $r = New-Object PraxPerf.Native+RECT; [void][PraxPerf.Native]::GetWindowRect($h, [ref]$r); "$($r.Left),$($r.Top),$($r.Right),$($r.Bottom)" }
    }
    Start-Sleep -Milliseconds 60
    $son = [SonGirdi]::An()
    [Console]::WriteLine("$ok")
}
