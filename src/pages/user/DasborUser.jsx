import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Wallet,
  ArrowUpRight,
  Receipt,
  Eye,
  X,
  ImageOff,
  ArrowRight,
} from "lucide-react";
import api, { BASE_URL } from "../../services/api";

const formatRupiah = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num || 0);

export default function DasborUser() {
  const user = JSON.parse(localStorage.getItem("kaskita_user") || "{}");
  const [tagihanList, setTagihanList] = useState([]);
  const [ringkasan, setRingkasan] = useState({
    total_pemasukan: 0,
    total_pengeluaran: 0,
    saldo_aktif: 0,
  });
  const [pengeluaranList, setPengeluaranList] = useState([]);
  const [previewNota, setPreviewNota] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [tagihanRes, lapRes, outRes] = await Promise.all([
          api.get(`/user/${user.user_id}/tagihan`),
          api.get("/laporan"),
          api.get("/pengeluaran"),
        ]);
        setTagihanList(tagihanRes.data);
        setRingkasan(lapRes.data.ringkasan);
        setPengeluaranList(outRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (user.user_id) fetchAll();
  }, [user.user_id]);

  if (loading)
    return (
      <div className="text-sm text-slate-500">Memuat data kas anggota...</div>
    );

  const tagihanTerbaru = tagihanList[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Halo, {user.nama_lengkap}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Pantau kewajiban iuran kas pribadi dan transparansi penggunaan dana
          himpunan.
        </p>
      </div>

      {/* 3 Kartu Ringkasan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase">
              Status Iuran Terbaru
            </span>
            <Receipt size={18} className="text-blue-600" />
          </div>
          {tagihanTerbaru ? (
            <div className="flex items-center justify-between mt-1">
              <div>
                <p className="text-lg font-bold text-slate-900">
                  {tagihanTerbaru.periode_tagihan}
                </p>
                <p className="text-xs text-slate-500">
                  {formatRupiah(tagihanTerbaru.nominal_total)}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                  tagihanTerbaru.status_pembayaran === "Lunas"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : tagihanTerbaru.status_pembayaran === "Pending"
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                {tagihanTerbaru.status_pembayaran}
              </span>
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              Belum ada tagihan diterbitkan.
            </p>
          )}
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase">
              Total Saldo Kas Himpunan
            </span>
            <Wallet size={18} className="text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900">
            {formatRupiah(ringkasan.saldo_aktif)}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase">
              Total Pengeluaran Kas
            </span>
            <ArrowUpRight size={18} className="text-rose-600" />
          </div>
          <p className="text-2xl font-bold text-rose-600">
            {formatRupiah(ringkasan.total_pengeluaran)}
          </p>
        </div>
      </div>

      {/* Tabel Status Iuran Saya */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Tagihan Iuran Saya</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Daftar kewajiban iuran bulanan atas nama akun Anda.
            </p>
          </div>
          <Link
            to="/user/tagihan"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            Bayar Iuran <ArrowRight size={16} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Periode</th>
                <th className="py-3 px-4 font-medium">Nominal</th>
                <th className="py-3 px-4 font-medium">Metode</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tagihanList.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-6 text-center text-slate-400">
                    Belum ada tagihan tercatat.
                  </td>
                </tr>
              ) : (
                tagihanList.map((item) => (
                  <tr key={item.tagihan_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {item.periode_tagihan}
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {formatRupiah(item.nominal_total)}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {item.cara_pembayaran || "-"}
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
                      {(item.status_pembayaran === "Belum Lunas" ||
                        item.status_pembayaran === "Ditolak") && (
                        <Link
                          to="/user/tagihan"
                          className="inline-block px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700"
                        >
                          Upload Bukti
                        </Link>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabel Transparansi Pengeluaran Organisasi */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">
            Transparansi Pengeluaran Kas Organisasi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Seluruh anggota dapat memeriksa rincian penggunaan dana beserta foto
            nota belanja.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Tanggal</th>
                <th className="py-3 px-4 font-medium">Keperluan Belanja</th>
                <th className="py-3 px-4 font-medium">Toko / Vendor</th>
                <th className="py-3 px-4 font-medium">Nominal</th>
                <th className="py-3 px-4 font-medium text-right">Bukti Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pengeluaranList.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-6 text-center text-slate-400">
                    Belum ada catatan pengeluaran organisasi.
                  </td>
                </tr>
              ) : (
                pengeluaranList.map((pg) => (
                  <tr key={pg.pengeluaran_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {new Date(pg.tgl_pengeluaran).toLocaleDateString("id-ID")}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {pg.deskripsi_pengeluaran}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{pg.nama_toko}</td>
                    <td className="py-3 px-4 font-semibold text-rose-600 whitespace-nowrap">
                      {formatRupiah(pg.nominal_pengeluaran)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setImgError(false);
                          setPreviewNota(pg);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                      >
                        <Eye size={14} /> Lihat Nota
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Pratinjau Nota */}
      {previewNota && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">
                Nota Belanja • {previewNota.nama_toko}
              </h3>
              <button
                onClick={() => setPreviewNota(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center min-h-48">
              {previewNota.foto_nota && !imgError ? (
                <img
                  src={`${BASE_URL}/uploads/bukti_nota/${previewNota.foto_nota}`}
                  alt="Foto Nota"
                  onError={() => setImgError(true)}
                  className="max-h-80 object-contain"
                />
              ) : (
                <div className="p-6 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                  <ImageOff size={24} />
                  <span>
                    File nota ({previewNota.foto_nota}) tidak tersedia.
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
