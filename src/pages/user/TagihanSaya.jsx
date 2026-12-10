import { useEffect, useState } from "react";
import { Upload, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import api from "../../services/api";

const formatRupiah = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(num || 0);

export default function TagihanSaya() {
  const user = JSON.parse(localStorage.getItem("kaskita_user") || "{}");
  const [tagihanList, setTagihanList] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [form, setForm] = useState({
    nama_bank: "",
    pemilik_rekening: user.nama_lengkap || "",
    nomor_rekening: "",
  });
  const [fileBukti, setFileBukti] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchTagihan = async () => {
    try {
      const res = await api.get(`/user/${user.user_id}/tagihan`);
      setTagihanList(res.data);
      if (res.data.length > 0 && !selectedId) {
        const unpaid = res.data.find(
          (t) =>
            t.status_pembayaran === "Belum Lunas" ||
            t.status_pembayaran === "Ditolak",
        );
        setSelectedId(String((unpaid || res.data[0]).tagihan_id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user.user_id) fetchTagihan();
  }, [user.user_id]);

  const activeTagihan = tagihanList.find(
    (t) => String(t.tagihan_id) === String(selectedId),
  );
  const canPay =
    activeTagihan &&
    (activeTagihan.status_pembayaran === "Belum Lunas" ||
      activeTagihan.status_pembayaran === "Ditolak");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeTagihan || !canPay) return;
    if (!fileBukti)
      return alert(
        "Silakan unggah foto bukti transfer (JPG/PNG) terlebih dahulu!",
      );

    const formData = new FormData();
    formData.append("user_id", user.user_id);
    formData.append("tagihan_id", activeTagihan.tagihan_id);
    formData.append("nominal_dibayar", activeTagihan.nominal_total);
    formData.append("nama_bank", form.nama_bank);
    formData.append("pemilik_rekening", form.pemilik_rekening);
    formData.append("nomor_rekening", form.nomor_rekening);
    formData.append("foto_bukti", fileBukti);

    setSubmitting(true);
    try {
      const res = await api.post("/pembayaran/transfer", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert(res.data.message);
      setFileBukti(null);
      e.target.reset();
      fetchTagihan();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal mengunggah bukti transfer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Tagihan & Pembayaran Iuran
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Pilih periode tagihan aktif dan unggah bukti transfer untuk
          diverifikasi oleh bendahara.
        </p>
      </div>

      {tagihanList.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
          Saat ini belum ada tagihan iuran untuk akun Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Kolom Kiri: Ringkasan Tagihan */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5 h-fit">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Ringkasan Tagihan
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Detail pembayaran yang perlu Anda lakukan.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 uppercase mb-1.5">
                Pilih Periode Tagihan
              </label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {tagihanList.map((t) => (
                  <option key={t.tagihan_id} value={t.tagihan_id}>
                    {t.periode_tagihan} — ({t.status_pembayaran})
                  </option>
                ))}
              </select>
            </div>

            {activeTagihan && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Periode</span>
                  <span className="font-semibold text-slate-900">
                    {activeTagihan.periode_tagihan}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Jumlah Tagihan</span>
                  <span className="text-xl font-bold text-blue-600">
                    {formatRupiah(activeTagihan.nominal_total)}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <span className="text-sm text-slate-500">Status</span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${
                      activeTagihan.status_pembayaran === "Lunas"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : activeTagihan.status_pembayaran === "Pending"
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                    }`}
                  >
                    {activeTagihan.status_pembayaran}
                  </span>
                </div>
              </div>
            )}

            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-blue-800 space-y-1">
              <p className="font-semibold">Informasi Rekening Kas Himpunan:</p>
              <p>Bank BCA • 8830129381 a.n. Bendahara Himpunan</p>
              <p className="text-blue-600">
                Atau bayar tunai langsung ke Bendahara saat kegiatan kampus.
              </p>
            </div>
          </div>

          {/* Kolom Kanan: Formulir Pembayaran Transfer */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Formulir Pembayaran Transfer
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Lengkapi data pengirim lalu unggah foto bukti transfer.
              </p>
            </div>

            {activeTagihan?.status_pembayaran === "Lunas" && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3 text-emerald-800 text-sm">
                <CheckCircle2
                  size={20}
                  className="shrink-0 mt-0.5 text-emerald-600"
                />
                <div>
                  <p className="font-semibold">
                    Tagihan Periode Ini Sudah Lunas
                  </p>
                  <p className="text-xs mt-0.5">
                    Pembayaran via {activeTagihan.cara_pembayaran} telah
                    terverifikasi.
                  </p>
                </div>
              </div>
            )}

            {activeTagihan?.status_pembayaran === "Pending" && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-800 text-sm">
                <Clock size={20} className="shrink-0 mt-0.5 text-amber-600" />
                <div>
                  <p className="font-semibold">Menunggu Verifikasi Bendahara</p>
                  <p className="text-xs mt-0.5">
                    Bukti transfer Anda sedang diperiksa oleh bendahara.
                  </p>
                </div>
              </div>
            )}

            {activeTagihan?.status_pembayaran === "Ditolak" && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-800 text-sm">
                <AlertCircle
                  size={20}
                  className="shrink-0 mt-0.5 text-rose-600"
                />
                <div>
                  <p className="font-semibold">Pembayaran Sebelumnya Ditolak</p>
                  <p className="text-xs mt-0.5">
                    Silakan unggah ulang bukti transfer yang valid dan jelas di
                    bawah ini.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Nama Bank Pengirim
                </label>
                <input
                  type="text"
                  required
                  disabled={!canPay}
                  placeholder="Contoh: BCA / Mandiri / BRI / DANA"
                  value={form.nama_bank}
                  onChange={(e) =>
                    setForm({ ...form, nama_bank: e.target.value })
                  }
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Nama Pemilik Rekening
                </label>
                <input
                  type="text"
                  required
                  disabled={!canPay}
                  placeholder="Contoh: Andi Pratama"
                  value={form.pemilik_rekening}
                  onChange={(e) =>
                    setForm({ ...form, pemilik_rekening: e.target.value })
                  }
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Nomor Rekening
                </label>
                <input
                  type="text"
                  required
                  disabled={!canPay}
                  placeholder="Masukkan nomor rekening pengirim"
                  value={form.nomor_rekening}
                  onChange={(e) =>
                    setForm({ ...form, nomor_rekening: e.target.value })
                  }
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-lg disabled:bg-slate-100"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Unggah Bukti (JPG/PNG • Maks. 5 MB)
                </label>
                <label
                  className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 transition-colors ${
                    canPay
                      ? "border-slate-300 hover:bg-slate-50 cursor-pointer"
                      : "border-slate-200 bg-slate-100 cursor-not-allowed opacity-60"
                  }`}
                >
                  <Upload size={24} className="text-slate-400 mb-2" />
                  <span className="text-xs font-medium text-slate-700 text-center">
                    {fileBukti
                      ? fileBukti.name
                      : "Klik untuk memilih file foto bukti transfer"}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1">
                    Format JPG atau PNG (Maks 5 MB)
                  </span>
                  <input
                    type="file"
                    accept="image/png, image/jpeg"
                    disabled={!canPay}
                    onChange={(e) => setFileBukti(e.target.files[0])}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                disabled={!canPay || submitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
              >
                {submitting ? "Mengunggah Bukti..." : "Kirim Bukti Pembayaran"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
