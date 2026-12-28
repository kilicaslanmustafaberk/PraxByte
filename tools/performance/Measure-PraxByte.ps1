#requires -Version 5.1
<#
.SYNOPSIS
  PraxByte masaüstü uygulaması için isteğe bağlı, hafif performans ölçümü.

.DESCRIPTION
  Yalnız çalıştırıldığında ölçer; arka planda hizmet, sürücü veya kalıcı ayar bırakmaz.
  Uygulama sürecini ve ona bağlı WebView2 alt süreçlerini süreç ağacından bulur;
  başka uygulamaların WebView2 süreçlerini saymaz. Sonuçlar results/ klasörüne (Git dışı)
  CSV ve JSON olarak yazılır. Bellek değerleri MiB (1 MiB = 1.048.576 bayt) ve
  hedef karşılaştırması için MB (1 MB = 1.000.000 bayt) olarak verilir.

  Senaryolar:
    Reference   Uygulama kapalı sistem referansı
    Idle        Ön plan + arka plan + küçültülmüş (tek uygulama oturumu)
    Interaction Düğme, yeniden boyutlandırma, küçült/geri getir ve ardından sakinleşme
    StartStop   Kontrollü açılış ve kapanış turları, artık süreç denetimi
    All         Reference, Idle, Interaction ve StartStop sırayla
    Editor      Editör prototipi oturumu (-Editor none|monaco|codemirror): başlangıç ekranı,
                editör boşta, küçültülmüş, editör kapandıktan sonra, yazma ve uygulama içi senaryo
    Cycles      Beş editör turu, son dönüşte 120 sn izleme. -Rounds 1 tek kısa kontrol.
    ProfileQuick Yalnız aktif profil ana ekranı ve açık editör. Kısa karşılaştırma.
    EditorOpen  Temiz açılış turları: ilk ve ikinci editör açılışı, açık ve kapandıktan sonra bellek

  Editor ve EditorOpen her açılışta yalıtılmış, yeni bir WebView2 kullanıcı veri klasörü kullanır
  (WEBVIEW2_USER_DATA_FOLDER yalnız başlatılan süreç için verilir), böylece bir editörün önbelleği
  diğerini etkilemez. Editör klavyeyle açılır; boşta fazlarında UI Automation kullanılmaz.
  Tuşlar yalnız PraxByte penceresi ön plandayken gönderilir; değilse ölçüm durur.

  Not: Interaction ve StartStop, UI Automation kullanır. Bu, WebView2 içinde erişilebilirlik
  ağacını etkinleştirebilir; bu yüzden boşta ölçümleri UI Automation kullanılmadan yapılır.
  nvidia-smi çağrılmaz (ayrık ekran kartını uyandırabilir). GPU verisi Windows GPU sayaçlarından,
  ayrık kartın güç durumu PnP önbelleğinden okunur.

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File tools\performance\Measure-PraxByte.ps1 -Scenario All -Label taban
#>
[CmdletBinding()]
param(
    [ValidateSet('Reference', 'Idle', 'Interaction', 'StartStop', 'All', 'Editor', 'EditorOpen', 'ProfileQuick', 'Cycles')]
    [string]$Scenario = 'All',
    [ValidateSet('none', 'monaco', 'codemirror')]
    [string]$Editor = 'none',
    [int]$EditorIdleSec = 600,
    [int]$StartScreenSec = 180,
    [int]$SettleSec = 120,
    [int]$MinimizedSec = 60,
    [int]$WindowWidth = 1280,
    [int]$WindowHeight = 800,
    [string]$ExePath,
    [int]$DurationSec = 600,
    [int]$IntervalSec = 2,
    [int]$WarmupSec = 60,
    [int]$Rounds = 10,
    [string]$Label = 'olcum',
    [string]$OutDir
)
. (Join-Path $PSScriptRoot '..\test\Izin.ps1')

$ErrorActionPreference = 'Stop'
[Threading.Thread]::CurrentThread.CurrentCulture = [Globalization.CultureInfo]::InvariantCulture
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$repo = (Resolve-Path (Join-Path $here '..\..')).Path
if (-not $ExePath) { $ExePath = Join-Path $repo 'apps\desktop\src-tauri\target\release\praxbyte.exe' }
$ExePath = (Resolve-Path $ExePath).Path
if (-not $OutDir) { $OutDir = Join-Path $here 'results' }
$runDir = Join-Path $OutDir ((Get-Date -Format 'yyyyMMdd-HHmmss') + '-' + $Label)
# Uygulama sınama kipinde ayar, veri ve WebView2 klasörünü yalnız işaretli bir alanda açar (0132, 0133); işareti koruma.mjs koyar.
& node (Join-Path $PSScriptRoot '..\test\koruma.mjs') $runDir | Out-Null
if ($LASTEXITCODE) { throw "Sınama klasörü hazırlanamadı: $runDir" }

Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 (Join-Path $here 'PerfNative.cs')) -Language CSharp

$MiB = 1048576.0
$nCpu = [Environment]::ProcessorCount
$sampleRows = New-Object System.Collections.Generic.List[object]
$procRows = New-Object System.Collections.Generic.List[object]
$summary = [ordered]@{}
$roleCache = @{}

function Write-Step([string]$text) { Write-Output ('[{0}] {1}' -f (Get-Date -Format 'HH:mm:ss'), $text) }
function Rnd([double]$v, [int]$d = 2) { [math]::Round($v, $d) }

# --- Ortam bilgisi ---------------------------------------------------------
$adapters = @{}
foreach ($k in Get-ChildItem 'HKLM:\SOFTWARE\Microsoft\DirectX' -ErrorAction SilentlyContinue) {
    $v = Get-ItemProperty $k.PSPath
    if ($v.Description -and $v.AdapterLuid) {
        $low = ([uint64]$v.AdapterLuid) -band 0xFFFFFFFF
        $cls = 'diger'
        if ($v.Description -match 'NVIDIA|GeForce|Radeon RX') { $cls = 'dgpu' } elseif ($v.Description -match 'Intel|UHD|Iris') { $cls = 'igpu' }
        $adapters[('{0:X8}' -f $low)] = $cls
    }
}
$gpuDevices = @{}
foreach ($d in Get-PnpDevice -Class Display -PresentOnly -ErrorAction SilentlyContinue) {
    if ($d.FriendlyName -match 'NVIDIA|GeForce') { $gpuDevices['dgpu'] = $d.InstanceId }
    elseif ($d.FriendlyName -match 'Intel') { $gpuDevices['igpu'] = $d.InstanceId }
}

function Get-DgpuState {
    if (-not $gpuDevices.ContainsKey('dgpu')) { return 'yok' }
    $s = [PraxPerf.Native]::DevicePowerState($gpuDevices['dgpu'])
    if ($s -ge 1 -and $s -le 4) { return 'D' + ($s - 1) }
    return 'bilinmiyor'
}

function Get-Conditions {
    $ps = New-Object PraxPerf.Native+SYSTEM_POWER_STATUS
    [void][PraxPerf.Native]::GetSystemPowerStatus([ref]$ps)
    $scheme = (powercfg /getactivescheme) -join ' '
    $os = Get-CimInstance Win32_OperatingSystem
    $wv = (Get-ItemProperty 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}' -ErrorAction SilentlyContinue).pv
    $mons = foreach ($m in [PraxPerf.Native]::Monitors()) {
        [ordered]@{ aygit = $m.Device; cozunurluk = "$($m.Width)x$($m.Height)"; olcek_yuzde = [int][math]::Round($m.Dpi / 96.0 * 100); birincil = $m.Primary }
    }
    $vc = foreach ($c in Get-CimInstance Win32_VideoController) { [ordered]@{ ad = $c.Name; yenileme_hz = $c.CurrentRefreshRate; cozunurluk = "$($c.CurrentHorizontalResolution)x$($c.CurrentVerticalResolution)" } }
    $busy = @(Get-Process -Name cargo, rustc, vite, esbuild -ErrorAction SilentlyContinue | ForEach-Object { $_.ProcessName })
    if (@(Get-NetTCPConnection -LocalPort 1420 -State Listen -ErrorAction SilentlyContinue).Count) { $busy += 'gelistirme-sunucusu:1420' }
    $exe = Get-Item $ExePath
    [ordered]@{
        zaman            = (Get-Date).ToString('s')
        windows          = "$($os.Caption) $($os.Version)"
        mantiksal_islemci = $nCpu
        webview2_surumu  = $wv
        exe              = [ordered]@{ yol = $ExePath.Replace($repo, '.'); boyut_bayt = $exe.Length; degisiklik = $exe.LastWriteTime.ToString('s'); sha256 = (Get-FileHash $ExePath -Algorithm SHA256).Hash }
        guc_kaynagi      = $(if ($ps.ACLineStatus -eq 1) { 'priz' } elseif ($ps.ACLineStatus -eq 0) { 'pil' } else { 'bilinmiyor' })
        pil_yuzde        = $ps.BatteryLifePercent
        pil_tasarrufu    = ($ps.SystemStatusFlag -eq 1)
        guc_plani        = $scheme
        ekranlar         = @($mons)
        ekran_kartlari   = @($vc)
        dgpu_guc_durumu  = Get-DgpuState
        ayni_anda_calisan_derleme_araclari = $busy
        diger_webview2_surec_sayisi = @(Get-Process msedgewebview2 -ErrorAction SilentlyContinue).Count
    }
}

# --- Yardımcı ölçüm kaynakları -------------------------------------------
function Get-GpuRaw {
    $h = @{}
    foreach ($e in Get-CimInstance Win32_PerfRawData_GPUPerformanceCounters_GPUEngine) { $h[$e.Name] = [uint64]$e.RunningTime }
    return $h
}

