#requires -Version 5.1
param([string]$Exe,[string]$ShotDir,[string]$WorkDir,[int]$Rounds=5)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')
if(Test-Path $WorkDir){throw 'Yeni test klasörü gerekli'}
. (Join-Path $PSScriptRoot 'AcceptLib.ps1') -Exe $Exe -ShotDir $ShotDir -WorkDir $WorkDir
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
public static class FocusCheck {
 [StructLayout(LayoutKind.Sequential)] struct GUI { public int size,flags; public IntPtr active,focus,capture,menu,move,caret; public int l,t,r,b; }
 [DllImport("user32.dll")] static extern bool GetGUIThreadInfo(uint tid,ref GUI g);
 [DllImport("user32.dll")] static extern bool IsChild(IntPtr p,IntPtr c);
 public static string State(IntPtr h){
  var g=new GUI(); g.size=Marshal.SizeOf(g);
  if(!GetGUIThreadInfo(0,ref g)||g.active!=h)return "inactive";
  return IsChild(h,g.focus)?"child":g.focus==h?"host":"none";
 }
}
'@
function Send-Natural([int]$code,[int[]]$mods=@()){
    if(-not [PraxPerf.Native]::SendKey($script:h,[uint16[]]$mods,[uint16]$code)){throw 'Uygulama etkin değil veya tuş iletilemedi'}
}
function Expect-State([scriptblock]$test,[string]$step){
    $sw=[Diagnostics.Stopwatch]::StartNew()
    do {
        if(& $test){return}
        Start-Sleep -Milliseconds 50
    }while($sw.ElapsedMilliseconds -lt 3000)
    throw $step
}
$panel="PraxByte'tan çıkmak istiyor musun?"
$failed=0
for($i=1;$i -le $Rounds;$i++){
    try {
        [void](Start-Px -Natural)
        if($i -eq 1){
            if(-not (WaitHas 'Takma ad')){throw 'Giriş'}
            foreach($c in 'Deneme'.ToCharArray()){
                if(-not [PraxPerf.Native]::SendUnicodeChar($script:h,$c)){throw 'Etkin değil'}
            }
            Send-Natural $VK.Enter
            Close-Welcome
        }elseif($i -le 3){
            (Find 'Deneme profilini aç*' 'invoke').P.Invoke()
        }
        if(-not (WaitHome)){throw 'Ana ekran'}
        $focused=[Windows.Automation.AutomationElement]::FocusedElement
        $homeFocus=$focused.Current.Name -eq 'PraxByte'
        $front=[PraxPerf.Native]::GetForegroundWindow() -eq $script:h
        Log "Tur $i etkin=$front baslikOdakta=$homeFocus native=$([FocusCheck]::State($script:h))"
        Send-Natural $VK.F11
        Expect-State {(WinState).baslik_cubugu} 'F11 pencere'
        Send-Natural $VK.F11
        Expect-State { $s=WinState; $s.ekrani_kaplar -and -not $s.baslik_cubugu } 'F11 tam ekran'
        Send-Natural $VK.Esc
        Expect-State {Has $panel} 'ESC aç'
        Send-Natural $VK.Esc
        Expect-State {-not (Has $panel)} 'ESC kapat'
        Send-Natural $VK.F4 @($VK.Alt)
        Expect-State {Has $panel} 'Alt+F4'
        Send-Natural $VK.Enter
        Expect-State {-not (Has $panel) -and -not $script:p.HasExited} 'Enter'
        if($i -eq 3){
            Press 'Profil: Deneme' 'expand'
            Send-Natural $VK.End
            Send-Natural $VK.Enter
            Expect-State {-not (Has 'Açılışta bu profille otomatik gir')} 'Otomatik giriş seçimi'
        }
        Send-Natural $VK.F4 @($VK.Alt)
        PressButton 'Uygulamadan çık'
        if(-not (Wait-Exit).kapandi){throw 'Kapanış'}
        Rec "Tur$i" $true
    }catch{Rec "Tur$i" $_.Exception.Message;Log "Son=$([FocusCheck]::State($script:h))";$failed++}
    finally{Cleanup}
}
$results | ConvertTo-Json |Set-Content (Join-Path $WorkDir 'odak.json') -Encoding UTF8
if($failed){exit 1}
