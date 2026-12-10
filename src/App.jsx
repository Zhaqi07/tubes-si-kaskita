import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import DasborAdmin from "./pages/admin/DasborAdmin";
import KelolaTagihan from "./pages/admin/KelolaTagihan";
import VerifikasiPembayaran from "./pages/admin/VerifikasiPembayaran";
import PengeluaranKas from "./pages/admin/PengeluaranKas";
import LaporanKeuangan from "./pages/admin/LaporanKeuangan";
import KelolaAnggota from "./pages/admin/KelolaAnggota";

import DasborUser from "./pages/user/DasborUser";
import TagihanSaya from "./pages/user/TagihanSaya";
import RiwayatTransaksi from "./pages/user/RiwayatTransaksi";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        {/* Rute Bendahara (peran_id = 1) */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRole={1}>
              <Layout>
                <Routes>
                  <Route path="dashboard" element={<DasborAdmin />} />
                  <Route path="tagihan" element={<KelolaTagihan />} />
                  <Route path="verifikasi" element={<VerifikasiPembayaran />} />
                  <Route path="pengeluaran" element={<PengeluaranKas />} />
                  <Route path="laporan" element={<LaporanKeuangan />} />
                  <Route path="anggota" element={<KelolaAnggota />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Rute Anggota (peran_id = 2) */}
        <Route
          path="/user/*"
          element={
            <ProtectedRoute allowedRole={2}>
              <Layout>
                <Routes>
                  <Route path="dashboard" element={<DasborUser />} />
                  <Route path="tagihan" element={<TagihanSaya />} />
                  <Route path="riwayat" element={<RiwayatTransaksi />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