function Get-GpuUsage($prev, $cur, [double]$elapsed100ns, $pidSet) {
    $our = @{}; $sys = @{}
    foreach ($k in $cur.Keys) {
        if (-not $prev.ContainsKey($k)) { continue }
        if ($cur[$k] -le $prev[$k]) { continue }
        if ($k -notmatch '^pid_(\d+)_luid_0x[0-9A-Fa-f]+_0x([0-9A-Fa-f]+)_phys_(\d+)_eng_(\d+)') { continue }
        $procId = [int]$Matches[1]
        $luid = $Matches[2].ToUpper().PadLeft(8, '0')
        $eng = $luid + '|' + $Matches[3] + '|' + $Matches[4]
        $u = [double]($cur[$k] - $prev[$k]) / $elapsed100ns * 100.0
        if ($sys.ContainsKey($eng)) { $sys[$eng] += $u } else { $sys[$eng] = $u }
        if ($pidSet.Contains($procId)) { if ($our.ContainsKey($eng)) { $our[$eng] += $u } else { $our[$eng] = $u } }
    }
    $r = @{ our_igpu = 0.0; our_dgpu = 0.0; sys_igpu = 0.0; sys_dgpu = 0.0 }
    foreach ($pair in @(@('our', $our), @('sys', $sys))) {
        foreach ($eng in $pair[1].Keys) {
            $cls = $adapters[$eng.Split('|')[0]]
            if ($cls -ne 'igpu' -and $cls -ne 'dgpu') { continue }
            $key = $pair[0] + '_' + $cls
            $val = [math]::Min(100.0, $pair[1][$eng])
            if ($val -gt $r[$key]) { $r[$key] = $val }
        }
    }
    return $r
}

function Get-GpuMemory($pidSet) {
    $r = @{ ded_igpu = 0.0; ded_dgpu = 0.0; shared = 0.0 }
    if ($pidSet.Count -eq 0) { return $r }
    foreach ($m in Get-CimInstance Win32_PerfRawData_GPUPerformanceCounters_GPUProcessMemory) {
        if ($m.Name -notmatch '^pid_(\d+)_luid_0x[0-9A-Fa-f]+_0x([0-9A-Fa-f]+)') { continue }
        if (-not $pidSet.Contains([int]$Matches[1])) { continue }
        $cls = $adapters[$Matches[2].ToUpper().PadLeft(8, '0')]
        if ($cls -eq 'dgpu') { $r.ded_dgpu += $m.DedicatedUsage } elseif ($cls -eq 'igpu') { $r.ded_igpu += $m.DedicatedUsage }
        $r.shared += $m.SharedUsage
    }
    return $r
}

function Get-Energy {
    $h = @{}
    foreach ($e in Get-CimInstance Win32_PerfRawData_PowerMeterCounter_EnergyMeter -ErrorAction SilentlyContinue) { $h[$e.Name] = [double]$e.Energy }
    return $h
}

function Get-TempC {
    $t = @(Get-CimInstance Win32_PerfRawData_Counters_ThermalZoneInformation -ErrorAction SilentlyContinue | ForEach-Object { [double]$_.Temperature })
    if ($t.Count -eq 0) { return $null }
    return (Rnd (($t | Measure-Object -Maximum).Maximum - 273.15) 1)
}

function Get-Battery {
    $b = Get-CimInstance -Namespace root/wmi -ClassName BatteryStatus -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $b) { return @{ online = $null; discharge_mw = $null } }
    return @{ online = [bool]$b.PowerOnline; discharge_mw = [double]$b.DischargeRate }
}

# WmiPrvSE süreçleri çoğu zaman yönetici yetkisi ister; okunamazsa değer boş (ölçülemedi) kalır.
function Get-WmiCpuTicks {
    $t = @(Get-Process WmiPrvSE -ErrorAction SilentlyContinue | ForEach-Object { $_.TotalProcessorTime } | Where-Object { $null -ne $_ })
    if ($t.Count -eq 0) { return $null }
    return [long](($t | ForEach-Object { $_.Ticks } | Measure-Object -Sum).Sum)
}

function Get-AvailMiB([int]$n = 8) {
    $v = for ($k = 0; $k -lt $n; $k++) { [PraxPerf.Native]::AvailablePhysical() / $MiB; Start-Sleep -Milliseconds 250 }
    return ($v | Measure-Object -Average).Average
}

# Pencereyi kullanıcının küçült düğmesi gibi WM_SYSCOMMAND/SC_MINIMIZE ile küçültür ve doğrular.
function Set-Minimized([IntPtr]$h) {
    for ($k = 0; $k -lt 3; $k++) {
        [void][PraxPerf.Native]::PostMessageW($h, 0x0112, [IntPtr]0xF020, [IntPtr]::Zero)
        Start-Sleep -Seconds 2
        if ([PraxPerf.Native]::IsIconic($h)) { return $true }
    }
    return $false
}

function Get-Role([int]$procId, [string]$name) {
    if ($roleCache.ContainsKey($procId)) { return $roleCache[$procId] }
    $role = 'diger'
    if ($name -match '^praxbyte') { $role = 'uygulama' }
    elseif ($name -match 'msedgewebview2') {
        $cl = (Get-CimInstance Win32_Process -Filter "ProcessId=$procId" -ErrorAction SilentlyContinue).CommandLine
        if (-not $cl) { $role = 'webview2-bilinmiyor' }
        elseif ($cl -notmatch '--type=') { $role = 'webview2-tarayici' }
        elseif ($cl -match '--type=renderer') { $role = 'webview2-olusturucu' }
        elseif ($cl -match '--type=gpu-process') { $role = 'webview2-gpu' }
        elseif ($cl -match '--type=crashpad-handler') { $role = 'webview2-crashpad' }
        elseif ($cl -match '--utility-sub-type=([\w\.]+)') { $role = 'webview2-yardimci:' + ($Matches[1] -replace '\.mojom\.', '/' -replace 'Service$', '') }
        else { $role = 'webview2-diger' }
    }
    $roleCache[$procId] = $role
    return $role
}

function Get-Stats($values, [int]$d = 2) {
    $a = @($values | Where-Object { $null -ne $_ } | ForEach-Object { [double]$_ })
    if ($a.Count -eq 0) { return $null }
    $s = $a | Sort-Object
    $avg = ($a | Measure-Object -Average).Average
    [ordered]@{ ort = Rnd $avg $d; en_az = Rnd $s[0] $d; en_cok = Rnd $s[-1] $d; p95 = Rnd $s[[math]::Max(0, [math]::Ceiling(0.95 * $s.Count) - 1)] $d }
}

function Get-Slope($xs, $ys) {
    $n = $xs.Count
    if ($n -lt 3) { return $null }
    $mx = ($xs | Measure-Object -Average).Average; $my = ($ys | Measure-Object -Average).Average
    $num = 0.0; $den = 0.0
    for ($i = 0; $i -lt $n; $i++) { $num += ($xs[$i] - $mx) * ($ys[$i] - $my); $den += ($xs[$i] - $mx) * ($xs[$i] - $mx) }
    if ($den -eq 0) { return $null }
    return $num / $den
}

