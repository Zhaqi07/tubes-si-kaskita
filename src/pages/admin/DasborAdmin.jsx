import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  Check,
  X,
  ArrowRight,
} from "lucide-react";
import api from "../../services/api";

const formatRupiah = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num || 0);

export default function DasborAdmin() {
  const [ringkasan, setRingkasan] = useState({
    total_pemasukan: 0,
    total_pengeluaran: 0,
    saldo_aktif: 0,
    menunggu_verifikasi: 0,
  });
  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [lapRes, verifRes] = await Promise.all([
        api.get("/laporan"),
        api.get("/admin/verifikasi"),
      ]);
      setRingkasan(lapRes.data.ringkasan);
      setPendingList(
        verifRes.data.filter((item) => item.status_pembayaran === "Pending"),
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleQuickVerify = async (id, status) => {
    const label = status === "Lunas" ? "menyetujui" : "menolak";
    if (!window.confirm(`Yakin ingin ${label} pembayaran ini?`)) return;
    try {
      await api.patch(`/admin/pembayaran/${id}/verifikasi`, {
        status_pembayaran: status,
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal memproses verifikasi.");
    }
  };

  if (loading)
    return (
      <div className="text-sm text-slate-500">Memuat ringkasan keuangan...</div>
    );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Ringkasan Keuangan
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Pantau saldo kas organisasi dan verifikasi pembayaran iuran yang
          masuk.
        </p>
      </div>

      {/* 4 Kartu KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase">
              Total Saldo Aktif
            </span>
            <Wallet size={18} className="text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {formatRupiah(ringkasan.saldo_aktif)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase">
              Total Pemasukan
            </span>
            <ArrowDownLeft size={18} className="text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-emerald-600">
            {formatRupiah(ringkasan.total_pemasukan)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase">
              Total Pengeluaran
            </span>
            <ArrowUpRight size={18} className="text-rose-600" />
          </div>
          <p className="text-2xl font-bold text-rose-600">
            {formatRupiah(ringkasan.total_pengeluaran)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase">
              Menunggu Verifikasi
            </span>
            <Clock size={18} className="text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {ringkasan.menunggu_verifikasi} Transaksi
          </p>
        </div>
      </div>

      {/* Tabel Antrean Verifikasi */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Aktivitas Terbaru / Menunggu Verifikasi
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tinjau bukti transfer anggota dan lakukan aksi cepat approve atau
              reject.
            </p>
          </div>
          <Link
            to="/admin/verifikasi"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            Semua Antrean <ArrowRight size={16} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Nama Anggota</th>
                <th className="py-3 px-4 font-medium">Periode</th>
                <th className="py-3 px-4 font-medium">Metode</th>
                <th className="py-3 px-4 font-medium">Nominal</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingList.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    Tidak ada transaksi yang menunggu verifikasi saat ini.
                  </td>
                </tr>
              ) : (
                pendingList.map((item) => (
                  <tr key={item.pembayaran_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">
                        {item.nama_lengkap}
                      </p>
                      <p className="text-xs text-slate-400">
                        {item.nim_id_anggota}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {item.periode_tagihan}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {item.cara_pembayaran}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {formatRupiah(item.nominal_dibayar)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                        {item.status_pembayaran}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() =>
                          handleQuickVerify(item.pembayaran_id, "Lunas")
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <Check size={14} /> Approve
                      </button>
                      <button
                        onClick={() =>
                          handleQuickVerify(item.pembayaran_id, "Ditolak")
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <X size={14} /> Reject
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
