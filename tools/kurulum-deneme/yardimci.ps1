# Sandbox içindeki komutların ortak işlevleri: ekran görüntüsü, pencere okuma, düğmeye basma.
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName System.Drawing, System.Windows.Forms
# NSIS pencereleri klasik Win32 denetimleridir; ileti göndermek gerçek düğme tıklamasıyla aynı kodu çalıştırır.
Add-Type -TypeDefinition @'
using System; using System.Collections.Generic; using System.Runtime.InteropServices; using System.Text;
public static class W {
  delegate bool Geri(IntPtr h, IntPtr l);
  [DllImport("user32")] static extern bool EnumWindows(Geri g, IntPtr l);
  [DllImport("user32")] static extern bool EnumChildWindows(IntPtr p, Geri g, IntPtr l);
  [DllImport("user32")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32")] public static extern bool IsWindowEnabled(IntPtr h);
  [DllImport("user32")] public static extern int GetDlgCtrlID(IntPtr h);
  [DllImport("user32")] public static extern bool SetForegroundWindow(IntPtr h);
  [DllImport("user32")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32", CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder b, int n);
  [DllImport("user32", CharSet=CharSet.Unicode, EntryPoint="SendMessageW")] static extern IntPtr Metin(IntPtr h, int m, IntPtr w, StringBuilder l);
  [DllImport("user32", CharSet=CharSet.Unicode, EntryPoint="SendMessageW")] public static extern IntPtr Yaz(IntPtr h, int m, IntPtr w, string l);
  [DllImport("user32", EntryPoint="SendMessageW")] public static extern IntPtr Gonder(IntPtr h, int m, IntPtr w, IntPtr l);
  [DllImport("user32", EntryPoint="PostMessageW")] public static extern bool Birak(IntPtr h, int m, IntPtr w, IntPtr l);
  public static string Sinif(IntPtr h) { var b = new StringBuilder(256); GetClassName(h, b, 256); return b.ToString(); }
  public static string Ad(IntPtr h) { var b = new StringBuilder(4096); Metin(h, 0x0D, (IntPtr)4096, b); return b.ToString(); }
  public static List<IntPtr> Ust() { var l = new List<IntPtr>(); EnumWindows((h, x) => { if (IsWindowVisible(h)) l.Add(h); return true; }, IntPtr.Zero); return l; }
  public static List<IntPtr> Alt(IntPtr p) { var l = new List<IntPtr>(); EnumChildWindows(p, (h, x) => { if (IsWindowVisible(h)) l.Add(h); return true; }, IntPtr.Zero); return l; }
}
'@

function Ekran([string]$Ad) {
    $s = [Windows.Forms.SystemInformation]::VirtualScreen
    $b = New-Object Drawing.Bitmap $s.Width, $s.Height
    $g = [Drawing.Graphics]::FromImage($b)
    $g.CopyFromScreen($s.Location, [Drawing.Point]::Empty, $s.Size)
    $b.Save("C:\cikti\ekran\$Ad.png", [Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $b.Dispose()
}
function Pencereler { [W]::Ust() | ForEach-Object { $a = [W]::Ad($_); if ($a -and $a -ne 'Program Manager') { [pscustomobject]@{ h = $_; ad = $a; sinif = [W]::Sinif($_) } } } }
function Pencere([string]$Desen, [int]$Saniye = 20) {
    for ($i = 0; $i -lt $Saniye * 5; $i++) {
        $p = Pencereler | Where-Object { $_.ad -match $Desen } | Select-Object -First 1
        if ($p) { return $p }
        Start-Sleep -Milliseconds 200
    }
    throw "Pencere yok: $Desen. Açık: $((Pencereler | ForEach-Object { $_.ad }) -join ' | ')"
}
function Ogeler($P) {
    foreach ($h in [W]::Alt($P.h)) {
        $m = [W]::Ad($h) -replace '\s+', ' '; $s = [W]::Sinif($h)
        if ($m -and $s -ne '#32770') { "$s [$([W]::GetDlgCtrlID($h))] $m$(if (-not [W]::IsWindowEnabled($h)) { ' (kapalı)' })$(if ($s -eq 'Button' -and [W]::Gonder($h, 0xF0, 0, 0) -eq 1) { ' (seçili)' })" }
    }
}
function Oge($P, [string]$Desen, [int]$Saniye = 10) {
    for ($i = 0; $i -lt $Saniye * 5; $i++) {
        $h = [W]::Alt($P.h) | Where-Object { [W]::Sinif($_) -eq 'Button' -and [W]::IsWindowEnabled($_) -and [W]::Ad($_).Replace('&', '') -match $Desen } | Select-Object -First 1
        if ($h) { return $h }
        Start-Sleep -Milliseconds 200
    }
    throw "Düğme yok: $Desen. Var olan: $((Ogeler $P) -join ' | ')"
}
# Yanıt beklenmez: düğme yeni bir ileti kutusu açarsa komut takılmaz.
function Bas($P, [string]$Desen) { $h = Oge $P $Desen; $a = [W]::Ad($h); 
    # Sihirbaz düğmesi (kimlik 1-3) üst pencereye komut olarak gider; öteki düğme ve kutular tıklanır.
    $n = [W]::GetDlgCtrlID($h)
    if ($n -ge 1 -and $n -le 3) { [void][W]::Birak($P.h, 0x111, $n, $h) } else { [void][W]::Birak($h, 0xF5, 0, 0) }
    Start-Sleep -Milliseconds 700; "basıldı: $a" }
function Alan($P, [string]$Sinif) { [W]::Alt($P.h) | Where-Object { [W]::Sinif($_) -eq $Sinif } | Select-Object -First 1 }
function Sec($P, [int]$Sira) { $h = Alan $P 'ComboBox'; [void][W]::Gonder($h, 0x14E, $Sira, 0); Start-Sleep -Milliseconds 300 }
function Yaz($P, [string]$Metin) { $h = Alan $P 'Edit'; [void][W]::Yaz($h, 0x0C, 0, $Metin); Start-Sleep -Milliseconds 300 }
# Kurulum ya da kaldırma sihirbazını sonuna kadar yürütür; her sayfanın görüntüsünü ve yazılarını bırakır.
#   $Sayfada: sayfa numarası ve pencere ile çağrılır; o sayfadaki seçimi yapar.
function Sihirbaz([string]$Dosya, [string]$Etiket, [string]$Dil, [scriptblock]$Sayfada = {}, [int]$IptalSayfasi = 0) {
    if ($Dosya) { Start-Process $Dosya } # boşsa açık duran sihirbazdan sürer
    $w = $null
    for ($i = 0; $i -lt 75 -and -not $w; $i++) { Start-Sleep -Milliseconds 200; $w = Pencereler | Where-Object { $_.sinif -eq '#32770' } | Select-Object -First 1 }
    if (-not $w) { throw 'Sihirbaz açılmadı.' }
    if ([W]::Alt($w.h) | Where-Object { [W]::Sinif($_) -eq 'ComboBox' }) {
        Start-Sleep -Milliseconds 400
        Ekran "$Etiket-0-dil"; "== dil: $($w.ad)"; Ogeler $w
        $c = Alan $w 'ComboBox'
        if ($Dil) { [void][W]::Yaz($c, 0x14D, [IntPtr](-1), $Dil) }
        $eski = $w.h; [void][W]::Birak($w.h, 0x111, 1, 0)
        for ($i = 0; $i -lt 75; $i++) { Start-Sleep -Milliseconds 200; $w = Pencereler | Where-Object { $_.sinif -eq '#32770' -and $_.h -ne $eski } | Select-Object -First 1; if ($w) { break } }
    }
    for ($n = 1; $n -le 10; $n++) {
        Start-Sleep -Milliseconds 500
        & $Sayfada $n $w
        Ekran "$Etiket-$n"; "== $n · $($w.ad)"; Ogeler $w
        if ($n -eq $IptalSayfasi) { [void][W]::Birak($w.h, 0x111, 2, 0); Start-Sleep 1; Ekran "$Etiket-iptal"; Pencereler | Where-Object { $_.sinif -eq '#32770' } | ForEach-Object { "iptal penceresi: $($_.ad)"; Ogeler $_ }; return }
        $son = [W]::Alt($w.h) | Where-Object { [W]::GetDlgCtrlID($_) -eq 1 } | Select-Object -First 1
        $ad = [W]::Ad($son); [void][W]::Birak($w.h, 0x111, 1, $son)
        if ($ad -match 'Bitir|Finish|Kapat|Close') { "bitti: $ad"; return }
        # Dosyalar kopyalanırken ileri düğmesi kapalıdır; açılınca sonraki sayfaya geçilir.
        for ($i = 0; $i -lt 240; $i++) {
            Start-Sleep -Milliseconds 250
            if (-not ([W]::Ust() -contains $w.h)) { "pencere kapandı"; return }
            $son = [W]::Alt($w.h) | Where-Object { [W]::GetDlgCtrlID($_) -eq 1 } | Select-Object -First 1
            if ($son -and [W]::IsWindowEnabled($son)) { break }
        }
    }
}
# Kısayolun gösterdiği EXE açılır. Kısayol gezgin üzerinden açıldığı için ortam değişkeni almaz; hata ayıklama kapısı
# gerektiğinde aynı dosya bu Sandbox sürecinden başlatılır.
function Uygulama-Ac {
    $exe = (New-Object -ComObject WScript.Shell).CreateShortcut("$env:APPDATA\Microsoft\Windows\Start Menu\Programs\PraxByte\PraxByte.lnk").TargetPath
    # Kabuk üzerinden açılır: uygulama bu betiğin çıktı kanalını miras alırsa komut döngüsü kapanmasını bekler.
    # Ortam değişkeni burada okunmadığı için kapı, yalnız bu geçici Windows'ta yazılan belgeli WebView2 ilkesiyle açılır.
    $ilke = 'HKLM:\SOFTWARE\Policies\Microsoft\Edge\WebView2\AdditionalBrowserArguments'
    New-Item -Force $ilke | Out-Null; Set-ItemProperty $ilke 'praxbyte.exe' '--remote-debugging-port=9333'
    $t = Get-Date
    # Sandbox hesabı yöneticidir ve WebView2 yükseltilmiş süreçte bu değişkeni okumaz. Uygulama normal kullanıcı
    # düzeyinde açılır; öğrencinin bilgisayarındaki durum da budur.
    Start-Process runas.exe -WindowStyle Hidden -ArgumentList '/trustlevel:0x20000', "`"\`"$exe\`"`""
    while (-not (Get-Process praxbyte -EA SilentlyContinue | Where-Object MainWindowHandle) -and ((Get-Date) - $t).TotalSeconds -lt 20) { Start-Sleep -Milliseconds 50 }
    "pencere $([int]((Get-Date) - $t).TotalMilliseconds) ms · $exe"
}
function Uygulama-Kapat {
    $p = Get-Process praxbyte -EA SilentlyContinue
    if (-not $p) { return 'uygulama açık değildi' }
    # Pencere kapatılınca uygulama sorar; öğrenci gibi "Uygulamadan çık" seçilir (dördüncü düğme).
    [void][W]::SetForegroundWindow($p.MainWindowHandle); [void]$p.CloseMainWindow(); Start-Sleep -Milliseconds 1200
    [Windows.Forms.SendKeys]::SendWait('{TAB}{TAB}{TAB}'); Start-Sleep -Milliseconds 200; Ekran 'son-cikis-sorusu'
    [Windows.Forms.SendKeys]::SendWait('{ENTER}')
    if (-not $p.WaitForExit(15000)) { throw 'Uygulama 15 saniyede kapanmadı.' }
    "kapandı, çıkış $($p.ExitCode)"
}