# --- Örnekleme döngüsü ----------------------------------------------------
function Measure-Phase {
    param([string]$Phase, [int]$RootPid, [int]$Seconds, [IntPtr]$Hwnd = [IntPtr]::Zero, [scriptblock]$OnSample)

    $first = $sampleRows.Count
    $firstProc = $procRows.Count
    $sw = [Diagnostics.Stopwatch]::StartNew()
    $prevSys = [PraxPerf.Native]::SystemTimes()
    $prevGpu = Get-GpuRaw
    $prevProc = @{}
    if ($RootPid) { foreach ($p in [PraxPerf.Native]::Tree($RootPid)) { $prevProc["$($p.Pid):$($p.CreateTime)"] = $p } }
    $prevSelf = (Get-Process -Id $PID).TotalProcessorTime.Ticks
    $prevWmi = Get-WmiCpuTicks
    $e0 = Get-Energy; $e0t = 0.0
    $slow = @{ temp = (Get-TempC); bat = (Get-Battery) }
    $lastT = 0.0; $i = 0
    $ePoints = New-Object System.Collections.Generic.List[double]
    $net = @{}
    $next = $IntervalSec

    while ($sw.Elapsed.TotalSeconds -lt $Seconds) {
        $wait = $next - $sw.Elapsed.TotalSeconds
        if ($wait -gt 0) { Start-Sleep -Milliseconds ([int]($wait * 1000)) }
        $next += $IntervalSec
        $i++
        if ($OnSample) { & $OnSample $i }

        $t = $sw.Elapsed.TotalSeconds; $dt = $t - $lastT; $lastT = $t
        $procs = @()
        if ($RootPid) { $procs = @([PraxPerf.Native]::Tree($RootPid)) }
        $pidSet = New-Object 'System.Collections.Generic.HashSet[int]'
        foreach ($p in $procs) { [void]$pidSet.Add($p.Pid) }

        $sysNow = [PraxPerf.Native]::SystemTimes()
        $dIdle = $sysNow[0] - $prevSys[0]; $dTot = ($sysNow[1] - $prevSys[1]) + ($sysNow[2] - $prevSys[2])
        $sysCpu = 0.0; if ($dTot -gt 0) { $sysCpu = ($dTot - $dIdle) / $dTot * 100.0 }
        $prevSys = $sysNow

        $gpuNow = Get-GpuRaw
        $gpu = Get-GpuUsage $prevGpu $gpuNow ($dt * 1e7) $pidSet
        $prevGpu = $gpuNow
        $gmem = Get-GpuMemory $pidSet

        $cpu100ns = 0.0; $ws = 0.0; $pws = 0.0; $priv = 0.0; $thr = 0; $hnd = 0; $gdi = 0; $usr = 0; $rd = 0.0; $wr = 0.0; $ot = 0.0
        $curProc = @{}
        foreach ($p in $procs) {
            if (-not $p.Ok) { continue }
            $key = "$($p.Pid):$($p.CreateTime)"
            $curProc[$key] = $p
            $dc = [double]$p.CpuTime100ns; $dr = [double]$p.ReadBytes; $dw = [double]$p.WriteBytes; $do = [double]$p.OtherBytes
            if ($prevProc.ContainsKey($key)) {
                $q = $prevProc[$key]
                $dc -= $q.CpuTime100ns; $dr -= $q.ReadBytes; $dw -= $q.WriteBytes; $do -= $q.OtherBytes
            }
            $cpu100ns += $dc; $rd += $dr; $wr += $dw; $ot += $do
            $ws += $p.WorkingSet; $pws += $p.PrivateWorkingSet; $priv += $p.PrivateBytes
            $thr += $p.Threads; $hnd += $p.Handles; $gdi += $p.GdiObjects; $usr += $p.UserObjects
            $procRows.Add([pscustomobject][ordered]@{
                    faz = $Phase; t_sn = Rnd $t 1; pid = $p.Pid; rol = (Get-Role $p.Pid $p.Name)
                    cpu_tek_cekirdek_yuzde = Rnd ($dc / ($dt * 1e7) * 100.0) 3
                    calisma_kumesi_mib = Rnd ($p.WorkingSet / $MiB); ozel_calisma_kumesi_mib = Rnd ($p.PrivateWorkingSet / $MiB); private_bytes_mib = Rnd ($p.PrivateBytes / $MiB)
                    is_parcacigi = $p.Threads; handle = $p.Handles; gdi = $p.GdiObjects; user = $p.UserObjects
                })
        }
        $prevProc = $curProc

        $selfNow = (Get-Process -Id $PID)
        $selfCpu = ($selfNow.TotalProcessorTime.Ticks - $prevSelf) / ($dt * 1e7) * 100.0; $prevSelf = $selfNow.TotalProcessorTime.Ticks
        $wmiNow = Get-WmiCpuTicks; $wmiCpu = $null; if ($null -ne $wmiNow -and $null -ne $prevWmi) { $wmiCpu = ($wmiNow - $prevWmi) / ($dt * 1e7) * 100.0 }; $prevWmi = $wmiNow

        if ($RootPid -and ($i -eq 1 -or $i % 15 -eq 0)) {
            # PraxByte süreçlerine ait TCP bağlantıları ve UDP uç noktaları (yönetici yetkisi gerektirmez).
            foreach ($c in @(Get-NetTCPConnection -ErrorAction SilentlyContinue | Where-Object { $pidSet.Contains([int]$_.OwningProcess) })) { $net["tcp $($c.LocalAddress):$($c.LocalPort) -> $($c.RemoteAddress):$($c.RemotePort) $($c.State)"] = $true }
            foreach ($u in @(Get-NetUDPEndpoint -ErrorAction SilentlyContinue | Where-Object { $pidSet.Contains([int]$_.OwningProcess) })) { $net["udp $($u.LocalAddress):$($u.LocalPort)"] = $true }
        }
        if ($i % 5 -eq 0) {
            $slow.temp = Get-TempC; $slow.bat = Get-Battery
            $eNow = Get-Energy
            if ($eNow.ContainsKey('RAPL_Package0_PKG') -and $e0.ContainsKey('RAPL_Package0_PKG') -and ($t - $e0t) -gt 0) {
                $ePoints.Add(($eNow['RAPL_Package0_PKG'] - $e0['RAPL_Package0_PKG']) * 1e-12 * 3600.0 / ($t - $e0t))
            }
        }

        $fg = 0; $icon = $null
        if ($RootPid) {
            if ($pidSet.Contains([PraxPerf.Native]::ForegroundPid())) { $fg = 1 }
            if ($Hwnd -ne [IntPtr]::Zero) { $icon = [int][PraxPerf.Native]::IsIconic($Hwnd) }
        }

        $sampleRows.Add([pscustomobject][ordered]@{
                faz = $Phase; t_sn = Rnd $t 1; surec_sayisi = $procs.Count
                cpu_toplam_yuzde = Rnd ($cpu100ns / ($dt * 1e7 * $nCpu) * 100.0) 4
                cpu_tek_cekirdek_yuzde = Rnd ($cpu100ns / ($dt * 1e7) * 100.0) 3
                calisma_kumesi_mib = Rnd ($ws / $MiB); ozel_calisma_kumesi_mib = Rnd ($pws / $MiB); private_bytes_mib = Rnd ($priv / $MiB)
                is_parcacigi = $thr; handle = $hnd; gdi = $gdi; user = $usr
                okuma_b_sn = Rnd ($rd / $dt) 0; yazma_b_sn = Rnd ($wr / $dt) 0; diger_g_c_b_sn = Rnd ($ot / $dt) 0
                gpu_igpu_yuzde = Rnd $gpu.our_igpu 3; gpu_dgpu_yuzde = Rnd $gpu.our_dgpu 3
                gpu_ayrilmis_igpu_mib = Rnd ($gmem.ded_igpu / $MiB); gpu_ayrilmis_dgpu_mib = Rnd ($gmem.ded_dgpu / $MiB); gpu_paylasilan_mib = Rnd ($gmem.shared / $MiB)
                sistem_cpu_yuzde = Rnd $sysCpu 3; sistem_igpu_yuzde = Rnd $gpu.sys_igpu 3; sistem_dgpu_yuzde = Rnd $gpu.sys_dgpu 3
                dgpu_durumu = Get-DgpuState; sicaklik_c = $slow.temp; prizde = $slow.bat.online; desarj_mw = $slow.bat.discharge_mw
                on_planda = $fg; kucultulmus = $icon
                olcer_cpu_tek_cekirdek_yuzde = Rnd $selfCpu 3; olcer_calisma_kumesi_mib = Rnd ($selfNow.WorkingSet64 / $MiB); wmi_cpu_tek_cekirdek_yuzde = $(if ($null -ne $wmiCpu) { Rnd $wmiCpu 3 } else { $null })
            })
    }

    # Orantılı bellek (faz sonunda bir kez): paylaşılan sayfa, paylaşan süreç sayısına bölünür.
    $pssInfo = $null
    if ($RootPid) {
        $pt = 0.0; $pp = 0.0; $ps = 0.0; $byRole = [ordered]@{}; $failed = 0
        foreach ($p in [PraxPerf.Native]::Tree($RootPid)) {
            $v = [PraxPerf.Native]::Proportional($p.Pid)
            if ($null -eq $v) { $failed++; continue }
            $pp += $v[0]; $ps += $v[1]; $pt += $v[2]
            $byRole[(Get-Role $p.Pid $p.Name)] = Rnd ($v[2] / $MiB)
        }
        $pssInfo = [ordered]@{ orantili_toplam_mib = Rnd ($pt / $MiB); orantili_toplam_mb = Rnd ($pt / 1e6); ozel_sayfalar_mib = Rnd ($pp / $MiB); paylasilan_sayfalar_mib = Rnd ($ps / $MiB); okunamayan_surec = $failed; rol_bazinda_mib = $byRole; not = 'Üst sınır: Windows paylaşım sayısını en çok 7 verir.' }
    }

    # Faz özeti
    $rows = @(); for ($k = $first; $k -lt $sampleRows.Count; $k++) { $rows += $sampleRows[$k] }
    $prow = @(); for ($k = $firstProc; $k -lt $procRows.Count; $k++) { $prow += $procRows[$k] }
    $e1 = Get-Energy; $dur = $sw.Elapsed.TotalSeconds
    $energy = [ordered]@{}
    foreach ($n in @('RAPL_Package0_PKG', 'RAPL_Package0_PP0', 'RAPL_Package0_PP1')) {
        if ($e0.ContainsKey($n) -and $e1.ContainsKey($n)) { $energy[$n + '_ort_w'] = Rnd (($e1[$n] - $e0[$n]) * 1e-12 * 3600.0 / $dur) 3 }
    }
    if ($ePoints.Count -gt 0) { $energy['RAPL_Package0_PKG_10sn_aralik_en_cok_w'] = Rnd (($ePoints | Measure-Object -Maximum).Maximum) 3 }
    $hours = @($rows | ForEach-Object { $_.t_sn / 3600.0 })
    $roles = [ordered]@{}
    foreach ($g in ($prow | Group-Object rol, pid)) {
        $roles[$g.Name.Replace(', ', ' #')] = [ordered]@{
            cpu_tek_cekirdek_yuzde_ort = Rnd (($g.Group | Measure-Object cpu_tek_cekirdek_yuzde -Average).Average) 3
            calisma_kumesi_mib_ort = Rnd (($g.Group | Measure-Object calisma_kumesi_mib -Average).Average)
            ozel_calisma_kumesi_mib_ort = Rnd (($g.Group | Measure-Object ozel_calisma_kumesi_mib -Average).Average)
            private_bytes_mib_ort = Rnd (($g.Group | Measure-Object private_bytes_mib -Average).Average)
            is_parcacigi_en_cok = ($g.Group | Measure-Object is_parcacigi -Maximum).Maximum
            handle_en_cok = ($g.Group | Measure-Object handle -Maximum).Maximum
        }
    }
    $dStates = [ordered]@{}; foreach ($g in ($rows | Group-Object dgpu_durumu)) { $dStates[$g.Name] = $g.Count }
    $wsStats = Get-Stats ($rows | ForEach-Object { $_.calisma_kumesi_mib })
    $s = [ordered]@{
        sure_sn = Rnd $dur 1; ornek_sayisi = $rows.Count; ornek_araligi_sn = $IntervalSec
        on_plan_orani = $(if ($RootPid) { Rnd (($rows | Measure-Object on_planda -Average).Average) 3 } else { $null })
        kucultulmus_orani = $(if ($RootPid -and $Hwnd -ne [IntPtr]::Zero) { Rnd (($rows | Measure-Object kucultulmus -Average).Average) 3 } else { $null })
        surec_sayisi = Get-Stats ($rows | ForEach-Object { $_.surec_sayisi }) 0
        cpu_toplam_yuzde_24_mantiksal = Get-Stats ($rows | ForEach-Object { $_.cpu_toplam_yuzde }) 4
        cpu_tek_cekirdek_yuzde = Get-Stats ($rows | ForEach-Object { $_.cpu_tek_cekirdek_yuzde }) 3
        calisma_kumesi_mib = $wsStats
        calisma_kumesi_mb_ort = $(if ($wsStats) { Rnd ($wsStats.ort * $MiB / 1e6) } else { $null })
        ozel_calisma_kumesi_mib = Get-Stats ($rows | ForEach-Object { $_.ozel_calisma_kumesi_mib })
        private_bytes_mib = Get-Stats ($rows | ForEach-Object { $_.private_bytes_mib })
        private_bytes_egilimi_mib_saat = $(if ($RootPid) { $sl = Get-Slope $hours @($rows | ForEach-Object { $_.private_bytes_mib }); if ($null -ne $sl) { Rnd $sl } })
        calisma_kumesi_egilimi_mib_saat = $(if ($RootPid) { $sl = Get-Slope $hours @($rows | ForEach-Object { $_.calisma_kumesi_mib }); if ($null -ne $sl) { Rnd $sl } })
        is_parcacigi = Get-Stats ($rows | ForEach-Object { $_.is_parcacigi }) 0
        handle = Get-Stats ($rows | ForEach-Object { $_.handle }) 0
        gdi_user = [ordered]@{ gdi_en_cok = ($rows | Measure-Object gdi -Maximum).Maximum; user_en_cok = ($rows | Measure-Object user -Maximum).Maximum }
        g_c_toplam_bayt = [ordered]@{ okuma = [long](($rows | ForEach-Object { $_.okuma_b_sn * $IntervalSec } | Measure-Object -Sum).Sum); yazma = [long](($rows | ForEach-Object { $_.yazma_b_sn * $IntervalSec } | Measure-Object -Sum).Sum); diger = [long](($rows | ForEach-Object { $_.diger_g_c_b_sn * $IntervalSec } | Measure-Object -Sum).Sum) }
        gpu_praxbyte_igpu_yuzde = Get-Stats ($rows | ForEach-Object { $_.gpu_igpu_yuzde }) 3
        gpu_praxbyte_dgpu_yuzde = Get-Stats ($rows | ForEach-Object { $_.gpu_dgpu_yuzde }) 3
        gpu_praxbyte_ayrilmis_igpu_mib = Get-Stats ($rows | ForEach-Object { $_.gpu_ayrilmis_igpu_mib })
        gpu_praxbyte_ayrilmis_dgpu_mib = Get-Stats ($rows | ForEach-Object { $_.gpu_ayrilmis_dgpu_mib })
        gpu_praxbyte_paylasilan_mib = Get-Stats ($rows | ForEach-Object { $_.gpu_paylasilan_mib })
        sistem_cpu_yuzde = Get-Stats ($rows | ForEach-Object { $_.sistem_cpu_yuzde }) 3
        sistem_igpu_yuzde = Get-Stats ($rows | ForEach-Object { $_.sistem_igpu_yuzde }) 3
        sistem_dgpu_yuzde = Get-Stats ($rows | ForEach-Object { $_.sistem_dgpu_yuzde }) 3
        dgpu_guc_durumu_ornek = $dStates
        enerji_rapl = $energy
        sicaklik_c_acpi = Get-Stats ($rows | ForEach-Object { $_.sicaklik_c }) 1
        desarj_mw = Get-Stats ($rows | ForEach-Object { $_.desarj_mw }) 0
        olcum_yuku = [ordered]@{
            olcer_cpu_tek_cekirdek_yuzde_ort = Rnd (($rows | Measure-Object olcer_cpu_tek_cekirdek_yuzde -Average).Average) 3
            olcer_calisma_kumesi_mib_ort = Rnd (($rows | Measure-Object olcer_calisma_kumesi_mib -Average).Average)
            wmi_cpu_tek_cekirdek_yuzde_ort_ust_sinir = $(Get-Stats ($rows | ForEach-Object { $_.wmi_cpu_tek_cekirdek_yuzde }) 3)
        }
        orantili_bellek = $pssInfo
        ag_uc_noktalari = $(if ($RootPid) { @($net.Keys | Sort-Object) } else { $null })
        surec_dagilimi = $roles
    }
    $summary[$Phase] = $s
    $line = "{0}: CPU ort %{1} (24 mantıksal), çalışma kümesi ort {2} MiB, özel ç.k. ort {3} MiB, private {4} MiB, süreç {5}" -f $Phase, $s.cpu_toplam_yuzde_24_mantiksal.ort, $(if ($s.calisma_kumesi_mib) { $s.calisma_kumesi_mib.ort } else { '-' }), $(if ($s.ozel_calisma_kumesi_mib) { $s.ozel_calisma_kumesi_mib.ort } else { '-' }), $(if ($s.private_bytes_mib) { $s.private_bytes_mib.ort } else { '-' }), $s.surec_sayisi.en_cok
    if (-not $RootPid) { $line = "{0}: sistem CPU ort %{1}, paket {2} W, dGPU {3}" -f $Phase, $s.sistem_cpu_yuzde.ort, $energy['RAPL_Package0_PKG_ort_w'], (($dStates.Keys) -join '/') }
    Write-Step $line
}

