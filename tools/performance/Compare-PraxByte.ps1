#requires -Version 5.1
<#
.SYNOPSIS
  Bir veya iki ölçüm klasörünün ozet.json dosyasından kısa karşılaştırma tablosu üretir.
.EXAMPLE
  powershell -NoProfile -File tools\performance\Compare-PraxByte.ps1 -Before results\...-taban -After results\...-sonra
#>
param([Parameter(Mandatory)][string]$Before, [string]$After)

[Threading.Thread]::CurrentThread.CurrentCulture = [Globalization.CultureInfo]::InvariantCulture
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }

function Read-Summary([string]$dir) { (Get-Content -Raw -Encoding UTF8 (Join-Path $dir 'ozet.json') | ConvertFrom-Json) }

$runs = @(Read-Summary $Before)
if ($After) { $runs += Read-Summary $After }

$metrics = @(
    @('CPU ort % (24 mantıksal)', { param($p) $p.cpu_toplam_yuzde_24_mantiksal.ort }),
    @('CPU tepe % tek çekirdek', { param($p) $p.cpu_tek_cekirdek_yuzde.en_cok }),
    @('Çalışma kümesi ort MiB', { param($p) $p.calisma_kumesi_mib.ort }),
    @('Çalışma kümesi ort MB', { param($p) $p.calisma_kumesi_mb_ort }),
    @('Çalışma kümesi tepe MiB', { param($p) $p.calisma_kumesi_mib.en_cok }),
    @('Özel çalışma kümesi ort MiB', { param($p) $p.ozel_calisma_kumesi_mib.ort }),
    @('Private Bytes ort MiB', { param($p) $p.private_bytes_mib.ort }),
    @('Orantılı bellek (PSS üst sınır) MiB', { param($p) $p.orantili_bellek.orantili_toplam_mib }),
    @('Private Bytes eğilimi MiB/saat', { param($p) $p.private_bytes_egilimi_mib_saat }),
    @('Süreç sayısı (en çok)', { param($p) $p.surec_sayisi.en_cok }),
    @('İş parçacığı (en çok)', { param($p) $p.is_parcacigi.en_cok }),
    @('Handle (en çok)', { param($p) $p.handle.en_cok }),
    @('Intel GPU ort %', { param($p) $p.gpu_praxbyte_igpu_yuzde.ort }),
    @('NVIDIA GPU ort %', { param($p) $p.gpu_praxbyte_dgpu_yuzde.ort }),
    @('NVIDIA ayrılmış bellek ort MiB', { param($p) $p.gpu_praxbyte_ayrilmis_dgpu_mib.ort }),
    @('GPU paylaşılan bellek ort MiB', { param($p) $p.gpu_praxbyte_paylasilan_mib.ort }),
    @('Okuma+yazma toplam KiB', { param($p) [math]::Round(($p.g_c_toplam_bayt.okuma + $p.g_c_toplam_bayt.yazma) / 1024, 1) }),
    @('Ön plan oranı', { param($p) $p.on_plan_orani }),
    @('Küçültülmüş oranı', { param($p) $p.kucultulmus_orani }),
    @('Sistem CPU ort %', { param($p) $p.sistem_cpu_yuzde.ort }),
    @('İşlemci paketi ort W (RAPL)', { param($p) $p.enerji_rapl.RAPL_Package0_PKG_ort_w }),
    @('ACPI sıcaklık ort °C', { param($p) $p.sicaklik_c_acpi.ort }),
    @('Ölçer CPU % tek çekirdek', { param($p) $p.olcum_yuku.olcer_cpu_tek_cekirdek_yuzde_ort })
)

$phases = 'referans_uygulama_kapali', 'on_planda_bosta', 'arka_planda_bosta', 'kucultulmus', 'etkilesim', 'etkilesim_sonrasi_sakin'
foreach ($ph in $phases) {
    if (-not ($runs | Where-Object { $_.ozet.$ph })) { continue }
    Write-Output "== $ph"
    foreach ($m in $metrics) {
        $vals = foreach ($r in $runs) { $p = $r.ozet.$ph; if ($p) { & $m[1] $p } else { '-' } }
        if (@($vals | Where-Object { $null -ne $_ -and $_ -ne '-' }).Count -eq 0) { continue }
        Write-Output ('  {0,-32} {1}' -f $m[0], (($vals | ForEach-Object { if ($null -eq $_) { '-' } else { $_ } }) -join '  ->  '))
    }
}
foreach ($r in $runs) {
    $a = $r.ozet.acilis_kapanis
    if ($a) { Write-Output ("== açılış/kapanış: {0} tur, pencere ort {1} ms, kullanılabilir ort {2} / en çok {3} ms, kapanış ort {4} ms, artık {5}, normal çıkış {6}" -f $a.tur, $a.pencere_ms.ort, $a.kullanilabilir_ms.ort, $a.kullanilabilir_ms.en_cok, $a.kapanis_tum_surecler_ms.ort, $a.artik_surec_toplam, $a.normal_cikis_sayisi) }
}
