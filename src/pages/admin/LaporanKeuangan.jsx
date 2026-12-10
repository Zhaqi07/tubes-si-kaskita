import { useEffect, useState } from "react";
import { Download, Eye, X, ImageOff } from "lucide-react";
import api, { BASE_URL } from "../../services/api";

const formatRupiah = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num || 0);

export default function LaporanKeuangan() {
  const [data, setData] = useState({
    ringkasan: { total_pemasukan: 0, total_pengeluaran: 0, saldo_aktif: 0 },
    jurnal: [],
  });
  const [filterKategori, setFilterKategori] = useState("Semua");
  const [lampiran, setLampiran] = useState(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    api
      .get("/laporan")
      .then((res) => setData(res.data))
      .catch(console.error);
  }, []);

  const filteredJurnal = data.jurnal.filter(
    (row) => filterKategori === "Semua" || row.kategori === filterKategori,
  );

  const exportCSV = () => {
    const headers = ["Tanggal", "Keterangan", "Kategori", "Metode", "Nominal"];
    const rows = filteredJurnal.map((r) => [
      new Date(r.tanggal).toLocaleDateString("id-ID"),
      `"${r.keterangan}"`,
      r.kategori,
      r.metode,
      r.nominal,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "Laporan_Keuangan_KasKita_2026.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Laporan Keuangan (Jurnal Kas)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Rekapitulasi otomatis arus kas masuk (Debet) dan keluar (Kredit)
            organisasi.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium cursor-pointer"
        >
          <Download size={18} /> Ekspor Laporan (CSV/Excel)
        </button>
      </div>

      {/* Ringkasan Saldo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Total Pemasukan (Debet)
          </p>
          <p className="text-xl font-bold text-emerald-600 mt-1">
            {formatRupiah(data.ringkasan.total_pemasukan)}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Total Pengeluaran (Kredit)
          </p>
          <p className="text-xl font-bold text-rose-600 mt-1">
            {formatRupiah(data.ringkasan.total_pengeluaran)}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500 uppercase">
            Saldo Akhir Kas
          </p>
          <p className="text-xl font-bold text-blue-600 mt-1">
            {formatRupiah(data.ringkasan.saldo_aktif)}
          </p>
        </div>
      </div>

      {/* Filter & Tabel Jurnal */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <span className="font-semibold text-sm text-slate-900">
            Jurnal Transaksi Kas
          </span>
          <select
            value={filterKategori}
            onChange={(e) => setFilterKategori(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
          >
            <option value="Semua">Semua Arus Kas</option>
            <option value="Debet">Debet (Pemasukan)</option>
            <option value="Kredit">Kredit (Pengeluaran)</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Tanggal</th>
                <th className="py-3 px-4 font-medium">Keterangan Transaksi</th>
                <th className="py-3 px-4 font-medium">Kategori</th>
                <th className="py-3 px-4 font-medium">Metode</th>
                <th className="py-3 px-4 font-medium">Nominal</th>
                <th className="py-3 px-4 font-medium text-right">Bukti</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredJurnal.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                    {new Date(row.tanggal).toLocaleDateString("id-ID")}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {row.keterangan}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        row.kategori === "Debet"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {row.kategori}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500">{row.metode}</td>
                  <td
                    className={`py-3 px-4 font-semibold whitespace-nowrap ${
                      row.kategori === "Debet"
                        ? "text-emerald-600"
                        : "text-rose-600"
                    }`}
                  >
                    {row.kategori === "Debet" ? "+" : "-"}{" "}
                    {formatRupiah(row.nominal)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {row.lampiran ? (
                      <button
                        onClick={() => {
                          setImgError(false);
                          setLampiran(row);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline cursor-pointer"
                      >
                        <Eye size={14} /> Lihat
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Tunai</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Lampiran */}
      {lampiran && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">
                {lampiran.keterangan}
              </h3>
              <button
                onClick={() => setLampiran(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center min-h-48">
              {!imgError ? (
                <img
                  src={`${BASE_URL}/uploads/${lampiran.folder}/${lampiran.lampiran}`}
                  alt="Lampiran"
                  onError={() => setImgError(true)}
                  className="max-h-80 object-contain"
                />
              ) : (
                <div className="p-6 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <ImageOff size={24} />
                  <span>
                    File lampiran simulasi ({lampiran.lampiran}) belum diunggah.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