# --- Uygulama yaşam döngüsü ----------------------------------------------
# Ölçüm, kullanıcının gerçek ayar dosyasına dokunmaz: her çalıştırma kendi ayar klasörünü kullanır.
# Pencere normal modda açılır (ölçülen boyut sabit kalsın) ve -Editor ile seçilen editör kullanılır.
$settingsDir = Join-Path $runDir 'ayarlar'
New-Item -ItemType Directory -Force -Path $settingsDir | Out-Null
$editorKind = 'codemirror'; if ($Editor -eq 'monaco') { $editorKind = 'monaco' }
$settingsJson = '{"version":1,"window":{"startMode":"normal","monitor":"primary"},"editor":{"kind":"' + $editorKind + '"}}'
[IO.File]::WriteAllText((Join-Path $settingsDir 'ayarlar.json'), $settingsJson, (New-Object Text.UTF8Encoding $false))
# Tanılama sekmesi yalnız ölçüm modunda vardır; başlangıç ekranı senaryoları ürün davranışıyla ölçülür.
$measurementMode = $Scenario -in 'Editor', 'EditorOpen', 'Cycles'

function Start-App([string]$UserDataDir) {
    $sw = [Diagnostics.Stopwatch]::StartNew()
    # Ortam değişkenleri yalnız başlatılan süreç için verilir ve hemen kaldırılır.
    if (-not $UserDataDir) { $UserDataDir = Join-Path $runDir 'webview2-oturum' }
    if ($UserDataDir) { $env:WEBVIEW2_USER_DATA_FOLDER = $UserDataDir }
    # Sınama kipi (0132): uygulama işaretsiz klasörü ve gerçek depoları açmaz. Klasörü önce tools/test/koruma.mjs hazırlar.
    $env:PRAXBYTE_SINAMA = '1'
    $env:PRAXBYTE_AYAR_KLASORU = $settingsDir
    # 0.6C.2: profil verisi çalıştırma klasöründe; kullanıcının profillerine dokunulmaz.
    $env:PRAXBYTE_VERI_KLASORU = Join-Path $settingsDir 'veri'
    if ($measurementMode) { $env:PRAXBYTE_OLCUM = '1' }
    try { $p = Start-Process -FilePath $ExePath -PassThru }
    finally {
        if ($UserDataDir) { Remove-Item Env:\WEBVIEW2_USER_DATA_FOLDER -ErrorAction SilentlyContinue }
        Remove-Item Env:\PRAXBYTE_AYAR_KLASORU -ErrorAction SilentlyContinue
        Remove-Item Env:\PRAXBYTE_VERI_KLASORU -ErrorAction SilentlyContinue
        Remove-Item Env:\PRAXBYTE_OLCUM -ErrorAction SilentlyContinue
    }
    $null = $p.Handle
    $h = [IntPtr]::Zero
    while ($h -eq [IntPtr]::Zero -and $sw.ElapsedMilliseconds -lt 20000) { Start-Sleep -Milliseconds 10; $h = [PraxPerf.Native]::MainWindow($p.Id) }
    if ($h -eq [IntPtr]::Zero) { throw 'PraxByte penceresi 20 saniyede görünmedi.' }
    return @{ Process = $p; Hwnd = $h; WindowMs = $sw.ElapsedMilliseconds; Watch = $sw }
}

function Get-KnownPids([int]$rootPid, $known) {
    foreach ($p in [PraxPerf.Native]::Tree($rootPid)) { if ($p.Ok) { $known["$($p.Pid)"] = $p.CreateTime } }
}

