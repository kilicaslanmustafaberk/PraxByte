#requires -Version 5.1
# 0011 tanı: profil oluşturulduktan hemen sonra F11'in işlenip işlenmediğini ve
# o anda Windows odağının hangi Chromium penceresinde olduğunu kaydeder.
# Yalnız yeni geçici WorkDir kullanır; her turda yapay profil klasörünü siler.
param([string]$Exe, [string]$WorkDir, [int]$N = 4)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir $WorkDir -WorkDir $WorkDir
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class FocusCheck2 {
 [StructLayout(LayoutKind.Sequential)] struct GUI { public int size,flags; public IntPtr active,focus,capture,menu,move,caret; public int l,t,r,b; }
 [DllImport("user32.dll")] static extern bool GetGUIThreadInfo(uint tid,ref GUI g);
 [DllImport("user32.dll")] static extern bool IsChild(IntPtr p,IntPtr c);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h,System.Text.StringBuilder sb,int n);
 public static string FocusClass(){ var g=new GUI(); g.size=Marshal.SizeOf(g); if(!GetGUIThreadInfo(0,ref g))return "?"; var sb=new System.Text.StringBuilder(256); GetClassName(g.focus,sb,256); return sb.ToString(); }
 public static string State(IntPtr h){
  var g=new GUI(); g.size=Marshal.SizeOf(g);
  if(!GetGUIThreadInfo(0,ref g)||g.active!=h)return "inactive";
  return IsChild(h,g.focus)?"child":g.focus==h?"host":"none";
 }
}
'@
for ($i = 1; $i -le $N; $i++) {
  try {
    if (Test-Path $dataDir) { Remove-Item -Recurse -Force $dataDir }
    [void](Start-Px)
    [void][PraxPerf.Native]::ForceForeground($script:h)
    $cls = [FocusCheck2]::FocusClass()
    Key $VK.F11
    $ok = $false; $sw = [Diagnostics.Stopwatch]::StartNew()
    while ($sw.ElapsedMilliseconds -lt 3000) { if ((WinState).baslik_cubugu) { $ok = $true; break }; Start-Sleep -Milliseconds 50 }
    if ($ok) { "Tur $i tamam ms=$($sw.ElapsedMilliseconds) sinif=$cls" } else {
      $st = [FocusCheck2]::State($script:h)
      $fe = [Windows.Automation.AutomationElement]::FocusedElement
      $esc = $null; Key $VK.Esc; $esc = Has "PraxByte'tan çıkmak istiyor musun?"
      Key $VK.Esc
      Key $VK.F11; Start-Sleep -Milliseconds 500; $again = (WinState).baslik_cubugu
      "Tur $i HATA sinif=$cls sonra=$([FocusCheck2]::FocusClass()) native=$st odak='$($fe.Current.Name)' esc_calisti=$esc ikinci_F11=$again fg=$([PraxPerf.Native]::GetForegroundWindow() -eq $script:h)"
    }
  } catch { "Tur $i HATA " + $_.Exception.Message } finally { Cleanup }
}
