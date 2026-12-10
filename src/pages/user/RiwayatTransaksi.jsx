import { useEffect, useState } from "react";
import { Eye, X, ImageOff } from "lucide-react";
import api, { BASE_URL } from "../../services/api";

const formatRupiah = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num || 0);

export default function RiwayatTransaksi() {
  const user = JSON.parse(localStorage.getItem("kaskita_user") || "{}");
  const [riwayatPribadi, setRiwayatPribadi] = useState([]);
  const [jurnalUmum, setJurnalUmum] = useState([]);
  const [previewImg, setPreviewImg] = useState(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tagihanRes, lapRes] = await Promise.all([
          api.get(`/user/${user.user_id}/tagihan`),
          api.get("/laporan"),
        ]);
        setRiwayatPribadi(
          tagihanRes.data.filter((t) => t.pembayaran_id !== null),
        );
        setJurnalUmum(lapRes.data.jurnal);
      } catch (err) {
        console.error(err);
      }
    };
    if (user.user_id) fetchData();
  }, [user.user_id]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Riwayat Transaksi & Laporan Kas
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Catatan seluruh setoran iuran Anda dan rekap jurnal arus kas
          organisasi secara real-time.
        </p>
      </div>

      {/* Tabel Riwayat Pembayaran Iuran Pribadi */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">
            Riwayat Pembayaran Iuran Saya
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Periode</th>
                <th className="py-3 px-4 font-medium">Tanggal Bayar</th>
                <th className="py-3 px-4 font-medium">Metode & Rekening</th>
                <th className="py-3 px-4 font-medium">Nominal</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Resi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {riwayatPribadi.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-6 text-center text-slate-400">
                    Anda belum memiliki riwayat transaksi pembayaran.
                  </td>
                </tr>
              ) : (
                riwayatPribadi.map((item) => (
                  <tr key={item.pembayaran_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {item.periode_tagihan}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {item.tgl_pembayaran
                        ? new Date(item.tgl_pembayaran).toLocaleDateString(
                            "id-ID",
                          )
                        : "-"}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {item.cara_pembayaran}
                      {item.nama_bank
                        ? ` (${item.nama_bank} - ${item.nomor_rekening})`
                        : ""}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {formatRupiah(item.nominal_total)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                          item.status_pembayaran === "Lunas"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : item.status_pembayaran === "Pending"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        {item.status_pembayaran}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {item.foto_bukti ? (
                        <button
                          onClick={() => {
                            setImgError(false);
                            setPreviewImg({
                              title: `Bukti Transfer • ${item.periode_tagihan}`,
                              url: `${BASE_URL}/uploads/bukti_transfer/${item.foto_bukti}`,
                            });
                          }}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline cursor-pointer"
                        >
                          <Eye size={14} /> Lihat Resi
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Tunai</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabel Jurnal Keuangan Himpunan (Read-Only) */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">
            Jurnal Keuangan Kas Himpunan (Real-Time)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Tanggal</th>
                <th className="py-3 px-4 font-medium">Keterangan</th>
                <th className="py-3 px-4 font-medium">Arus Kas</th>
                <th className="py-3 px-4 font-medium">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jurnalUmum.map((row, idx) => (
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Pratinjau Gambar */}
      {previewImg && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">
                {previewImg.title}
              </h3>
              <button
                onClick={() => setPreviewImg(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center min-h-48">
              {!imgError ? (
                <img
                  src={previewImg.url}
                  alt="Lampiran"
                  onError={() => setImgError(true)}
                  className="max-h-80 object-contain"
                />
              ) : (
                <div className="p-6 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <ImageOff size={24} />
                  <span>Gambar lampiran tidak ditemukan.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
