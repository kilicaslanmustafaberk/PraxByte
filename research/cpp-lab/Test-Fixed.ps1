#requires -Version 7.2
# Yalnız burada tanımlanmış güvenilir sınama programları. Yalıtım sağlamaz.
[CmdletBinding()]
param()
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
if (!$IsWindows -or $MyInvocation.InvocationName -eq '.') { throw 'Windows üzerinde ayrı betik olarak çalıştırın.' }

$pf = [Environment]::GetFolderPath('ProgramFilesX86')
$vs = & "$pf\Microsoft Visual Studio\Installer\vswhere.exe" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
if (!$vs) { throw 'Kurulu MSVC bulunamadı.' }
$version = (Get-Content "$vs\VC\Auxiliary\Build\Microsoft.VCToolsVersion.default.txt" -Raw).Trim()
$vc = "$vs\VC\Tools\MSVC\$version"
$cl = (Resolve-Path "$vc\bin\Hostx64\x64\cl.exe").Path
$sdk = "$pf\Windows Kits\10"
$kit = Get-ChildItem "$sdk\Include" -Directory |
    Where-Object { $_.Name -match '^10\.0\.\d+\.\d+$' -and (Test-Path "$sdk\Lib\$($_.Name)\um\x64\kernel32.lib") } |
    Sort-Object { [version]$_.Name } -Descending | Select-Object -First 1 -ExpandProperty Name
if (!$kit) { throw 'Windows SDK bulunamadı.' }
Write-Host "MSVC $version / SDK $kit"

# Derleyiciye yalnız sabit seçenekler gider. PATH ve makine ayarları değişmez.
function Invoke-FixtureProcess {
    param([bool]$Compile, [string]$Mode, [string]$Data)
    $info = [Diagnostics.ProcessStartInfo]::new()
    $info.WorkingDirectory = $folder
    $info.UseShellExecute = $false
    $info.CreateNoWindow = $true
    $info.RedirectStandardInput = $true
    $info.RedirectStandardOutput = $true
    $info.RedirectStandardError = $true
    $info.Environment.Clear()
    $info.Environment['SystemRoot'] = $env:SystemRoot
    $info.Environment['TEMP'] = $folder
    $info.Environment['TMP'] = $folder
    if ($Compile) {
        $info.FileName = $cl
        $info.Environment['VSLANG'] = '1033'
        $info.Environment['INCLUDE'] = "$vc\include;$sdk\Include\$kit\ucrt;$sdk\Include\$kit\shared;$sdk\Include\$kit\um"
        $info.Environment['LIB'] = "$vc\lib\x64;$sdk\Lib\$kit\ucrt\x64;$sdk\Lib\$kit\um\x64"
        foreach ($arg in '/nologo','/std:c++20','/EHsc','/W4','/permissive-','/utf-8','/MT','/diagnostics:column','main.cpp','/Fe:sample.exe') {
            $info.ArgumentList.Add($arg)
        }
    } else {
        $info.FileName = Join-Path $folder sample.exe
    }
    $limit = if ($Compile) { 30000 } elseif ($Mode -eq 'timeout') { 300 } else { 3000 }
    $p = [Diagnostics.Process]::new()
    $p.StartInfo = $info
    $timer = [Diagnostics.Stopwatch]::StartNew()
    $peak = 0L
    $reason = 'exit'
    $started = $false
    try {
        $started = $p.Start()
        if (!$started) { throw 'Başlatılamadı.' }
        # Kontrollü beklemeyi süreç açılışından ayır. Başlangıç da süreyle sınırlı.
        $ready = ''
        if (!$Compile -and $Mode -in 'cancel','timeout') {
            $signal = $p.StandardOutput.ReadLineAsync()
            if (!$signal.Wait(3000) -or $signal.Result -cne 'ready') { throw 'Hazır sinyali alınamadı.' }
            $ready = $signal.Result
        }
        $active = [Diagnostics.Stopwatch]::StartNew()
        $stdout = $p.StandardOutput.ReadToEndAsync()
        $stderr = $p.StandardError.ReadToEndAsync()
        if ($Data) { $p.StandardInput.WriteLine($Data) }
        $p.StandardInput.Close()
        while (!$p.HasExited) {
            $p.Refresh()
            try { $peak = [Math]::Max($peak, $p.PeakWorkingSet64) }
            catch { if (!$p.HasExited) { throw } }
            if (!$Compile -and $Mode -eq 'cancel' -and $active.ElapsedMilliseconds -ge 100) {
                $reason = 'cancel'
            } elseif ($active.ElapsedMilliseconds -ge $limit) {
                $reason = 'timeout'
            }
            if ($reason -ne 'exit') {
                $p.Kill($true)
                if (!$p.WaitForExit(3000)) { throw 'Deneme süreci kapanmadı.' }
                break
            }
            [void]$p.WaitForExit(1)
        }
        $timer.Stop()
        if (!$stdout.Wait(3000) -or !$stderr.Wait(3000)) { throw 'Boru kapanmadı.' }
        [pscustomobject]@{
            Code = $p.ExitCode
            Out = $ready + $stdout.Result.Replace("`r`n","`n")
            Err = $stderr.Result.Replace("`r`n","`n")
            Ms = $timer.ElapsedMilliseconds
            ActiveMs = $active.ElapsedMilliseconds
            PeakKiB = [long]($peak / 1024)
            Reason = $reason
        }
    } finally {
        if ($started -and !$p.HasExited) { $p.Kill($true); $p.WaitForExit() }
        $p.Dispose()
    }
}