function Stop-App($app, $known) {
    Get-KnownPids $app.Process.Id $known
    # 0.6B.1: kapatma isteği önce çıkış panelini açar (K26). Panel klavyeyle onaylanır:
    # Devam et → Ayarlar → Masaüstüne dön → Uygulamadan çık. Kaydedilmemiş kod varsa ikinci adımda
    # Vazgeç → Kaydetmeden çık. Süre son onaydan itibaren ölçülür.
    [void][PraxPerf.Native]::PostMessageW($app.Hwnd, 0x0010, [IntPtr]::Zero, [IntPtr]::Zero)
    Start-Sleep -Milliseconds 1500
    $confirmed = $false
    try {
        Assert-Foreground $app
        for ($k = 0; $k -lt 3; $k++) { Send-AppKey $app $VK.Tab; Start-Sleep -Milliseconds 200 }
        Send-AppKey $app $VK.Enter
        $sw = [Diagnostics.Stopwatch]::StartNew()
        Start-Sleep -Milliseconds 800
        if (-not $app.Process.HasExited) {
            Send-AppKey $app $VK.Tab; Start-Sleep -Milliseconds 200
            Send-AppKey $app $VK.Enter
            $sw = [Diagnostics.Stopwatch]::StartNew()
        }
        $confirmed = $true
    }
    catch { $sw = [Diagnostics.Stopwatch]::StartNew() }
    $mainMs = $null; $allMs = $null
    $pids = [int[]]@($known.Keys | ForEach-Object { [int]$_ }); $cts = [long[]]@($known.Keys | ForEach-Object { $known[$_] })
    while ($sw.ElapsedMilliseconds -lt 20000) {
        if ($null -eq $mainMs -and $app.Process.HasExited) { $mainMs = $sw.ElapsedMilliseconds }
        if ([PraxPerf.Native]::Alive($pids, $cts).Count -eq 0) { $allMs = $sw.ElapsedMilliseconds; if ($null -eq $mainMs) { $mainMs = $allMs }; break }
        Start-Sleep -Milliseconds 20
    }
    Start-Sleep -Seconds 3
    $left = @([PraxPerf.Native]::Alive($pids, $cts))
    # Kapanış sırasında oluşmuş olabilecek alt süreçler
    $orphans = @([PraxPerf.Native]::Snapshot() | Where-Object { $known.ContainsKey("$($_.ParentPid)") -and -not $known.ContainsKey("$($_.Pid)") -and $_.Name -match 'msedgewebview2|praxbyte' })
    $residual = $left.Count + $orphans.Count
    if ($residual -gt 0) {
        # Yalnız bu ölçümün başlattığı PraxByte ağacındaki artıklar, sonraki turu bozmamak için kapatılır.
        foreach ($x in $left) { Stop-Process -Id $x -Force -ErrorAction SilentlyContinue }
        foreach ($o in $orphans) { Stop-Process -Id $o.Pid -Force -ErrorAction SilentlyContinue }
    }
    return @{ MainExitMs = $mainMs; AllExitMs = $allMs; Residual = $residual; Normal = ($app.Process.HasExited -and $app.Process.ExitCode -eq 0); PanelOnayi = $confirmed }
}

function Set-Foreground([IntPtr]$h) {
    [void][PraxPerf.Native]::ShowWindow($h, 9)
    if ([PraxPerf.Native]::SetForegroundWindow($h) -and [PraxPerf.Native]::GetForegroundWindow() -eq $h) { return $true }
    return [PraxPerf.Native]::ForceForeground($h)
}

function Assert-NoRunningApp {
    if (@(Get-Process -Name praxbyte -ErrorAction SilentlyContinue).Count -gt 0) { throw 'Çalışan bir PraxByte süreci var. Ölçüm başlamadı; açık uygulamayı kendiniz kapatıp tekrar deneyin.' }
}

# --- Editör prototipi ölçümü ------------------------------------------------
$VK = @{ Tab = 0x09; Enter = 0x0D; Escape = 0x1B; Ctrl = 0x11; Alt = 0x12; H = 0x48 }
$script:profileNo = 0
$script:activeApp = $null

function New-ProfileDir {
    $script:profileNo++
    $d = Join-Path $runDir ('webview2-profil-' + $script:profileNo)
    New-Item -ItemType Directory -Force -Path $d | Out-Null
    return $d
}

function Remove-ProfileDir([string]$dir) {
    for ($k = 0; $k -lt 10; $k++) {
        Remove-Item -Recurse -Force $dir -ErrorAction SilentlyContinue
        if (-not (Test-Path $dir)) { return }
        Start-Sleep -Milliseconds 500
    }
}

function Set-AppSize($app) {
    [void][PraxPerf.Native]::SetWindowPos($app.Hwnd, [IntPtr]::Zero, 0, 0, $WindowWidth, $WindowHeight, 0x0016)
    Start-Sleep -Milliseconds 500
    $r = New-Object PraxPerf.Native+RECT
    [void][PraxPerf.Native]::GetWindowRect($app.Hwnd, [ref]$r)
    return "$($r.Right - $r.Left)x$($r.Bottom - $r.Top)"
}

function Assert-Foreground($app) {
    for ($k = 0; $k -lt 5; $k++) {
        [void](Set-Foreground $app.Hwnd)
        Start-Sleep -Milliseconds 400
        if ([PraxPerf.Native]::GetForegroundWindow() -eq $app.Hwnd) { return }
    }
    throw 'PraxByte penceresi ön plana getirilemedi; klavye girişi gönderilmedi.'
}

function Send-AppKey($app, [int]$vk, [int[]]$mods = @()) {
    if (-not [PraxPerf.Native]::SendKey($app.Hwnd, [uint16[]]$mods, [uint16]$vk)) {
        throw 'PraxByte penceresi ön planda değil; tuş gönderilmedi ve ölçüm durduruldu.'
    }
}

# Ana başlıktan ilk sekme editörü açar veya son belgeye devam eder.
function Open-EditorByKeyboard($app, [string]$kind) {
    Assert-Foreground $app
    Send-AppKey $app $VK.Tab; Start-Sleep -Milliseconds 250
    Send-AppKey $app $VK.Enter
}

# Ctrl+Alt+H: ana ekrana dön (sayfa yeniden yüklenir, editör kodu bellekten bırakılır).
function Close-EditorByKeyboard($app) {
    Assert-Foreground $app
    Send-AppKey $app $VK.H @($VK.Ctrl, $VK.Alt)
}

function Get-TreeSnapshot([int]$rootPid) {
    $tree = @([PraxPerf.Native]::Tree($rootPid) | Where-Object { $_.Ok })
    $pt = 0.0; $failed = 0
    # Rol dökümü: hangi süreç türünün (oluşturucu, GPU, tarayıcı, uygulama) belleği tuttuğunu ayırır.
    $roles = [ordered]@{}
    foreach ($p in $tree) {
        $v = [PraxPerf.Native]::Proportional($p.Pid)
        if ($null -eq $v) { $failed++; continue }
        $pt += $v[2]
        $r = Get-Role $p.Pid $p.Name
        if (-not $roles.Contains($r)) { $roles[$r] = [ordered]@{ orantili_mib = 0.0; ozel_calisma_kumesi_mib = 0.0 } }
        $roles[$r].orantili_mib = Rnd ($roles[$r].orantili_mib + $v[2] / $MiB)
        $roles[$r].ozel_calisma_kumesi_mib = Rnd ($roles[$r].ozel_calisma_kumesi_mib + $p.PrivateWorkingSet / $MiB)
    }
    [ordered]@{
        surec_sayisi = $tree.Count
        orantili_mib = Rnd ($pt / $MiB)
        ozel_calisma_kumesi_mib = Rnd ((($tree | Measure-Object PrivateWorkingSet -Sum).Sum) / $MiB)
        calisma_kumesi_mib = Rnd ((($tree | Measure-Object WorkingSet -Sum).Sum) / $MiB)
        private_bytes_mib = Rnd ((($tree | Measure-Object PrivateBytes -Sum).Sum) / $MiB)
        is_parcacigi = ($tree | Measure-Object Threads -Sum).Sum
        orantili_okunamayan = $failed
        roller = $roles
    }
}

function Find-UiaElement($app, [string]$name, [bool]$editOnly = $false, [int]$timeoutMs = 15000) {
    $root = [Windows.Automation.AutomationElement]::FromHandle($app.Hwnd)
    $cond = New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::NameProperty, $name)
    if ($editOnly) {
        $edit = New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::ControlTypeProperty, [Windows.Automation.ControlType]::Edit)
        $cond = New-Object Windows.Automation.AndCondition($cond, $edit)
    }
    $sw = [Diagnostics.Stopwatch]::StartNew()
    while ($sw.ElapsedMilliseconds -lt $timeoutMs) {
        $e = $root.FindFirst([Windows.Automation.TreeScope]::Descendants, $cond)
        if ($e) { return $e }
        Start-Sleep -Milliseconds 200
    }
    throw "Arayüz öğesi bulunamadı: $name"
}

function Invoke-UiaElement($app, [string]$name) {
    $e = Find-UiaElement $app $name
    $pat = $null
    if ($e.TryGetCurrentPattern([Windows.Automation.InvokePattern]::Pattern, [ref]$pat)) { $pat.Invoke(); return }
    if ($e.TryGetCurrentPattern([Windows.Automation.SelectionItemPattern]::Pattern, [ref]$pat)) { $pat.Select(); return }
    throw "Arayüz öğesi çağrılamadı: $name"
}

function Read-UiaValue($app, [string]$name) {
    $e = Find-UiaElement $app $name $true
    return $e.GetCurrentPattern([Windows.Automation.ValuePattern]::Pattern).Current.Value
}

# Uygulama içi ölçüm sonucunu (Tanılama sekmesi) okur. UI Automation erişilebilirlik ağacını açar.
function Read-AppMeasurement($app) {
    Invoke-UiaElement $app 'Tanılama'
    Start-Sleep -Milliseconds 1500
    return (Read-UiaValue $app 'Ölçüm sonucu' | ConvertFrom-Json)
}

