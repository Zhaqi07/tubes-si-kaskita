import { useEffect, useState } from "react";
import { Eye, Check, X, ImageOff } from "lucide-react";
import api, { BASE_URL } from "../../services/api";

const formatRupiah = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num || 0);

export default function VerifikasiPembayaran() {
  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [imgError, setImgError] = useState(false);

  const fetchVerifikasi = async () => {
    try {
      const res = await api.get("/admin/verifikasi");
      setList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchVerifikasi();
  }, []);

  const handleAction = async (id, status) => {
    try {
      await api.patch(`/admin/pembayaran/${id}/verifikasi`, {
        status_pembayaran: status,
      });
      setSelected(null);
      fetchVerifikasi();
    } catch (err) {
      alert(
        err.response?.data?.message || "Gagal memperbarui status pembayaran.",
      );
    }
  };

  const openModal = (item) => {
    setImgError(false);
    setSelected(item);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Verifikasi Pembayaran Iuran
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Periksa detail transfer dan foto bukti pembayaran sebelum memvalidasi
          status iuran.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Anggota</th>
                <th className="py-3 px-4 font-medium">Periode</th>
                <th className="py-3 px-4 font-medium">Metode</th>
                <th className="py-3 px-4 font-medium">Nominal</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">
                  Detail & Bukti
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((item) => (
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
                    <button
                      onClick={() => openModal(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer"
                    >
                      <Eye size={14} /> Periksa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Verifikasi Transfer */}
      {selected && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Detail Verifikasi Pembayaran
              </h3>
              <button
                onClick={() => setSelected(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 p-4 rounded-xl">
              <div>
                <p className="text-xs text-slate-400">Nama Anggota</p>
                <p className="font-semibold text-slate-900">
                  {selected.nama_lengkap}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Periode Tagihan</p>
                <p className="font-semibold text-slate-900">
                  {selected.periode_tagihan}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Bank Pengirim</p>
                <p className="font-medium text-slate-800">
                  {selected.nama_bank || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Pemilik Rekening</p>
                <p className="font-medium text-slate-800">
                  {selected.pemilik_rekening || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Nomor Rekening</p>
                <p className="font-medium text-slate-800">
                  {selected.nomor_rekening || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Nominal Dibayar</p>
                <p className="font-bold text-blue-600">
                  {formatRupiah(selected.nominal_dibayar)}
                </p>
              </div>
            </div>

            {selected.cara_pembayaran === "Transfer" && (
              <div>
                <p className="text-xs font-medium text-slate-600 mb-2">
                  Foto Bukti Transfer:
                </p>
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-100 flex items-center justify-center min-h-48">
                  {selected.foto_bukti && !imgError ? (
                    <img
                      src={`${BASE_URL}/uploads/bukti_transfer/${selected.foto_bukti}`}
                      alt="Bukti Transfer"
                      onError={() => setImgError(true)}
                      className="max-h-72 object-contain"
                    />
                  ) : (
                    <div className="p-6 text-center text-slate-400 text-xs flex flex-col items-center gap-2">
                      <ImageOff size={24} />
                      <span>
                        File gambar ({selected.foto_bukti || "kosong"}) tidak
                        ditemukan di folder server/uploads.
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selected.status_pembayaran === "Pending" && (
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() =>
                    handleAction(selected.pembayaran_id, "Ditolak")
                  }
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium border border-rose-200 text-rose-600 hover:bg-rose-50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <X size={16} /> Tolak Pembayaran
                </button>
                <button
                  onClick={() => handleAction(selected.pembayaran_id, "Lunas")}
                  className="flex-1 py-2.5 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check size={16} /> Verifikasi & Lunas
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
