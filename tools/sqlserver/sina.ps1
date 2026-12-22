# Sınama listesini gerçek SQL Server LocalDB örneğinde yürütür ve ham çıktıyı ham.jsonl dosyasına yazar.
# Kullanım:
#   powershell -File tools\sqlserver\sina.ps1 -Klasor <uret.mjs çıktısı> -Deneme    (bağlanmadan liste denetimi)
#   powershell -File tools\sqlserver\sina.ps1 -Klasor <uret.mjs çıktısı>            (kullanıcı onayıyla)
# Güvenlik: sunucu adı parametre değildir. Betik yalnız PraxByteSinama adlı ayrı LocalDB örneğine bağlanır;
# örneği oluşturmaz, SQL Server kurmaz ve bilgisayardaki başka hiçbir SQL Server örneğine dokunmaz.
param([Parameter(Mandatory = $true)][string]$Klasor, [switch]$Deneme)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$ornek = 'PraxByteSinama'
$vt = 'PraxByteSinama'
$sureSiniri = 10
$utf8 = New-Object System.Text.UTF8Encoding($false)
$Klasor = (Resolve-Path -LiteralPath $Klasor).Path

function Read-Batches([string]$ad) {
    $metin = [IO.File]::ReadAllText((Join-Path $Klasor $ad), $utf8)
    , @([regex]::Split($metin, '(?m)^GO\r?$') | ForEach-Object { $_.Trim() } | Where-Object { $_ })
}
$liste = @([IO.File]::ReadAllLines((Join-Path $Klasor 'sinamalar.jsonl'), $utf8) | Where-Object { $_ } | ForEach-Object { ConvertFrom-Json $_ })
$olustur = Read-Batches "$vt-olustur.sql"
$sifirla = Read-Batches "$vt-sifirla.sql"
$calisacak = @($liste | Where-Object { $_.calistir })
if ($Deneme) {
    $bos = @($calisacak | Where-Object { @($_.yiginlar).Count -eq 0 })
    Write-Output "Liste okundu: $($liste.Count) sınama, $($calisacak.Count) çalıştırılacak, $($bos.Count) boş; oluşturma $($olustur.Count), sıfırlama $($sifirla.Count) yığın. Sunucuya bağlanılmadı."
    if ($bos.Count) { exit 1 }
    exit 0
}

$script:hatalar = $null
$script:iletiler = $null
function Open-Db([string]$ad) {
    $b = New-Object System.Data.SqlClient.SqlConnection "Server=(localdb)\$ornek;Database=$ad;Integrated Security=true;Connect Timeout=30;Pooling=false"
    # Hata yığını durdurmuyorsa sonraki komutlar da çalışır; hata iletiyle birlikte toplanır.
    $b.FireInfoMessageEventOnUserErrors = $true
    $b.add_InfoMessage({
        param($g, $e)
        foreach ($x in $e.Errors) {
            if ($x.Class -gt 10) { $script:hatalar.Add([ordered]@{ no = $x.Number; ileti = $x.Message; satir = $x.LineNumber }) }
            else { $script:iletiler.Add($x.Message) }
        }
    })
    $b.Open()
    $b
}
function ConvertTo-Value($d) {
    if ($d -is [DBNull]) { return $null }
    if ($d -is [datetime]) { if ($d.TimeOfDay.Ticks) { return $d.ToString('yyyy-MM-dd HH:mm:ss.fff') } return $d.ToString('yyyy-MM-dd') }
    if ($d -is [string] -or $d.GetType().IsPrimitive -or $d -is [decimal]) { return $d }
    return [string]$d
}
function Invoke-Batch($baglanti, [string]$sql) {
    $sonuclar = New-Object Collections.ArrayList
    $k = $baglanti.CreateCommand()
    $k.CommandText = $sql
    $k.CommandTimeout = $sureSiniri
    $o = $k.ExecuteReader()
    try {
        do {
            if ($o.FieldCount) {
                $satirlar = New-Object Collections.ArrayList
                while ($o.Read()) {
                    $r = New-Object object[] $o.FieldCount
                    for ($i = 0; $i -lt $o.FieldCount; $i++) { $r[$i] = ConvertTo-Value $o.GetValue($i) }
                    [void]$satirlar.Add($r)
                }
                $adlar = @(for ($i = 0; $i -lt $o.FieldCount; $i++) { $o.GetName($i) })
                [void]$sonuclar.Add([ordered]@{ sutunlar = $adlar; satirlar = $satirlar })
            }
        } while ($o.NextResult())
    } finally { $o.Dispose(); $k.Dispose() }
    , $sonuclar
}
function Reset-Log { $script:hatalar = New-Object Collections.ArrayList; $script:iletiler = New-Object Collections.ArrayList }
function Reset-Db {
    Reset-Log
    $b = Open-Db $vt
    try { foreach ($y in $sifirla) { if ($y -notmatch '^USE ') { [void](Invoke-Batch $b $y) } } } finally { $b.Dispose() }
    if ($script:hatalar.Count) { throw "Sıfırlama durdu: $($script:hatalar[0].ileti)" }
}