# 0.6C.15'ten beri yeni profil oluşturulunca kip (modal) karşılama penceresi açılır. showModal arka
# planı etkisiz (inert) yapar; Chromium etkisiz öğeleri erişilebilirlik ağacından çıkardığı için
# profil menüsü pencere kapanana kadar bulunamaz. Pencere görünen metinle değil, başlığının sabit
# kimliğiyle (AutomationId 'welcome') aranır ve ESC ile kapatılır. Pencere hiç açılmazsa profil
# menüsünün görünmesi yeterlidir.
function Close-WelcomeDialog($app, [string]$menuName, [int]$timeoutMs = 15000) {
    $root = [Windows.Automation.AutomationElement]::FromHandle($app.Hwnd)
    $welcome = New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::AutomationIdProperty, 'welcome')
    $menu = New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::NameProperty, $menuName)
    $sw = [Diagnostics.Stopwatch]::StartNew()
    while ($sw.ElapsedMilliseconds -lt $timeoutMs) {
        if ($root.FindFirst([Windows.Automation.TreeScope]::Descendants, $welcome)) {
            Assert-Foreground $app
            Send-AppKey $app $VK.Escape
            while ($sw.ElapsedMilliseconds -lt $timeoutMs) {
                Start-Sleep -Milliseconds 200
                if (-not $root.FindFirst([Windows.Automation.TreeScope]::Descendants, $welcome)) { return }
            }
            throw 'Karşılama penceresi kapanmadı.'
        }
        if ($root.FindFirst([Windows.Automation.TreeScope]::Descendants, $menu)) { return }
        Start-Sleep -Milliseconds 200
    }
    throw "Ne karşılama penceresi ne de profil menüsü göründü: $menuName"
}

# İlk oluşturma ve erişilebilirlik ağacı ölçüm sürecinin dışında kalır.
function Initialize-MeasurementProfile {
    Assert-NoRunningApp
    Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
    $dir = New-ProfileDir
    $app = Start-App $dir
    $script:activeApp = @{ App = $app; Dir = $dir }
    [void](Find-UiaElement $app 'Takma ad' $true)
    foreach ($c in 'Olcum'.ToCharArray()) {
        if (-not [PraxPerf.Native]::SendUnicodeChar($app.Hwnd, $c)) { throw 'Ölçüm profili yazılamadı.' }
    }
    Send-AppKey $app $VK.Enter
    Close-WelcomeDialog $app 'Profil: Olcum'
    $menu = Find-UiaElement $app 'Profil: Olcum'
    $menu.GetCurrentPattern([Windows.Automation.ExpandCollapsePattern]::Pattern).Expand()
    $item = Find-UiaElement $app 'Açılışta bu profille otomatik gir'
    Send-AppKey $app 0x23
    Send-AppKey $app $VK.Enter
    Start-Sleep -Milliseconds 900
    $stop = Stop-App $app @{}
    if (-not $stop.Normal -or $stop.Residual) {throw 'Ölçüm hazırlığı temiz kapanmadı.'}
    $script:activeApp = $null
    Remove-ProfileDir $dir
}

$conditions = Get-Conditions
$conditions['senaryo'] = $Scenario
$conditions['parametreler'] = [ordered]@{ sure_sn = $DurationSec; aralik_sn = $IntervalSec; isinma_sn = $WarmupSec; tur = $Rounds }
if ($conditions.ayni_anda_calisan_derleme_araclari.Count -gt 0) { Write-Step ('Uyarı: ölçüm sırasında derleme/geliştirme süreçleri çalışıyor: ' + ($conditions.ayni_anda_calisan_derleme_araclari -join ', ')) }
Write-Step ("Başladı: {0}, {1}, güç {2}, sonuçlar {3}" -f $Scenario, $Label, $conditions.guc_kaynagi, $runDir.Replace($repo, '.'))

$startStop = New-Object System.Collections.Generic.List[object]
$version = (Get-Item $ExePath).VersionInfo.ProductVersion

