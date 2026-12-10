import { useEffect, useState } from "react";
import {
  UserPlus,
  Search,
  Pencil,
  Trash2,
  X,
  Eye,
  EyeOff,
  ShieldCheck,
  User,
} from "lucide-react";
import api from "../../services/api";

export default function KelolaAnggota() {
  const currentUser = JSON.parse(localStorage.getItem("kaskita_user") || "{}");
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("Semua");

  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    nama_lengkap: "",
    nim_id_anggota: "",
    peran_id: 2,
    email: "",
    password: "",
  });

  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openAddModal = () => {
    setEditUser(null);
    setShowPass(false);
    setForm({
      nama_lengkap: "",
      nim_id_anggota: "",
      peran_id: 2,
      email: "",
      password: "",
    });
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setEditUser(item);
    setShowPass(false);
    setForm({
      nama_lengkap: item.nama_lengkap,
      nim_id_anggota: item.nim_id_anggota,
      peran_id: item.peran_id,
      email: item.email,
      password: "",
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editUser) {
        const res = await api.put(`/admin/users/${editUser.user_id}`, {
          ...form,
          peran_id: Number(form.peran_id),
        });
        alert(res.data.message);
      } else {
        const res = await api.post("/admin/users", {
          ...form,
          peran_id: Number(form.peran_id),
        });
        alert(res.data.message);
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal menyimpan data anggota.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item) => {
    if (item.user_id === currentUser.user_id) {
      return alert(
        "Tidak dapat menghapus akun yang sedang Anda gunakan untuk login.",
      );
    }
    const confirmed = window.confirm(
      `Yakin ingin menghapus akun "${item.nama_lengkap}" (${item.nim_id_anggota})? Seluruh riwayat tagihan dan pembayarannya juga akan terhapus.`,
    );
    if (!confirmed) return;

    try {
      const res = await api.delete(`/admin/users/${item.user_id}`);
      alert(res.data.message);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal menghapus anggota.");
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.nama_lengkap.toLowerCase().includes(search.toLowerCase()) ||
      u.nim_id_anggota.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole =
      filterRole === "Semua" ||
      (filterRole === "Admin" && u.peran_id === 1) ||
      (filterRole === "Anggota" && u.peran_id === 2);
    return matchSearch && matchRole;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Anggota & Pengurus
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Tambah, ubah, hapus akun anggota himpunan, dan atur kredensial login
            pengguna.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium cursor-pointer"
        >
          <UserPlus size={18} /> Tambah Anggota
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
            placeholder="Cari nama lengkap, NIM, atau email..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="Semua">Semua Peran ({users.length})</option>
          <option value="Admin">Bendahara / Admin</option>
          <option value="Anggota">Anggota Himpunan</option>
        </select>
      </div>

      {/* Tabel Daftar Anggota */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">NIM / ID</th>
                <th className="py-3 px-4 font-medium">Nama Lengkap</th>
                <th className="py-3 px-4 font-medium">Email Login</th>
                <th className="py-3 px-4 font-medium">Peran Akun</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-400">
                    Data anggota tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((item) => (
                  <tr key={item.user_id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-slate-500 font-mono text-xs">
                      {item.nim_id_anggota}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {item.nama_lengkap}
                      {item.user_id === currentUser.user_id && (
                        <span className="ml-2 text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                          Akun Anda
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{item.email}</td>
                    <td className="py-3 px-4">
                      {item.peran_id === 1 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200">
                          <ShieldCheck size={13} /> Bendahara (Admin)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                          <User size={13} /> Anggota
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 cursor-pointer"
                      >
                        <Pencil size={13} /> Edit / Reset Password
                      </button>
                      {item.user_id !== currentUser.user_id && (
                        <button
                          onClick={() => handleDelete(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 size={13} /> Hapus
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Anggota & Kredensial */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                {editUser ? "Edit Anggota & Kredensial" : "Tambah Anggota Baru"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Nabil Musyaffa"
                  value={form.nama_lengkap}
                  onChange={(e) =>
                    setForm({ ...form, nama_lengkap: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    NIM / ID Anggota
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="103062400099"
                    value={form.nim_id_anggota}
                    onChange={(e) =>
                      setForm({ ...form, nim_id_anggota: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Hak Akses Peran
                  </label>
                  <select
                    value={form.peran_id}
                    onChange={(e) =>
                      setForm({ ...form, peran_id: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value={2}>Anggota (User)</option>
                    <option value={1}>Bendahara (Admin)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-2.5">
                  Pengaturan Kredensial Login
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Email Login
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="anggota@kaskita.id"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      {editUser ? "Password Baru (Opsional)" : "Password Login"}
                    </label>
                    <div className="relative">
                      <input
                        type={showPass ? "text" : "password"}
                        required={!editUser}
                        placeholder={
                          editUser
                            ? "Kosongkan jika tidak ingin mengubah password"
                            : "Minimal 6 karakter"
                        }
                        value={form.password}
                        onChange={(e) =>
                          setForm({ ...form, password: e.target.value })
                        }
                        className="w-full pl-3 pr-10 py-2 border border-slate-300 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                      >
                        {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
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
                  className="px-4 py-2 rounded-lg text-sm bg-blue-600 text-white hover:bg-blue-700 cursor-pointer disabled:opacity-50"
                >
                  {submitting
                    ? "Menyimpan..."
                    : editUser
                      ? "Simpan Perubahan"
                      : "Simpan Anggota"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
