#requires -Version 5.1
# Yeni profil oluşturulunca klavye odağı uygulamada kalmalıdır: ESC karşılama penceresini kapatır. Sekiz yeni profil.
param([string]$Exe,[string]$ShotDir,[string]$WorkDir)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir
Add-Type -TypeDefinition @'
using System; using System.Text; using System.Runtime.InteropServices;
public static class FC {
 [StructLayout(LayoutKind.Sequential)] struct GUI { public int size,flags; public IntPtr active,focus,capture,menu,move,caret; public int l,t,r,b; }
 [DllImport("user32.dll")] static extern bool GetGUIThreadInfo(uint tid,ref GUI g);
 [DllImport("user32.dll")] static extern int GetClassName(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll")] static extern int GetWindowText(IntPtr h,StringBuilder s,int n);
 [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
 static string N(IntPtr h){var a=new StringBuilder(80);var b=new StringBuilder(80);GetClassName(h,a,80);GetWindowText(h,b,80);return h+":"+a+":"+(b.ToString()=="PraxByte"?"PraxByte":b.Length+"harf");}
 public static string S(IntPtr h){var g=new GUI(); g.size=Marshal.SizeOf(g); GetGUIThreadInfo(0,ref g); return "bizim="+h+" on="+N(GetForegroundWindow())+" odak="+N(g.focus);}
}
'@
function Fe { $f=[Windows.Automation.AutomationElement]::FocusedElement; return $f.Current.Name + '/' + $f.Current.ClassName }
for($i=1;$i -le 8;$i++){
 Remove-Item -Recurse -Force $dataDir,$settingsDir -ErrorAction SilentlyContinue; New-Item -ItemType Directory -Force $settingsDir | Out-Null
 [void](Start-Px -NoProfile)
 [void](WaitHas 'Takma ad' 3000); Start-Sleep -Milliseconds 500
 Log "T$i once $([FC]::S($h)) $(Fe)"
 TypeText 'Kabul'
 # Tek tur düğmeye UI Otomasyonu ile, çift tur gerçek Enter ile basar.
 if ($i % 2) { PressButton 'Profil oluştur' } else { [void][PraxPerf.Native]::SendKey($script:h,[uint16[]]@(),[uint16]$VK.Enter) }
 for($k=0;$k -lt 6;$k++){ Log "T$i sonra$k $([FC]::S($h)) $(Fe)"; Start-Sleep -Milliseconds 400 }
 Close-Welcome
 Rec "Tur $i ESC kapattı" (-not (Has 'Kendim keşfedeyim'))
 Log "T$i ESC'den sonra $([FC]::S($h)) $(Fe)"
 Cleanup
}
Exit-IfFailed