try {
    if ($Scenario -in 'Reference', 'All') {
        Assert-NoRunningApp
        Measure-Phase -Phase 'referans_uygulama_kapali' -RootPid 0 -Seconds $DurationSec
    }

    if ($Scenario -ne 'Reference') { Initialize-MeasurementProfile }

    if ($Scenario -eq 'Cycles') {
        if ($Editor -eq 'none') {throw 'Editör seçilmeli'}
        $dir = New-ProfileDir
        $app = Start-App $dir
        $script:activeApp = @{ App = $app; Dir = $dir }
        $count = if ($Rounds -eq 1) {1} else {5}
        function Record-Cycle([string]$phase) {
            $s = Get-TreeSnapshot $app.Process.Id
            $summary[$phase] = $s
            Write-Step "$phase $($s.orantili_mib) $($s.ozel_calisma_kumesi_mib) $($s.private_bytes_mib)"
            if ($s.orantili_okunamayan -or $s.surec_sayisi -lt 3) {throw 'Eksik süreç ölçümü'}
        }
        Start-Sleep -Seconds 5
        Record-Cycle 'ana'
        for ($r=1; $r -le $count; $r++) {
            Open-EditorByKeyboard $app $Editor
            Start-Sleep -Seconds 4
            Record-Cycle "editor_$r"
            Close-EditorByKeyboard $app
            $watch=[Diagnostics.Stopwatch]::StartNew()
            $times = if ($r -eq 5) {1,10,30,60,120} else {1,10}
            foreach ($sec in $times) {
                Start-Sleep -Milliseconds ([Math]::Max(0L,1000L*$sec-$watch.ElapsedMilliseconds))
                Record-Cycle "donus_${r}_$sec"
            }
        }
        # Doğrulama için ek açılış, ölçüm fazlarından sonra erişilebilirlik ağacını açar.
        Open-EditorByKeyboard $app $Editor
        $m=Read-AppMeasurement $app
        if ($m.editor -ne $Editor -or @($m.acilislar).Count -ne ($count+1)) {throw 'Editör geçişleri doğrulanamadı'}
        $summary['acilislar']=$m.acilislar
        $summary['isci']=$m.isci
        Write-Step ("Açılış ms " + ($m.acilislar.ms -join ',') + " işçi " + $m.isci.active)
        $summary['kapanis']=Stop-App $app @{}
        $script:activeApp=$null
        Remove-ProfileDir $dir
    }

    if ($Scenario -eq 'ProfileQuick') {
        $dir = New-ProfileDir
        $app = Start-App $dir
        $script:activeApp = @{ App = $app; Dir = $dir }
        Start-Sleep -Seconds $WarmupSec
        Assert-Foreground $app
        Measure-Phase -Phase 'profil_ana_sayfa' -RootPid $app.Process.Id -Seconds $DurationSec -Hwnd $app.Hwnd
        Open-EditorByKeyboard $app $editorKind
        Start-Sleep -Seconds $WarmupSec
        Measure-Phase -Phase 'profil_editor' -RootPid $app.Process.Id -Seconds $DurationSec -Hwnd $app.Hwnd
        [void](Find-UiaElement $app 'Profil: Olcum')
        $label = if ($editorKind -eq 'monaco') { 'Monaco Editor' } else { 'CodeMirror 6' }
        [void](Find-UiaElement $app "$label kod editörü")
        $summary['dogrulanan_editor'] = $label
        $summary['kapanis'] = Stop-App $app @{}
        $script:activeApp = $null
        Remove-ProfileDir $dir
    }

    if ($Scenario -in 'Idle', 'Interaction', 'All') {
        Assert-NoRunningApp
        $availBefore = Get-AvailMiB
        $app = Start-App
        $known = @{}
        $summary['oturum_acilis_pencere_ms'] = $app.WindowMs
        Start-Sleep -Seconds $WarmupSec
        $summary['oturum_kullanilabilir_bellek_dususu_mib'] = Rnd ($availBefore - (Get-AvailMiB))

        if ($Scenario -in 'Idle', 'All') {
            $fgOk = Set-Foreground $app.Hwnd
            $summary['on_plan_istegi_basarili'] = $fgOk
            Measure-Phase -Phase 'on_planda_bosta' -RootPid $app.Process.Id -Seconds $DurationSec -Hwnd $app.Hwnd

            $helperCmd = "Add-Type -AssemblyName System.Windows.Forms; `$f = New-Object System.Windows.Forms.Form; `$f.Text = 'PraxByte olcum odak penceresi'; `$f.Width = 420; `$f.Height = 160; `$f.StartPosition = 'CenterScreen'; [void]`$f.ShowDialog()"
            $helper = Start-Process powershell.exe -ArgumentList '-NoProfile', '-WindowStyle', 'Hidden', '-Command', $helperCmd -PassThru
            $hh = [IntPtr]::Zero; $hw = [Diagnostics.Stopwatch]::StartNew()
            while ($hh -eq [IntPtr]::Zero -and $hw.ElapsedMilliseconds -lt 15000) { Start-Sleep -Milliseconds 100; $hh = [PraxPerf.Native]::MainWindow($helper.Id) }
            if ($hh -ne [IntPtr]::Zero) { $summary['arka_plan_odak_istegi_basarili'] = [PraxPerf.Native]::SetForegroundWindow($hh) }
            Start-Sleep -Seconds 5
            # Pencere görünür ama odaksız olmalı; küçültülmüşse etkinleştirmeden geri getir.
            if ([PraxPerf.Native]::IsIconic($app.Hwnd)) { [void][PraxPerf.Native]::ShowWindow($app.Hwnd, 4); Start-Sleep -Seconds 2 }
            $summary['arka_plan_baslangic'] = [ordered]@{ kucultulmus = [PraxPerf.Native]::IsIconic($app.Hwnd); on_planda = ([PraxPerf.Native]::ForegroundPid() -eq $app.Process.Id) }
            Measure-Phase -Phase 'arka_planda_bosta' -RootPid $app.Process.Id -Seconds $DurationSec -Hwnd $app.Hwnd
            # Yardımcı tamamen kapanmadan küçültülürse Windows PraxByte'ı yeniden etkinleştirip geri açabiliyor.
            Stop-Process -Id $helper.Id -Force -ErrorAction SilentlyContinue
            Wait-Process -Id $helper.Id -Timeout 10 -ErrorAction SilentlyContinue
            Start-Sleep -Seconds 2
            $summary['kucultme_basarili'] = Set-Minimized $app.Hwnd
            Start-Sleep -Seconds 3
            Measure-Phase -Phase 'kucultulmus' -RootPid $app.Process.Id -Seconds $DurationSec -Hwnd $app.Hwnd
            [void][PraxPerf.Native]::ShowWindow($app.Hwnd, 9)
            Start-Sleep -Seconds 3
            $summary['donus_istegi_basarili'] = Set-Foreground $app.Hwnd
            Measure-Phase -Phase 'on_plana_donus' -RootPid $app.Process.Id -Seconds 30 -Hwnd $app.Hwnd
        }

        if ($Scenario -in 'Interaction', 'All') {
            Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
            [void](Set-Foreground $app.Hwnd)
            $uiaRoot = [Windows.Automation.AutomationElement]::FromHandle($app.Hwnd)
            $btnCond = New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::NameProperty, 'Sistemi kontrol et')
            $okCond = New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::NameProperty, 'Rust çekirdeği yanıt verdi. Bağlantı doğrulandı.')
            $script:clicks = 0; $script:clickOk = 0
            $sizes = @(@(880, 590), @(548, 690), @(1342, 941), @(700, 500), @(880, 590))
            $hook = {
                param($n)
                if ($n % 2 -eq 0) {
                    $b = $uiaRoot.FindFirst([Windows.Automation.TreeScope]::Descendants, $btnCond)
                    if ($b) { $b.GetCurrentPattern([Windows.Automation.InvokePattern]::Pattern).Invoke(); $script:clicks++ }
                    Start-Sleep -Milliseconds 300
                    if ($uiaRoot.FindFirst([Windows.Automation.TreeScope]::Descendants, $okCond)) { $script:clickOk++ }
                }
                if ($n % 3 -eq 0) { $sz = $sizes[($n / 3) % $sizes.Count]; [void][PraxPerf.Native]::SetWindowPos($app.Hwnd, [IntPtr]::Zero, 0, 0, $sz[0], $sz[1], 0x0016) }
                if ($n -eq 12 -or $n -eq 24) { [void][PraxPerf.Native]::ShowWindow($app.Hwnd, 6); Start-Sleep -Milliseconds 500; [void][PraxPerf.Native]::ShowWindow($app.Hwnd, 9) }
            }
            Measure-Phase -Phase 'etkilesim' -RootPid $app.Process.Id -Seconds 60 -Hwnd $app.Hwnd -OnSample $hook
            [void][PraxPerf.Native]::SetWindowPos($app.Hwnd, [IntPtr]::Zero, 0, 0, 880, 590, 0x0016)
            $summary['etkilesim_dugme'] = [ordered]@{ tiklama = $script:clicks; dogrulanan_yanit = $script:clickOk }
            Measure-Phase -Phase 'etkilesim_sonrasi_sakin' -RootPid $app.Process.Id -Seconds 120 -Hwnd $app.Hwnd
        }

        $known = @{}
        $stop = Stop-App $app $known
        $summary['oturum_kapanis'] = $stop
        Write-Step ("Oturum kapandı: ana süreç {0} ms, tüm süreçler {1} ms, artık {2}" -f $stop.MainExitMs, $stop.AllExitMs, $stop.Residual)
    }

    if ($Scenario -in 'StartStop', 'All') {
        Assert-NoRunningApp
        Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
        $verCond = New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::NameProperty, "v$version")
        $btnCond = New-Object Windows.Automation.PropertyCondition([Windows.Automation.AutomationElement]::NameProperty, 'Sistemi kontrol et')
        for ($r = 1; $r -le $Rounds; $r++) {
            $availBefore = Get-AvailMiB
            $app = Start-App
            $readyMs = $null
            $root = [Windows.Automation.AutomationElement]::FromHandle($app.Hwnd)
            while ($app.Watch.ElapsedMilliseconds -lt 20000) {
                $v = $root.FindFirst([Windows.Automation.TreeScope]::Descendants, $verCond)
                if ($v) {
                    $b = $root.FindFirst([Windows.Automation.TreeScope]::Descendants, $btnCond)
                    if ($b -and $b.Current.IsEnabled) { $readyMs = $app.Watch.ElapsedMilliseconds; break }
                }
                Start-Sleep -Milliseconds 25
            }
            $known = @{}
            for ($k = 0; $k -lt 20; $k++) { Get-KnownPids $app.Process.Id $known; Start-Sleep -Milliseconds 250 }
            $tree = @([PraxPerf.Native]::Tree($app.Process.Id))
            $availDrop = $availBefore - (Get-AvailMiB)
            $ws = ($tree | Measure-Object WorkingSet -Sum).Sum; $pr = ($tree | Measure-Object PrivateBytes -Sum).Sum; $pw = ($tree | Measure-Object PrivateWorkingSet -Sum).Sum
            $stop = Stop-App $app $known
            $startStop.Add([pscustomobject][ordered]@{
                    tur = $r; pencere_ms = $app.WindowMs; kullanilabilir_ms = $readyMs; surec_sayisi = $tree.Count
                    calisma_kumesi_mib_5sn = Rnd ($ws / $MiB); ozel_calisma_kumesi_mib_5sn = Rnd ($pw / $MiB); private_bytes_mib_5sn = Rnd ($pr / $MiB); kullanilabilir_bellek_dususu_mib = Rnd $availDrop
                    kapanis_ana_surec_ms = $stop.MainExitMs; kapanis_tum_surecler_ms = $stop.AllExitMs; artik_surec = $stop.Residual; normal_cikis = $stop.Normal
                })
            Start-Sleep -Seconds 3
        }
        $summary['acilis_kapanis'] = [ordered]@{
            tur = $startStop.Count
            pencere_ms = Get-Stats ($startStop | ForEach-Object { $_.pencere_ms }) 0
            kullanilabilir_ms = Get-Stats ($startStop | ForEach-Object { $_.kullanilabilir_ms }) 0
            kapanis_tum_surecler_ms = Get-Stats ($startStop | ForEach-Object { $_.kapanis_tum_surecler_ms }) 0
            artik_surec_toplam = ($startStop | Measure-Object artik_surec -Sum).Sum
            normal_cikis_sayisi = @($startStop | Where-Object { $_.normal_cikis }).Count
            calisma_kumesi_mib_5sn = Get-Stats ($startStop | ForEach-Object { $_.calisma_kumesi_mib_5sn })
            private_bytes_mib_5sn = Get-Stats ($startStop | ForEach-Object { $_.private_bytes_mib_5sn })
            kullanilabilir_bellek_dususu_mib = Get-Stats ($startStop | ForEach-Object { $_.kullanilabilir_bellek_dususu_mib })
        }
        $a = $summary['acilis_kapanis']
        Write-Step ("Açılış/kapanış: {0} tur, kullanılabilir ekran ortanca~ort {1} ms (en çok {2}), kapanış ort {3} ms, artık süreç {4}" -f $a.tur, $a.kullanilabilir_ms.ort, $a.kullanilabilir_ms.en_cok, $a.kapanis_tum_surecler_ms.ort, $a.artik_surec_toplam)
    }

    if ($Scenario -eq 'Editor') {
        Assert-NoRunningApp
        $udfDir = New-ProfileDir
        $app = Start-App $udfDir
        $script:activeApp = @{ App = $app; Dir = $udfDir }
        $summary['editor'] = $Editor
        $summary['oturum_acilis_pencere_ms'] = $app.WindowMs
        # PowerShell DPI'dan habersiz çalışır; boyut ölçek uygulanmış (mantıksal) pikseldir.
        $summary['pencere_boyutu_mantiksal'] = Set-AppSize $app
        Start-Sleep -Seconds $WarmupSec
        Assert-Foreground $app
        $startSec = $StartScreenSec; if ($Editor -eq 'none') { $startSec = $EditorIdleSec }
        Measure-Phase -Phase 'baslangic_ekrani' -RootPid $app.Process.Id -Seconds $startSec -Hwnd $app.Hwnd

        if ($Editor -ne 'none') {
            Open-EditorByKeyboard $app $Editor
            Start-Sleep -Seconds 10
            Assert-Foreground $app
            Measure-Phase -Phase 'editor_bosta' -RootPid $app.Process.Id -Seconds $EditorIdleSec -Hwnd $app.Hwnd
        }

        $summary['kucultme_basarili'] = Set-Minimized $app.Hwnd
        Start-Sleep -Seconds 3
        Measure-Phase -Phase 'kucultulmus' -RootPid $app.Process.Id -Seconds $MinimizedSec -Hwnd $app.Hwnd
        Assert-Foreground $app
        Measure-Phase -Phase 'geri_getirildi' -RootPid $app.Process.Id -Seconds 30 -Hwnd $app.Hwnd

        if ($Editor -ne 'none') {
            Close-EditorByKeyboard $app
            Start-Sleep -Seconds 5
            Measure-Phase -Phase 'editor_kapandiktan_sonra' -RootPid $app.Process.Id -Seconds $SettleSec -Hwnd $app.Hwnd
            Open-EditorByKeyboard $app $Editor
            Start-Sleep -Seconds 5
            Measure-Phase -Phase 'ikinci_acilis' -RootPid $app.Process.Id -Seconds 30 -Hwnd $app.Hwnd

            # Buradan sonra UI Automation kullanılır; erişilebilirlik ağacı belleği artırabilir.
            Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
            Invoke-UiaElement $app 'Tanılama'
            Start-Sleep -Seconds 1
            $typeText = (Read-UiaValue $app 'Yazma metni') -replace "`r`n", "`n"
            Invoke-UiaElement $app 'Yazma testini başlat'
            Start-Sleep -Seconds 2
            Assert-Foreground $app
            $script:typePos = 0; $script:typeAbort = $null
            $typeHook = {
                param($n)
                $end = [math]::Min($typeText.Length, $script:typePos + 50)
                while ($script:typePos -lt $end) {
                    $c = $typeText[$script:typePos]
                    $ok = $true
                    if ($c -eq "`n") {
                        # Açık bir öneri listesi Enter'ı yutmasın diye önce Esc.
                        $ok = [PraxPerf.Native]::SendKey($app.Hwnd, [uint16[]]@(), [uint16]$VK.Escape)
                        Start-Sleep -Milliseconds 30
                        if ($ok) { $ok = [PraxPerf.Native]::SendKey($app.Hwnd, [uint16[]]@(), [uint16]$VK.Enter) }
                    }
                    else { $ok = [PraxPerf.Native]::SendUnicodeChar($app.Hwnd, $c) }
                    if (-not $ok) { $script:typeAbort = 'PraxByte ön planda değil; yazma durduruldu.'; $script:typePos = $typeText.Length; break }
                    $script:typePos++
                    Start-Sleep -Milliseconds 30
                }
            }
            $typeSec = [int][math]::Ceiling($typeText.Length / 50.0) * $IntervalSec + 10
            Measure-Phase -Phase 'yazma' -RootPid $app.Process.Id -Seconds $typeSec -Hwnd $app.Hwnd -OnSample $typeHook
            $summary['yazma_gonderilen_karakter'] = $script:typePos
            $summary['yazma_durdu'] = $script:typeAbort
            Start-Sleep -Seconds 2
            Invoke-UiaElement $app 'Yazma testini bitir'
            Start-Sleep -Seconds 2
            Assert-Foreground $app
            Invoke-UiaElement $app 'Ölçüm senaryosunu çalıştır'
            Measure-Phase -Phase 'uygulama_ici_senaryo' -RootPid $app.Process.Id -Seconds 60 -Hwnd $app.Hwnd
            $wait = [Diagnostics.Stopwatch]::StartNew(); $done = $false
            while (-not $done -and $wait.Elapsed.TotalSeconds -lt 300) {
                $done = (Read-UiaValue $app 'Ölçüm sonucu') -match '"senaryo_bitti":true'
                if (-not $done) { Start-Sleep -Seconds 2 }
            }
            $summary['uygulama_ici_senaryo_tamamlandi'] = $done
            Measure-Phase -Phase 'senaryo_sonrasi' -RootPid $app.Process.Id -Seconds $SettleSec -Hwnd $app.Hwnd
            $summary['uygulama_ici'] = Read-AppMeasurement $app
        }

        $known = @{}
        $stop = Stop-App $app $known
        $summary['oturum_kapanis'] = $stop
        $script:activeApp = $null
        Remove-ProfileDir $udfDir
        Write-Step ("Editör oturumu ({0}) kapandı, artık süreç {1}" -f $Editor, $stop.Residual)
    }

    if ($Scenario -eq 'EditorOpen') {
        if ($Editor -eq 'none') { throw 'EditorOpen için -Editor monaco veya codemirror verin.' }
        Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
        $openRows = New-Object System.Collections.Generic.List[object]
        for ($r = 1; $r -le $Rounds; $r++) {
            Assert-NoRunningApp
            $udfDir = New-ProfileDir
            $app = Start-App $udfDir
            $script:activeApp = @{ App = $app; Dir = $udfDir }
            [void](Set-AppSize $app)
            Start-Sleep -Seconds 8
            $s0 = Get-TreeSnapshot $app.Process.Id
            Open-EditorByKeyboard $app $Editor
            Start-Sleep -Seconds 10
            $s1 = Get-TreeSnapshot $app.Process.Id
            Close-EditorByKeyboard $app
            Start-Sleep -Seconds 10
            $s2 = Get-TreeSnapshot $app.Process.Id
            Open-EditorByKeyboard $app $Editor
            Start-Sleep -Seconds 10
            $s3 = Get-TreeSnapshot $app.Process.Id
            # UI Automation yalnız tur sonunda, açılış sürelerini okumak için kullanılır.
            $m = Read-AppMeasurement $app
            $opens = @($m.acilislar)
            $known = @{}
            $stop = Stop-App $app $known
            $script:activeApp = $null
            Remove-ProfileDir $udfDir
            $openRows.Add([pscustomobject][ordered]@{
                    tur = $r; editor = $m.editor
                    ilk_acilis_ms = $(if ($opens.Count -ge 1) { $opens[0].ms } else { $null })
                    ikinci_acilis_ms = $(if ($opens.Count -ge 2) { $opens[1].ms } else { $null })
                    baslangic_orantili_mib = $s0.orantili_mib; baslangic_ozel_ck_mib = $s0.ozel_calisma_kumesi_mib; baslangic_ck_mib = $s0.calisma_kumesi_mib; baslangic_private_mib = $s0.private_bytes_mib
                    acik_orantili_mib = $s1.orantili_mib; acik_ozel_ck_mib = $s1.ozel_calisma_kumesi_mib; acik_ck_mib = $s1.calisma_kumesi_mib; acik_private_mib = $s1.private_bytes_mib
                    kapali_orantili_mib = $s2.orantili_mib; kapali_ozel_ck_mib = $s2.ozel_calisma_kumesi_mib; kapali_ck_mib = $s2.calisma_kumesi_mib; kapali_private_mib = $s2.private_bytes_mib
                    ikinci_orantili_mib = $s3.orantili_mib; ikinci_ozel_ck_mib = $s3.ozel_calisma_kumesi_mib
                    isci_acik = $m.isci.active; isci_baslatilan = $m.isci.created; surec_acik = $s1.surec_sayisi; is_parcacigi_acik = $s1.is_parcacigi
                    artik_surec = $stop.Residual; normal_cikis = $stop.Normal
                })
            Write-Step ("Tur {0}: ilk {1} ms, ikinci {2} ms, açıkken orantılı {3} MiB, kapandıktan sonra {4} MiB" -f $r, $openRows[-1].ilk_acilis_ms, $openRows[-1].ikinci_acilis_ms, $s1.orantili_mib, $s2.orantili_mib)
            Start-Sleep -Seconds 3
        }
        $openRows | Export-Csv -NoTypeInformation -Encoding UTF8 (Join-Path $runDir 'editor_acilis.csv')
        $summary['editor_acilis'] = [ordered]@{
            editor = $Editor; tur = $openRows.Count
            ilk_acilis_ms = Get-Stats ($openRows | ForEach-Object { $_.ilk_acilis_ms }) 0
            ikinci_acilis_ms = Get-Stats ($openRows | ForEach-Object { $_.ikinci_acilis_ms }) 0
            acik_orantili_mib = Get-Stats ($openRows | ForEach-Object { $_.acik_orantili_mib })
            ek_orantili_mib = Get-Stats ($openRows | ForEach-Object { $_.acik_orantili_mib - $_.baslangic_orantili_mib })
            ek_ozel_ck_mib = Get-Stats ($openRows | ForEach-Object { $_.acik_ozel_ck_mib - $_.baslangic_ozel_ck_mib })
            ek_private_mib = Get-Stats ($openRows | ForEach-Object { $_.acik_private_mib - $_.baslangic_private_mib })
            kapandiktan_sonra_kalan_orantili_mib = Get-Stats ($openRows | ForEach-Object { $_.kapali_orantili_mib - $_.baslangic_orantili_mib })
            artik_surec_toplam = ($openRows | Measure-Object artik_surec -Sum).Sum
        }
    }
}
finally {
    # Hata olursa bu betiğin başlattığı editör oturumu kapatılır ve yalıtılmış profil silinir.
    if ($script:activeApp -and -not $script:activeApp.App.Process.HasExited) {
        $summary['hata_sonrasi_kapanis'] = Stop-App $script:activeApp.App @{}
        Remove-ProfileDir $script:activeApp.Dir
    }
    $conditions['bitis_kosullari'] = [ordered]@{ zaman = (Get-Date).ToString('s'); dgpu_guc_durumu = Get-DgpuState; ekranlar = @(foreach ($m in [PraxPerf.Native]::Monitors()) { "$($m.Width)x$($m.Height)@$([int][math]::Round($m.Dpi / 96.0 * 100))%" }) }
    $sampleRows | Export-Csv -NoTypeInformation -Encoding UTF8 (Join-Path $runDir 'ornekler.csv')
    $procRows | Export-Csv -NoTypeInformation -Encoding UTF8 (Join-Path $runDir 'surecler.csv')
    if ($startStop.Count) { $startStop | Export-Csv -NoTypeInformation -Encoding UTF8 (Join-Path $runDir 'acilis_kapanis.csv') }
    [ordered]@{ kosullar = $conditions; ozet = $summary; birimler = 'MiB = 1.048.576 bayt; MB = 1.000.000 bayt; CPU toplam yüzdesi mantıksal işlemci sayısına bölünmüştür; tek çekirdek yüzdesi 100 = bir mantıksal işlemcinin tamamı; çalışma kümelerinde paylaşılan sayfalar süreçler arasında birden fazla sayılabilir' } |
        ConvertTo-Json -Depth 8 | Set-Content -Encoding UTF8 (Join-Path $runDir 'ozet.json')
    Write-Step ('Bitti. Özet: ' + (Join-Path $runDir 'ozet.json').Replace($repo, '.'))
}
