import { useEffect, useState } from "react";
import { Upload, Eye, X, ImageOff } from "lucide-react";
import api, { BASE_URL } from "../../services/api";

const formatRupiah = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num || 0);

export default function PengeluaranKas() {
  const user = JSON.parse(localStorage.getItem("kaskita_user") || "{}");
  const [list, setList] = useState([]);
  const [previewNota, setPreviewNota] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    tgl_pengeluaran: new Date().toISOString().split("T")[0],
    nominal_pengeluaran: "",
    deskripsi_pengeluaran: "",
    nama_toko: "",
    nomor_nota: "",
    tanggal_nota: new Date().toISOString().split("T")[0],
  });
  const [fileNota, setFileNota] = useState(null);

  const fetchPengeluaran = async () => {
    try {
      const res = await api.get("/pengeluaran");
      setList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPengeluaran();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fileNota) return alert("Wajib melampirkan foto nota fisik!");

    const formData = new FormData();
    formData.append("bendahara_user_id", user.user_id);
    Object.entries(form).forEach(([key, val]) => formData.append(key, val));
    formData.append("foto_nota", fileNota);

    setSubmitting(true);
    try {
      const res = await api.post("/pengeluaran", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert(res.data.message);
      setForm({
        tgl_pengeluaran: new Date().toISOString().split("T")[0],
        nominal_pengeluaran: "",
        deskripsi_pengeluaran: "",
        nama_toko: "",
        nomor_nota: "",
        tanggal_nota: new Date().toISOString().split("T")[0],
      });
      setFileNota(null);
      e.target.reset();
      fetchPengeluaran();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal menyimpan pengeluaran.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Pengeluaran Kas Organisasi
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Catat setiap penggunaan dana kas lengkap dengan foto nota fisik
          sebagai bukti transparansi.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Catat Pengeluaran */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 h-fit">
          <h2 className="font-semibold text-slate-900 mb-4">
            Catat Pengeluaran Baru
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Tanggal Pengeluaran
              </label>
              <input
                type="date"
                required
                value={form.tgl_pengeluaran}
                onChange={(e) =>
                  setForm({ ...form, tgl_pengeluaran: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Nominal Pengeluaran (Rp)
              </label>
              <input
                type="number"
                required
                min="500"
                placeholder="Contoh: 75000"
                value={form.nominal_pengeluaran}
                onChange={(e) =>
                  setForm({ ...form, nominal_pengeluaran: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Deskripsi Keperluan
              </label>
              <textarea
                rows="2"
                required
                placeholder="Contoh: Pembelian konsumsi rapat proker"
                value={form.deskripsi_pengeluaran}
                onChange={(e) =>
                  setForm({ ...form, deskripsi_pengeluaran: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Nama Toko
                </label>
                <input
                  type="text"
                  required
                  placeholder="Toko ATK"
                  value={form.nama_toko}
                  onChange={(e) =>
                    setForm({ ...form, nama_toko: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Nomor Nota
                </label>
                <input
                  type="text"
                  required
                  placeholder="INV-001"
                  value={form.nomor_nota}
                  onChange={(e) =>
                    setForm({ ...form, nomor_nota: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Tanggal pada Nota
              </label>
              <input
                type="date"
                required
                value={form.tanggal_nota}
                onChange={(e) =>
                  setForm({ ...form, tanggal_nota: e.target.value })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Foto Nota Fisik (JPG/PNG, Maks. 5 MB)
              </label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-4 cursor-pointer hover:bg-slate-50">
                <Upload size={20} className="text-slate-400 mb-1" />
                <span className="text-xs text-slate-600 text-center">
                  {fileNota ? fileNota.name : "Klik untuk pilih foto nota"}
                </span>
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  required
                  onChange={(e) => setFileNota(e.target.files[0])}
                  className="hidden"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg cursor-pointer disabled:opacity-50"
            >
              {submitting ? "Menyimpan..." : "Simpan Pengeluaran"}
            </button>
          </form>
        </div>

        {/* Tabel Riwayat Pengeluaran */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden h-fit">
          <div className="p-5 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900">
              Riwayat Pengeluaran Kas
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-medium">Tanggal</th>
                  <th className="py-3 px-4 font-medium">Keterangan & Toko</th>
                  <th className="py-3 px-4 font-medium">Nominal</th>
                  <th className="py-3 px-4 font-medium text-right">Nota</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((item) => (
                  <tr key={item.pengeluaran_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {new Date(item.tgl_pengeluaran).toLocaleDateString(
                        "id-ID",
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-900">
                        {item.deskripsi_pengeluaran}
                      </p>
                      <p className="text-xs text-slate-400">
                        {item.nama_toko} • No. {item.nomor_nota}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-semibold text-rose-600 whitespace-nowrap">
                      - {formatRupiah(item.nominal_pengeluaran)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setImgError(false);
                          setPreviewNota(item);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer"
                      >
                        <Eye size={14} /> Lihat Nota
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Pratinjau Nota */}
      {previewNota && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                Bukti Nota • {previewNota.nama_toko}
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
                    File nota ({previewNota.foto_nota}) belum ada di folder
                    server/uploads.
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
