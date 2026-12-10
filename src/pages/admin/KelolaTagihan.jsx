import { useEffect, useState } from "react";
import { Plus, Banknote, Search } from "lucide-react";
import api from "../../services/api";

const formatRupiah = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num || 0);

export default function KelolaTagihan() {
  const [tagihanList, setTagihanList] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [showModal, setShowModal] = useState(false);
  const [periode, setPeriode] = useState("November 2026");
  const [nominal, setNominal] = useState("20000");
  const [submitting, setSubmitting] = useState(false);

  const fetchTagihan = async () => {
    try {
      const res = await api.get("/admin/tagihan");
      setTagihanList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTagihan();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post("/admin/tagihan/generate", {
        periode_tagihan: periode,
        nominal_total: Number(nominal),
      });
      alert(res.data.message);
      setShowModal(false);
      fetchTagihan();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal membuat tagihan.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBayarTunai = async (item) => {
    if (
      !window.confirm(
        `Catat pembayaran TUNAI (${formatRupiah(item.nominal_total)}) untuk ${item.nama_lengkap} (${item.periode_tagihan})?`,
      )
    ) {
      return;
    }
    try {
      const res = await api.post("/admin/pembayaran/tunai", {
        user_id: item.user_id,
        tagihan_id: item.tagihan_id,
        nominal_dibayar: item.nominal_total,
      });
      alert(res.data.message);
      fetchTagihan();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal mencatat pembayaran tunai.");
    }
  };

  const filteredData = tagihanList.filter((item) => {
    const matchSearch =
      item.nama_lengkap.toLowerCase().includes(search.toLowerCase()) ||
      item.nim_id_anggota.includes(search) ||
      item.periode_tagihan.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      filterStatus === "Semua" || item.status_pembayaran === filterStatus;
    return matchSearch && matchStatus;
  });

  const getStatusBadge = (status) => {
    if (status === "Lunas")
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (status === "Pending")
      return "bg-amber-50 text-amber-700 border-amber-200";
    if (status === "Ditolak") return "bg-rose-50 text-rose-700 border-rose-200";
    return "bg-slate-100 text-slate-600 border-slate-200";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Tagihan Anggota
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Buat tagihan iuran bulanan dan catat pembayaran tunai secara
            langsung.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium cursor-pointer"
        >
          <Plus size={18} /> Buat Tagihan Bulanan
        </button>
      </div>

      {/* Filter & Pencarian */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-2.5 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama anggota, NIM, atau periode..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="Semua">Semua Status</option>
          <option value="Belum Lunas">Belum Lunas</option>
          <option value="Pending">Pending</option>
          <option value="Lunas">Lunas</option>
          <option value="Ditolak">Ditolak</option>
        </select>
      </div>

      {/* Tabel Tagihan */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">NIM</th>
                <th className="py-3 px-4 font-medium">Nama Anggota</th>
                <th className="py-3 px-4 font-medium">Periode</th>
                <th className="py-3 px-4 font-medium">Nominal</th>
                <th className="py-3 px-4 font-medium">Metode</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.map((item) => (
                <tr key={item.tagihan_id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 text-slate-500">
                    {item.nim_id_anggota}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {item.nama_lengkap}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {item.periode_tagihan}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {formatRupiah(item.nominal_total)}
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {item.cara_pembayaran || "-"}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusBadge(item.status_pembayaran)}`}
                    >
                      {item.status_pembayaran}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {(item.status_pembayaran === "Belum Lunas" ||
                      item.status_pembayaran === "Ditolak") && (
                      <button
                        onClick={() => handleBayarTunai(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        <Banknote size={14} /> Catat Tunai
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Generate Tagihan */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              Buat Tagihan Iuran Bulanan
            </h3>
            <p className="text-xs text-slate-500">
              Tagihan akan diterbitkan secara otomatis ke seluruh akun anggota
              yang terdaftar.
            </p>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Periode Tagihan
                </label>
                <input
                  type="text"
                  required
                  value={periode}
                  onChange={(e) => setPeriode(e.target.value)}
                  placeholder="Contoh: November 2026"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nominal Iuran (Rp)
                </label>
                <input
                  type="number"
                  required
                  min="1000"
                  value={nominal}
                  onChange={(e) => setNominal(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg text-sm border border-slate-300 text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg text-sm bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                >
                  {submitting ? "Menyimpan..." : "Terbitkan Tagihan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