Reset-Log
$ana = Open-Db 'master'
try {
    $surum = (Invoke-Batch $ana "SELECT CAST(SERVERPROPERTY('ProductVersion') AS nvarchar(50)), CAST(SERVERPROPERTY('Edition') AS nvarchar(100)), CAST(SERVERPROPERTY('Collation') AS nvarchar(100)), CAST(SERVERPROPERTY('IsLocalDB') AS int), DB_ID(N'$vt')")[0].satirlar[0]
    if ($surum[3] -ne 1) { throw 'Bağlanılan örnek LocalDB değil; durduruldu.' }
    if ($null -eq $surum[4]) { foreach ($y in $olustur) { [void](Invoke-Batch $ana $y) } }
    if ($script:hatalar.Count) { throw "Oluşturma durdu: $($script:hatalar[0].ileti)" }
} finally { $ana.Dispose() }

$cikti = New-Object IO.StreamWriter((Join-Path $Klasor 'ham.jsonl'), $false, $utf8)
try {
    $cikti.WriteLine((ConvertTo-Json -Compress @{ sunucu = "$($surum[0]) · $($surum[1]) · örnek harmanlaması $($surum[2])" }))
    $kirli = $true
    foreach ($s in $calisacak) {
        if ($kirli) { Reset-Db; $kirli = $false }
        Reset-Log
        $sonuclar = New-Object Collections.ArrayList
        $tablolar = [ordered]@{}
        $kesildi = $null
        $acik = 0
        $b = Open-Db $vt
        try {
            foreach ($y in $s.yiginlar) { foreach ($x in (Invoke-Batch $b $y)) { [void]$sonuclar.Add($x) } }
            $h = $script:hatalar; $i = $script:iletiler
            Reset-Log
            $acik = (Invoke-Batch $b 'SELECT @@TRANCOUNT')[0].satirlar[0][0]
            foreach ($t in $s.oku) { $r = Invoke-Batch $b "SELECT * FROM dbo.[$t]"; if ($r.Count) { $tablolar[$t] = $r[0].satirlar } }
            $script:hatalar = $h; $script:iletiler = $i
        } catch { $kesildi = $_.Exception.Message; $kirli = $true }
        finally { $b.Dispose() }
        if ($s.degisir) { $kirli = $true }
        $cikti.WriteLine((ConvertTo-Json -Compress -Depth 8 ([ordered]@{ no = $s.no; sonuclar = $sonuclar; hatalar = $script:hatalar; iletiler = $script:iletiler; acik = $acik; tablolar = $tablolar; kesildi = $kesildi })))
    }
} finally { $cikti.Dispose() }
Write-Output "$($calisacak.Count) sınama yürütüldü. Sırada: node tools/sqlserver/karsilastir.mjs <klasör>"
