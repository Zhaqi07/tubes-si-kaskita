import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Receipt,
  CheckCircle2,
  Wallet,
  FileSpreadsheet,
  History,
  LogOut,
  Users,
  Menu,
  X,
} from "lucide-react";

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("kaskita_user") || "{}");
  const isAdmin = user.peran_id === 1;

  const adminMenus = [
    { name: "Dasbor", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Kelola Anggota", path: "/admin/anggota", icon: Users },
    { name: "Kelola Tagihan", path: "/admin/tagihan", icon: Receipt },
    {
      name: "Verifikasi Pembayaran",
      path: "/admin/verifikasi",
      icon: CheckCircle2,
    },
    { name: "Pengeluaran Kas", path: "/admin/pengeluaran", icon: Wallet },
    { name: "Laporan Keuangan", path: "/admin/laporan", icon: FileSpreadsheet },
  ];

  const userMenus = [
    { name: "Dasbor", path: "/user/dashboard", icon: LayoutDashboard },
    { name: "Tagihan Saya", path: "/user/tagihan", icon: Receipt },
    { name: "Riwayat Transaksi", path: "/user/riwayat", icon: History },
  ];

  const menus = isAdmin ? adminMenus : userMenus;

  const handleLogout = () => {
    localStorage.removeItem("kaskita_user");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800">
      {/* Overlay Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Kiri */}
      <aside
        className={`fixed h-screen inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center">
                K
              </div>
              <span className="font-bold text-lg tracking-tight text-slate-900">
                {isAdmin ? "KasKita Admin" : "KasKita"}
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-500"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="p-4 space-y-1">
            {menus.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-600"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`
                  }
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Konten Utama */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Topbar Atas */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <Menu size={20} />
          </button>

          <div className="hidden lg:block text-sm text-slate-500">
            Sistem Informasi Pengelolaan Kas Himpunan Mahasiswa
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-900">
                {user.nama_lengkap}
              </p>
              <p className="text-xs text-slate-500">
                {isAdmin
                  ? "Bendahara (Admin)"
                  : `Anggota • ${user.nim_id_anggota}`}
              </p>
            </div>
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center text-sm">
              {user.nama_lengkap?.charAt(0) || "U"}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer className="py-4 px-8 border-t border-slate-200 text-center text-xs text-slate-400 bg-white">
          KasKita • Sistem Manajemen Keuangan Organisasi Mahasiswa © 2026
        </footer>
      </div>
    </div>
  );
}
