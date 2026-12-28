# Standart girdiden gelen her süreç numarası için o süreç ağacının toplamlarını tek satır JSON yazar.
# Yalnız okur; pencere açmaz, süreç başlatmaz ve durdurmaz.
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
while ($null -ne ($satir = [Console]::In.ReadLine())) {
	$kok = 0
	if (-not [int]::TryParse($satir, [ref]$kok)) { continue }
	$hepsi = @(Get-CimInstance Win32_Process -Property ProcessId, ParentProcessId, Name, CreationDate, KernelModeTime, UserModeTime, ReadTransferCount, WriteTransferCount)
	$ozel = @{}
	foreach ($p in Get-CimInstance Win32_PerfRawData_PerfProc_Process -Property IDProcess, WorkingSetPrivate) { $ozel[[int]$p.IDProcess] = [double]$p.WorkingSetPrivate }
	$agac = [Collections.Generic.List[object]]::new()
	$sira = [Collections.Generic.Queue[int]]::new(); $sira.Enqueue($kok)
	$goruldu = [Collections.Generic.HashSet[int]]::new()
	while ($sira.Count) {
		$n = $sira.Dequeue()
		if (-not $goruldu.Add($n)) { continue }
		$ben = $hepsi | Where-Object ProcessId -eq $n
		if (-not $ben) { continue }
		$agac.Add($ben)
		foreach ($c in $hepsi) { if ($c.ParentProcessId -eq $n -and $c.CreationDate -ge $ben.CreationDate) { $sira.Enqueue([int]$c.ProcessId) } }
	}
	$t = @{ surec = $agac.Count; ozelMiB = 0.0; cpuSn = 0.0; okuMiB = 0.0; yazMiB = 0.0; adlar = @{}; dogum = $null }
	foreach ($p in $agac) {
		$t.ozelMiB += $ozel[[int]$p.ProcessId] / 1MB
		$t.cpuSn += ($p.KernelModeTime + $p.UserModeTime) / 1e7
		$t.okuMiB += $p.ReadTransferCount / 1MB
		$t.yazMiB += $p.WriteTransferCount / 1MB
		$t.adlar[$p.Name] = 1 + $t.adlar[$p.Name]
		if ([int]$p.ProcessId -eq $kok) { $t.dogum = ([DateTimeOffset]$p.CreationDate).ToUnixTimeMilliseconds() }
	}
	[Console]::Out.WriteLine(($t | ConvertTo-Json -Compress)); [Console]::Out.Flush()
}
