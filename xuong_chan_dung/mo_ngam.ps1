# Mo chuong trinh tren mot desktop an cua Windows: khong hien cua so, khong gianh chuot phim. In ra ma tien trinh.
param([string]$Lenh)
Add-Type -TypeDefinition @'
using System; using System.Runtime.InteropServices;
public static class Ngam {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] struct SI { public int cb; public string r, desktop, title; public int x, y, xs, ys, xc, yc, fill, flags; public short show, r2; public IntPtr r3, i, o, e; }
  [StructLayout(LayoutKind.Sequential)] struct PI { public IntPtr p, t; public int pid, tid; }
  [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern IntPtr CreateDesktop(string n, IntPtr d, IntPtr m, int f, uint a, IntPtr s);
  [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern bool CreateProcess(string a, string c, IntPtr p, IntPtr t, bool h, uint f, IntPtr e, string d, ref SI s, out PI i);
  public static int Mo(string lenh) {
    if (CreateDesktop("thu_mod", IntPtr.Zero, IntPtr.Zero, 0, 0x10000000, IntPtr.Zero) == IntPtr.Zero) throw new Exception("CreateDesktop " + Marshal.GetLastWin32Error());
    var s = new SI(); s.cb = Marshal.SizeOf(typeof(SI)); s.desktop = "thu_mod"; PI i;
    if (!CreateProcess(null, lenh, IntPtr.Zero, IntPtr.Zero, false, 0, IntPtr.Zero, null, ref s, out i)) throw new Exception("CreateProcess " + Marshal.GetLastWin32Error());
    System.Threading.Thread.Sleep(3000); return i.pid; // giu desktop toi khi tien trinh da gan vao
  }
}
'@
[Ngam]::Mo($Lenh)
