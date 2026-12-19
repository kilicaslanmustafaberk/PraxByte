<#
.SYNOPSIS
    Çalışan PraxByte süreç ağacının tek anlık bellek ve CPU görüntüsünü JSON olarak yazar.
.DESCRIPTION
    Measure-PraxByte.ps1 ile aynı yerel yardımcıyı (PerfNative.cs) ve aynı hesapları kullanır:
    orantılı bellek, özel çalışma kümesi, rol dökümü, iş parçacığı sayısı. CPU, iki örnek
    arasındaki toplam işlemci süresinden (bütün mantıksal işlemcilere göre yüzde) hesaplanır.
    Laboratuvar K32 çevrimi (tools/acceptance/lab-k32.mjs) her ölçüm noktasında bunu çağırır.
#>
param(
    [Parameter(Mandatory)] [int]$RootPid,
    [int]$CpuSampleMs = 1000,
    # Açık kalır; standart girdiden her satırda bir görüntü alır (derleme gecikmesi bir kez ödenir).
    [switch]$Serve
)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
Add-Type -TypeDefinition (Get-Content -Raw -Encoding UTF8 (Join-Path $here 'PerfNative.cs')) -Language CSharp
$MiB = 1048576.0
function Rnd([double]$v, [int]$d = 2) { [math]::Round($v, $d) }
function Get-Role([int]$procId, [string]$name) {
    # Measure-PraxByte.ps1 ile aynı rol adları.
    if ($name -match '^praxbyte') { return 'uygulama' }
    if ($name -notmatch 'msedgewebview2') { return 'diger' }
    $cl = (Get-CimInstance Win32_Process -Filter "ProcessId=$procId" -ErrorAction SilentlyContinue).CommandLine
    if (-not $cl) { return 'webview2-bilinmiyor' }
    if ($cl -notmatch '--type=') { return 'webview2-tarayici' }
    if ($cl -match '--type=renderer') { return 'webview2-olusturucu' }
    if ($cl -match '--type=gpu-process') { return 'webview2-gpu' }
    if ($cl -match '--type=crashpad-handler') { return 'webview2-crashpad' }
    if ($cl -match '--utility-sub-type=([\w\.]+)') { return 'webview2-yardimci:' + ($Matches[1] -replace '\.mojom\.', '/' -replace 'Service$', '') }
    return 'webview2-diger'
}

function Get-Snapshot {
    $t0 = @([PraxPerf.Native]::Tree($RootPid) | Where-Object { $_.Ok })
    $c0 = ($t0 | Measure-Object CpuTime100ns -Sum).Sum
    $sw = [Diagnostics.Stopwatch]::StartNew()
    Start-Sleep -Milliseconds $CpuSampleMs
    $tree = @([PraxPerf.Native]::Tree($RootPid) | Where-Object { $_.Ok })
    $c1 = ($tree | Measure-Object CpuTime100ns -Sum).Sum
    $cpu = (($c1 - $c0) / 1e4) / $sw.ElapsedMilliseconds / [Environment]::ProcessorCount * 100

    $pt = 0.0; $failed = 0; $roles = [ordered]@{}
    foreach ($p in $tree) {
        $v = [PraxPerf.Native]::Proportional($p.Pid)
        if ($null -eq $v) { $failed++; continue }
        $pt += $v[2]
        $r = Get-Role $p.Pid $p.Name
        if (-not $roles.Contains($r)) { $roles[$r] = 0.0 }
        $roles[$r] = Rnd ($roles[$r] + $v[2] / $MiB)
    }
    [ordered]@{
        surec_sayisi = $tree.Count
        webview2_surec = @($tree | Where-Object { $_.Name -match 'msedgewebview2' }).Count
        orantili_mib = Rnd ($pt / $MiB)
        ozel_calisma_kumesi_mib = Rnd ((($tree | Measure-Object PrivateWorkingSet -Sum).Sum) / $MiB)
        private_bytes_mib = Rnd ((($tree | Measure-Object PrivateBytes -Sum).Sum) / $MiB)
        is_parcacigi = ($tree | Measure-Object Threads -Sum).Sum
        cpu_yuzde = Rnd $cpu 3
        nasm_surec = @(Get-Process -Name nasm -ErrorAction SilentlyContinue).Count
        orantili_okunamayan = $failed
        roller = $roles
    } | ConvertTo-Json -Compress -Depth 4
}
if ($Serve) {
    [Console]::Out.WriteLine('hazir')
    while ($null -ne [Console]::In.ReadLine()) { [Console]::Out.WriteLine((Get-Snapshot)) }
} else { Get-Snapshot }
