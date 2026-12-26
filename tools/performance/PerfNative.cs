// PraxByte ölçüm yardımcısı. Yalnız okuma yapan Windows API çağrıları ve
// ölçülen PraxByte penceresine yönelik pencere işlemleri içerir.
// Windows PowerShell 5.1 Add-Type ile derlendiği için C# 5 sözdizimi kullanılır.
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

namespace PraxPerf
{
    public class ProcInfo
    {
        public int Pid;
        public int ParentPid;
        public string Name;
        public int Threads;
        public long CreateTime;
        public long CpuTime100ns;
        public long WorkingSet;
        public long PeakWorkingSet;
        public long PrivateWorkingSet;
        public long PrivateBytes;
        public long ReadBytes;
        public long WriteBytes;
        public long OtherBytes;
        public int Handles;
        public int GdiObjects;
        public int UserObjects;
        public bool Ok;
    }

    public class MonitorInfo
    {
        public string Device;
        public int Width;
        public int Height;
        public int Left, Top, Right, Bottom;
        public int Dpi;
        public bool Primary;
    }

    public static class Native
    {
        const uint TH32CS_SNAPPROCESS = 0x2;
        const uint PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        struct PROCESSENTRY32W
        {
            public uint dwSize;
            public uint cntUsage;
            public uint th32ProcessID;
            public IntPtr th32DefaultHeapID;
            public uint th32ModuleID;
            public uint cntThreads;
            public uint th32ParentProcessID;
            public int pcPriClassBase;
            public uint dwFlags;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)]
            public string szExeFile;
        }

        [StructLayout(LayoutKind.Sequential)]
        struct PMC_EX2
        {
            public uint cb;
            public uint PageFaultCount;
            public UIntPtr PeakWorkingSetSize;
            public UIntPtr WorkingSetSize;
            public UIntPtr QuotaPeakPagedPoolUsage;
            public UIntPtr QuotaPagedPoolUsage;
            public UIntPtr QuotaPeakNonPagedPoolUsage;
            public UIntPtr QuotaNonPagedPoolUsage;
            public UIntPtr PagefileUsage;
            public UIntPtr PeakPagefileUsage;
            public UIntPtr PrivateUsage;
            public UIntPtr PrivateWorkingSetSize;
            public ulong SharedCommitUsage;
        }

        [StructLayout(LayoutKind.Sequential)]
        struct IO_COUNTERS
        {
            public ulong ReadOperationCount;
            public ulong WriteOperationCount;
            public ulong OtherOperationCount;
            public ulong ReadTransferCount;
            public ulong WriteTransferCount;
            public ulong OtherTransferCount;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct RECT { public int Left, Top, Right, Bottom; }

        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        struct MONITORINFOEX
        {
            public int cbSize;
            public RECT rcMonitor;
            public RECT rcWork;
            public uint dwFlags;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 32)]
            public string szDevice;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct SYSTEM_POWER_STATUS
        {
            public byte ACLineStatus;
            public byte BatteryFlag;
            public byte BatteryLifePercent;
            public byte SystemStatusFlag;
            public int BatteryLifeTime;
            public int BatteryFullLifeTime;
        }

        [StructLayout(LayoutKind.Sequential)]
        struct DEVPROPKEY { public Guid fmtid; public uint pid; }

        delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
        delegate bool MonitorEnumProc(IntPtr hMonitor, IntPtr hdc, ref RECT rc, IntPtr data);

        [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr CreateToolhelp32Snapshot(uint flags, uint pid);
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool Process32FirstW(IntPtr h, ref PROCESSENTRY32W e);
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)] static extern bool Process32NextW(IntPtr h, ref PROCESSENTRY32W e);
        [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
        [DllImport("kernel32.dll")] static extern IntPtr OpenProcess(uint access, bool inherit, int pid);
        [DllImport("kernel32.dll")] static extern bool GetProcessTimes(IntPtr h, out long creation, out long exit, out long kernel, out long user);
        [DllImport("kernel32.dll")] static extern bool K32GetProcessMemoryInfo(IntPtr h, ref PMC_EX2 c, uint cb);
        [DllImport("kernel32.dll")] static extern bool GetProcessIoCounters(IntPtr h, out IO_COUNTERS c);
        [DllImport("kernel32.dll")] static extern bool GetProcessHandleCount(IntPtr h, out uint count);
        [DllImport("kernel32.dll")] static extern bool GetSystemTimes(out long idle, out long kernel, out long user);
        [DllImport("kernel32.dll")] public static extern bool GetSystemPowerStatus(out SYSTEM_POWER_STATUS s);
        [DllImport("user32.dll")] static extern uint GetGuiResources(IntPtr h, uint flags);
        [DllImport("user32.dll")] static extern bool EnumWindows(EnumWindowsProc cb, IntPtr lParam);
        [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
        [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr hWnd);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowTextW(IntPtr hWnd, StringBuilder sb, int max);
        [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
        [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr hWnd);
        [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int cmd);
        [DllImport("user32.dll")] public static extern bool PostMessageW(IntPtr hWnd, uint msg, IntPtr w, IntPtr l);
        [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr hWnd, IntPtr after, int x, int y, int cx, int cy, uint flags);
        [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out RECT r);
        [DllImport("user32.dll")] static extern bool EnumDisplayMonitors(IntPtr hdc, IntPtr clip, MonitorEnumProc cb, IntPtr data);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern bool GetMonitorInfoW(IntPtr hMon, ref MONITORINFOEX mi);
        [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr ctx);
        [DllImport("shcore.dll")] static extern int GetDpiForMonitor(IntPtr hMon, int type, out uint dpiX, out uint dpiY);
        [DllImport("cfgmgr32.dll", CharSet = CharSet.Unicode)] static extern int CM_Locate_DevNodeW(out uint devInst, string id, uint flags);
        [DllImport("cfgmgr32.dll")] static extern int CM_Get_DevNode_PropertyW(uint devInst, ref DEVPROPKEY key, out uint type, byte[] buffer, ref uint size, uint flags);

        // Kök PID ve ona bağlı tüm alt süreçler (oluşturma zamanı denetimiyle, PID yeniden kullanımına karşı).
        public static List<ProcInfo> Tree(int rootPid)
        {
            var all = Snapshot();
            var byParent = new Dictionary<int, List<ProcInfo>>();
            ProcInfo root = null;
            foreach (var p in all)
            {
                if (p.Pid == rootPid) root = p;
                List<ProcInfo> l;
                if (!byParent.TryGetValue(p.ParentPid, out l)) { l = new List<ProcInfo>(); byParent[p.ParentPid] = l; }
                l.Add(p);
            }
            var result = new List<ProcInfo>();
            if (root == null) return result;
            Fill(root);
            var queue = new Queue<ProcInfo>();
            queue.Enqueue(root);
            while (queue.Count > 0)
            {
                var cur = queue.Dequeue();
                result.Add(cur);
                List<ProcInfo> kids;
                if (!byParent.TryGetValue(cur.Pid, out kids)) continue;
                foreach (var k in kids)
                {
                    if (k.Pid == cur.Pid) continue;
                    Fill(k);
                    if (k.Ok && cur.Ok && k.CreateTime < cur.CreateTime) continue;
                    queue.Enqueue(k);
                }
            }
            return result;
        }

        // Verilen PID kümesinden hâlâ yaşayanlar (kapanış sonrası artık süreç denetimi).
        public static List<int> Alive(int[] pids, long[] createTimes)
        {
            var alive = new List<int>();
            for (int i = 0; i < pids.Length; i++)
            {
                IntPtr h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pids[i]);
                if (h == IntPtr.Zero) continue;
                long c, e, k, u;
                if (GetProcessTimes(h, out c, out e, out k, out u) && c == createTimes[i] && e == 0) alive.Add(pids[i]);
                CloseHandle(h);
            }
            return alive;
        }

        public static List<ProcInfo> Snapshot()
        {
            var list = new List<ProcInfo>();
            IntPtr snap = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
            if (snap == IntPtr.Zero || snap == new IntPtr(-1)) return list;
            var e = new PROCESSENTRY32W();
            e.dwSize = (uint)Marshal.SizeOf(typeof(PROCESSENTRY32W));
            if (Process32FirstW(snap, ref e))
            {
                do
                {
                    var p = new ProcInfo();
                    p.Pid = (int)e.th32ProcessID;
                    p.ParentPid = (int)e.th32ParentProcessID;
                    p.Name = e.szExeFile;
                    p.Threads = (int)e.cntThreads;
                    list.Add(p);
                } while (Process32NextW(snap, ref e));
            }
            CloseHandle(snap);
            return list;
        }

        public static void Fill(ProcInfo p)
        {
            if (p.Ok) return;
            IntPtr h = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, p.Pid);
            if (h == IntPtr.Zero) return;
            try
            {
                long c, e, k, u;
                if (!GetProcessTimes(h, out c, out e, out k, out u)) return;
                p.CreateTime = c;
                p.CpuTime100ns = k + u;
                var m = new PMC_EX2();
                m.cb = (uint)Marshal.SizeOf(typeof(PMC_EX2));
                if (K32GetProcessMemoryInfo(h, ref m, m.cb))
                {
                    p.WorkingSet = (long)m.WorkingSetSize.ToUInt64();
                    p.PeakWorkingSet = (long)m.PeakWorkingSetSize.ToUInt64();
                    p.PrivateBytes = (long)m.PrivateUsage.ToUInt64();
                    p.PrivateWorkingSet = (long)m.PrivateWorkingSetSize.ToUInt64();
                }
                IO_COUNTERS io;
                if (GetProcessIoCounters(h, out io))
                {
                    p.ReadBytes = (long)io.ReadTransferCount;
                    p.WriteBytes = (long)io.WriteTransferCount;
                    p.OtherBytes = (long)io.OtherTransferCount;
                }
                uint hc;
                if (GetProcessHandleCount(h, out hc)) p.Handles = (int)hc;
                p.GdiObjects = (int)GetGuiResources(h, 0);
                p.UserObjects = (int)GetGuiResources(h, 1);
                p.Ok = true;
            }
            finally { CloseHandle(h); }
        }

        [StructLayout(LayoutKind.Sequential)]
        struct MEMORYSTATUSEX
        {
            public uint dwLength;
            public uint dwMemoryLoad;
            public ulong ullTotalPhys;
            public ulong ullAvailPhys;
            public ulong ullTotalPageFile;
            public ulong ullAvailPageFile;
            public ulong ullTotalVirtual;
            public ulong ullAvailVirtual;
            public ulong ullAvailExtendedVirtual;
        }

        [DllImport("kernel32.dll")] static extern bool GlobalMemoryStatusEx(ref MEMORYSTATUSEX m);

        // Sistemde kullanılabilir fiziksel bellek (bayt). Uygulamanın gerçek, paylaşılan sayfaları
        // bir kez sayan ek maliyetini kaba olarak tahmin etmek için açılış öncesi/sonrası karşılaştırılır.
        public static long AvailablePhysical()
        {
            var m = new MEMORYSTATUSEX();
            m.dwLength = (uint)Marshal.SizeOf(typeof(MEMORYSTATUSEX));
            GlobalMemoryStatusEx(ref m);
            return (long)m.ullAvailPhys;
        }

        [DllImport("kernel32.dll", SetLastError = true)] static extern bool K32QueryWorkingSet(IntPtr h, IntPtr pv, int cb);

        // Çalışma kümesindeki sayfaları sayar: {özel bayt, paylaşılan bayt, orantılı bayt}.
        // Orantılı bellek, paylaşılan her sayfayı paylaşan süreç sayısına böler (PSS benzeri).
        // Windows paylaşım sayısını en çok 7 olarak verdiği için sonuç bir üst sınırdır.
        public static long[] Proportional(int pid)
        {
            IntPtr h = OpenProcess(0x0400 | 0x0010, false, pid);
            if (h == IntPtr.Zero) return null;
            try
            {
                int size = 1 << 21;
                for (int attempt = 0; attempt < 6; attempt++)
                {
                    IntPtr buf = Marshal.AllocHGlobal(size);
                    try
                    {
                        if (K32QueryWorkingSet(h, buf, size))
                        {
                            long n = Marshal.ReadIntPtr(buf).ToInt64();
                            long priv = 0, shared = 0; double pss = 0;
                            for (long i = 0; i < n; i++)
                            {
                                long v = Marshal.ReadIntPtr(buf, (int)(IntPtr.Size * (i + 1))).ToInt64();
                                if ((v & 0x100) == 0) { priv += 4096; pss += 4096; }
                                else
                                {
                                    int sc = (int)((v >> 5) & 7);
                                    if (sc < 1) sc = 1;
                                    shared += 4096; pss += 4096.0 / sc;
                                }
                            }
                            return new long[] { priv, shared, (long)pss };
                        }
                        if (Marshal.GetLastWin32Error() != 24) return null;
                        long need = Marshal.ReadIntPtr(buf).ToInt64();
                        size = (int)Math.Max(size * 2L, (need + 4096) * IntPtr.Size);
                    }
                    finally { Marshal.FreeHGlobal(buf); }
                }
                return null;
            }
            finally { CloseHandle(h); }
        }

        public static long[] SystemTimes()
        {
            long idle, kernel, user;
            GetSystemTimes(out idle, out kernel, out user);
            return new long[] { idle, kernel, user };
        }

        // PID'e ait görünür ve başlığı olan ilk üst düzey pencere.
        public static IntPtr MainWindow(int pid)
        {
            IntPtr found = IntPtr.Zero;
            EnumWindows(delegate (IntPtr hWnd, IntPtr l)
            {
                uint wp;
                GetWindowThreadProcessId(hWnd, out wp);
                if (wp != (uint)pid || !IsWindowVisible(hWnd)) return true;
                var sb = new StringBuilder(256);
                if (GetWindowTextW(hWnd, sb, 256) == 0) return true;
                found = hWnd;
                return false;
            }, IntPtr.Zero);
            return found;
        }

        public static int ForegroundPid()
        {
            uint pid;
            GetWindowThreadProcessId(GetForegroundWindow(), out pid);
            return (int)pid;
        }

        public static List<MonitorInfo> Monitors()
        {
            var list = new List<MonitorInfo>();
            IntPtr old = SetThreadDpiAwarenessContext(new IntPtr(-4));
            try
            {
                EnumDisplayMonitors(IntPtr.Zero, IntPtr.Zero, delegate (IntPtr hMon, IntPtr hdc, ref RECT rc, IntPtr d)
                {
                    var mi = new MONITORINFOEX();
                    mi.cbSize = Marshal.SizeOf(typeof(MONITORINFOEX));
                    GetMonitorInfoW(hMon, ref mi);
                    uint dx, dy;
                    GetDpiForMonitor(hMon, 0, out dx, out dy);
                    var m = new MonitorInfo();
                    m.Device = mi.szDevice;
                    m.Width = mi.rcMonitor.Right - mi.rcMonitor.Left;
                    m.Height = mi.rcMonitor.Bottom - mi.rcMonitor.Top;
                    m.Left = mi.rcMonitor.Left; m.Top = mi.rcMonitor.Top; m.Right = mi.rcMonitor.Right; m.Bottom = mi.rcMonitor.Bottom;
                    m.Dpi = (int)dx;
                    m.Primary = (mi.dwFlags & 1) != 0;
                    list.Add(m);
                    return true;
                }, IntPtr.Zero);
            }
            finally { if (old != IntPtr.Zero) SetThreadDpiAwarenessContext(old); }
            return list;
        }

        // --- Klavye girişi (yalnız editör ölçümünde) ---------------------------
        // Her tuştan önce PraxByte penceresinin ön planda olduğu doğrulanır; değilse hiçbir tuş
        // gönderilmez ve false döner. Böylece giriş yanlışlıkla başka bir uygulamaya gitmez.
        [StructLayout(LayoutKind.Sequential)]
        struct MOUSEINPUT { public int dx, dy; public uint mouseData, dwFlags, time; public IntPtr dwExtraInfo; }
        [StructLayout(LayoutKind.Sequential)]
        struct KEYBDINPUT { public ushort wVk, wScan; public uint dwFlags, time; public IntPtr dwExtraInfo; }
        [StructLayout(LayoutKind.Explicit)]
        struct InputUnion { [FieldOffset(0)] public MOUSEINPUT mi; [FieldOffset(0)] public KEYBDINPUT ki; }
        [StructLayout(LayoutKind.Sequential)]
        struct INPUT { public uint type; public InputUnion u; }
        [DllImport("user32.dll", SetLastError = true)] static extern uint SendInput(uint n, INPUT[] inputs, int size);

        const uint INPUT_KEYBOARD = 1, KEYEVENTF_KEYUP = 0x2, KEYEVENTF_UNICODE = 0x4;

        static INPUT Key(ushort vk, ushort scan, uint flags)
        {
            var i = new INPUT { type = INPUT_KEYBOARD };
            i.u.ki = new KEYBDINPUT { wVk = vk, wScan = scan, dwFlags = flags };
            return i;
        }

        public static bool SendUnicodeChar(IntPtr hwnd, char c)
        {
            if (GetForegroundWindow() != hwnd) return false;
            OdagiDuzelt();
            var inputs = new[] { Key(0, c, KEYEVENTF_UNICODE), Key(0, c, KEYEVENTF_UNICODE | KEYEVENTF_KEYUP) };
            return SendInput((uint)inputs.Length, inputs, Marshal.SizeOf(typeof(INPUT))) == inputs.Length;
        }

        // Değiştirici tuşlar (ör. Ctrl 0x11, Alt 0x12) basılı tutulurken tek bir sanal tuş gönderir.
        [DllImport("user32.dll")] static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool attach);
        [DllImport("user32.dll")] static extern bool BringWindowToTop(IntPtr hWnd);
        [DllImport("kernel32.dll")] static extern uint GetCurrentThreadId();

        // Arka plandaki ölçüm sürecinin odak isteği Windows tarafından reddedilebilir. Bu yöntem
        // yalnız istek sırasında giriş kuyruklarını geçici bağlar; sistem ayarı değiştirmez.
        public static bool ForceForeground(IntPtr hwnd)
        {
            if (GetForegroundWindow() == hwnd) return true;
            uint ignored;
            uint fgThread = GetWindowThreadProcessId(GetForegroundWindow(), out ignored);
            uint me = GetCurrentThreadId();
            bool attached = fgThread != 0 && fgThread != me && AttachThreadInput(me, fgThread, true);
            try { BringWindowToTop(hwnd); SetForegroundWindow(hwnd); }
            finally { if (attached) AttachThreadInput(me, fgThread, false); }
            return GetForegroundWindow() == hwnd;
        }

        [StructLayout(LayoutKind.Sequential)]
        struct OdakBilgisi { public int size, flags; public IntPtr active, focus, capture, menu, move, caret; public int l, t, r, b; }
        [DllImport("user32.dll")] static extern bool GetGUIThreadInfo(uint tid, ref OdakBilgisi g);
        [DllImport("user32.dll", CharSet = CharSet.Unicode, EntryPoint = "GetClassNameW")] static extern int OdakSinifi(IntPtr h, System.Text.StringBuilder s, int n);
        [DllImport("user32.dll", EntryPoint = "GetParent")] static extern IntPtr OdakUstu(IntPtr h);
        [DllImport("user32.dll", EntryPoint = "SetFocus")] static extern IntPtr OdakVer(IntPtr h);

        // UI Otomasyonu bir düğmeye bastığında WebView2 bazen klavye odağını, erişilebilirlik için tuttuğu
        // Chrome_RenderWidgetHostHWND penceresine verir ve tuşlar sayfaya ulaşmaz (0124 ölçümü). Klavye ya da
        // mouse kullanan kişide bu olmaz: odak üst penceredir. Tuş göndermeden önce aynı duruma dönülür.
        static void OdagiDuzelt()
        {
            var g = new OdakBilgisi(); g.size = Marshal.SizeOf(typeof(OdakBilgisi));
            if (!GetGUIThreadInfo(0, ref g) || g.focus == IntPtr.Zero) return;
            var ad = new System.Text.StringBuilder(64);
            OdakSinifi(g.focus, ad, 64);
            if (ad.ToString() != "Chrome_RenderWidgetHostHWND") return;
            uint pid, sahip = GetWindowThreadProcessId(g.focus, out pid), ben = GetCurrentThreadId();
            if (!AttachThreadInput(ben, sahip, true)) return;
            try { OdakVer(OdakUstu(g.focus)); } finally { AttachThreadInput(ben, sahip, false); }
            System.Threading.Thread.Sleep(60);
        }

        public static bool SendKey(IntPtr hwnd, ushort[] modifiers, ushort vk)
        {
            if (GetForegroundWindow() != hwnd) return false;
            OdagiDuzelt();
            var list = new List<INPUT>();
            foreach (var m in modifiers) list.Add(Key(m, 0, 0));
            list.Add(Key(vk, 0, 0));
            list.Add(Key(vk, 0, KEYEVENTF_KEYUP));
            for (int k = modifiers.Length - 1; k >= 0; k--) list.Add(Key(modifiers[k], 0, KEYEVENTF_KEYUP));
            var inputs = list.ToArray();
            return SendInput((uint)inputs.Length, inputs, Marshal.SizeOf(typeof(INPUT))) == inputs.Length;
        }

        // Aygıtın en son güç durumu (1=D0 ... 4=D3). PnP önbelleğinden okunur, sürücüye komut gönderilmez.
        public static int DevicePowerState(string instanceId)
        {
            uint dev;
            if (CM_Locate_DevNodeW(out dev, instanceId, 0) != 0) return -1;
            var key = new DEVPROPKEY();
            key.fmtid = new Guid("a45c254e-df1c-4efd-8020-67d146a850e0");
            key.pid = 32;
            var buf = new byte[64];
            uint size = (uint)buf.Length, type;
            if (CM_Get_DevNode_PropertyW(dev, ref key, out type, buf, ref size, 0) != 0 || size < 8) return -1;
            return BitConverter.ToInt32(buf, 4);
        }
    }
}