$fixtures = @(
    @('hello', 'std::cout << "Hello World\n";', '', "Hello World`n"),
    @('sum', 'int x{}, y{}; std::cin >> x >> y; std::cout << x+y;', '17 25', '42'),
    @('branch', 'int n{}; std::cin >> n; if (n<0) std::cout << "eksi"; else std::cout << "arti";', '-5', 'eksi'),
    @('loop', 'int s=0; for(int i=1;i<=5;++i) s+=i; std::cout << s;', '', '15'),
    @('array', 'int a[]{4,7,9}; std::cout << a[2]-a[0];', '', '5'),
    @('function', 'std::cout << square(6);', '', '36', 'int square(int n) { return n*n; }'),
    @('class', 'Counter c; c.add(); std::cout << c.value();', '', '1', 'class Counter { int n{}; public: void add(){++n;} int value() const {return n;} };'),
    @('stl', 'std::vector<int> v{7,1,4}; std::ranges::sort(v); std::cout << v.front();', '', '1', "#include <vector>`n#include <algorithm>"),
    @('compile', 'std::cout << missing_name;', '', ''),
    @('runtime', 'std::cout << "once"; std::cerr << "kontrollu"; return 7;', '', 'once'),
    @('timeout', 'std::cout << "ready" << std::endl; std::this_thread::sleep_for(std::chrono::seconds(5));', '', 'ready', "#include <thread>`n#include <chrono>"),
    @('cancel', 'std::cout << "ready" << std::endl; std::this_thread::sleep_for(std::chrono::seconds(5));', '', 'ready', "#include <thread>`n#include <chrono>")
)

$root = Join-Path ([IO.Path]::GetTempPath()) ("praxbyte-fixed-" + [guid]::NewGuid().ToString('N'))
[void](New-Item -ItemType Directory -Path $root)
try {
    foreach ($fixture in $fixtures) {
        $name, $body, $data, $expected, $header = $fixture
        $folder = Join-Path $root $name
        [void](New-Item -ItemType Directory -Path $folder)
        $source = "#include <iostream>`n$header`nint main() {`n    $body`n}`n"
        [IO.File]::WriteAllText((Join-Path $folder main.cpp), $source)
        $c = Invoke-FixtureProcess $true $name ''
        $diagnostics = $c.Out + $c.Err
        if ($c.Reason -ne 'exit') { throw "Derleme sonlanmadı $name" }
        $row = [ordered]@{ Test=$name; CompileMs=$c.Ms; ClKiB=$c.PeakKiB; CompileCode=$c.Code }
        if ($name -eq 'compile') {
            if ($c.Code -eq 0 -or $diagnostics -notmatch 'main\.cpp\((\d+),(\d+)\).*?\bC2065\b') { throw "Beklenmeyen tanı $diagnostics" }
            $line = [int]$Matches[1]
            $column = [int]$Matches[2]
            $text = $source.Split("`n")[$line-1]
            if ($line -ne 4 -or !$text.Substring($column-1).StartsWith('missing_name')) { throw 'Yanlış hata konumu.' }
            $row.Diagnostic = "C2065 ($line,$column) $text"
        } else {
            if ($c.Code -ne 0 -or $diagnostics -match 'warning C\d+') { throw "$name $diagnostics" }
            $r = Invoke-FixtureProcess $false $name $data
            $reason = if ($name -in 'cancel','timeout') { $name } else { 'exit' }
            $err = if ($name -eq 'runtime') { 'kontrollu' } else { '' }
            $code = if ($name -eq 'runtime') { 7 } else { 0 }
            if ($r.Reason -ne $reason -or $r.Out -cne $expected -or $r.Err -cne $err -or
                ($reason -eq 'exit' -and $r.Code -ne $code) -or ($reason -ne 'exit' -and $r.Code -eq 0)) {
                throw "$name beklenmeyen sonuç $r"
            }
            $row.RunMs = $r.Ms
            $row.ActiveMs = $r.ActiveMs
            $row.RunKiB = $r.PeakKiB
            $row.ExitCode = $r.Code
            $row.Stop = $r.Reason
        }
        [pscustomobject]$row | ConvertTo-Json -Compress
    }
} finally {
    $actual = (Resolve-Path -LiteralPath $root).Path
    if ($actual -ne $root -or (Split-Path $actual -Leaf) -notmatch '^praxbyte-fixed-[0-9a-f]{32}$' -or (Get-Item -LiteralPath $actual).LinkType) {
        throw 'Geçici kök doğrulanamadı.'
    }
    Remove-Item -LiteralPath $actual -Recurse -Force
    if (Test-Path -LiteralPath $root) { throw 'Kalıntı var.' }
}
Write-Host '12/12 ve geçici klasör temizliği geçti.'
