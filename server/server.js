const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const db = require("./db");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const transferDir = path.join(__dirname, "uploads", "bukti_transfer");
const notaDir = path.join(__dirname, "uploads", "bukti_nota");
fs.mkdirSync(transferDir, { recursive: true });
fs.mkdirSync(notaDir, { recursive: true });

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const createUploader = (destFolder) =>
  multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, destFolder),
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + "-" + path.extname(file.originalname));
      },
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const allowed = ["image/jpeg", "image/png", "image/jpg"];
      if (allowed.includes(file.mimetype)) cb(null, true);
      else cb(new Error("Format file harus JPG atau PNG!"));
    },
  });

const uploadTransfer = createUploader(transferDir);
const uploadNota = createUploader(notaDir);

// Autentikasi
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query(
      "SELECT user_id, nama_lengkap, nim_id_anggota, peran_id, email FROM users WHERE email = ? AND password_hash = ?",
      [email, password],
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: "Email atau password salah!" });
    }
    res.json({ message: "Login berhasil", user: rows[0] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tagihan & Pembayaran
app.get("/api/user/:userId/tagihan", async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await db.query(
      `SELECT t.tagihan_id, t.periode_tagihan, t.nominal_total,
              p.pembayaran_id, p.tgl_pembayaran, p.cara_pembayaran,
              COALESCE(p.status_pembayaran, 'Belum Lunas') AS status_pembayaran,
              bt.nama_bank, bt.pemilik_rekening, bt.nomor_rekening, bt.foto_bukti
       FROM tagihan t
       LEFT JOIN pembayaran_iuran p ON p.pembayaran_id = (
         SELECT pembayaran_id FROM pembayaran_iuran 
         WHERE tagihan_id = t.tagihan_id ORDER BY pembayaran_id DESC LIMIT 1
       )
       LEFT JOIN bukti_transfer bt ON bt.pembayaran_id = p.pembayaran_id
       WHERE t.user_id = ?
       ORDER BY t.tagihan_id DESC`,
      [userId],
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post(
  "/api/pembayaran/transfer",
  uploadTransfer.single("foto_bukti"),
  async (req, res) => {
    const {
      user_id,
      tagihan_id,
      nama_bank,
      pemilik_rekening,
      nomor_rekening,
      nominal_dibayar,
    } = req.body;
    if (!req.file) {
      return res
        .status(400)
        .json({ message: "Foto bukti transfer wajib diunggah!" });
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const today = new Date().toDateString().split("T")[0];

      const [payResult] = await conn.query(
        `INSERT INTO pembayaran_iuran (user_id, tagihan_id, tgl_pembayaran, nominal_dibayar, status_pembayaran, cara_pembayaran)
       VALUES (?, ?, ?, ?, 'Pending', 'Transfer')`,
        [user_id, tagihan_id, today, nominal_dibayar],
      );

      await conn.query(
        `INSERT INTO bukti_transfer (pembayaran_id, nama_bank, pemilik_rekening, nomor_rekening, tanggal_bukti, foto_bukti)
       VALUES (?, ?, ?, ?, ?, ?)`,
        [
          payResult.insertId,
          nama_bank,
          pemilik_rekening,
          nomor_rekening,
          today,
          req.file.filename,
        ],
      );

      await conn.commit();
      res.status(201).json({
        message:
          "Bukti transfer berhasil dikirim, menunggu verifikasi bendahara.",
      });
    } catch (err) {
      await conn.rollback();
      res.status(500).json({ message: err.message });
    } finally {
      conn.release();
    }
  },
);

// Keloga Tagihan & Verifikasi Bendahara
app.get("/api/admin/tagihan", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT t.tagihan_id, t.periode_tagihan, t.nominal_total,
              u.user_id, u.nama_lengkap, u.nim_id_anggota,
              p.pembayaran_id, p.tgl_pembayaran, p.cara_pembayaran,
              COALESCE(p.status_pembayaran, 'Belum Lunas') AS status_pembayaran,
              bt.nama_bank, bt.pemilik_rekening, bt.nomor_rekening, bt.tanggal_bukti, bt.foto_bukti
       FROM tagihan t
       JOIN users u ON t.user_id = u.user_id
       LEFT JOIN pembayaran_iuran p ON p.pembayaran_id = (
         SELECT pembayaran_id FROM pembayaran_iuran 
         WHERE tagihan_id = t.tagihan_id ORDER BY pembayaran_id DESC LIMIT 1
       )
       LEFT JOIN bukti_transfer bt ON bt.pembayaran_id = p.pembayaran_id
       ORDER BY t.tagihan_id DESC`,
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/admin/tagihan/generate", async (req, res) => {
  const { periode_tagihan, nominal_total } = req.body;
  try {
    const [members] = await db.query(
      "SELECT user_id FROM users WHERE peran_id = 2",
    );
    let createdCount = 0;

    for (const m of members) {
      const [exists] = await db.query(
        "SELECT tagihan_id FROM tagihan WHERE user_id = ? AND periode_tagihan = ?",
        [m.user_id, periode_tagihan],
      );
      if (exists.length === 0) {
        await db.query(
          "INSERT INTO tagihan (user_id, periode_tagihan, nominal_total) VALUES (?, ?, ?)",
          [m.user_id, periode_tagihan, nominal_total],
        );
        createdCount++;
      }
    }
    res.status(201).json({
      message: `Berhasil membuat ${createdCount} tagihan untuk periode ${periode_tagihan}.`,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/admin/pembayaran/tunai", async (req, res) => {
  const { user_id, tagihan_id, nominal_dibayar } = req.body;
  try {
    const today = new Date().toISOString().split("T")[0];
    await db.query(
      `INSERT INTO pembayaran_iuran (user_id, tagihan_id, tgl_pembayaran, nominal_dibayar, status_pembayaran, cara_pembayaran)
       VALUES (?, ?, ?, ?, 'Lunas', 'Tunai')`,
      [user_id, tagihan_id, today, nominal_dibayar],
    );
    res.status(201).json({
      message: "Pembayaran tunai berhasil dicatat dan langsung Lunas.",
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/api/admin/verifikasi", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.pembayaran_id, p.tgl_pembayaran, p.nominal_dibayar, p.status_pembayaran, p.cara_pembayaran,
              u.nama_lengkap, u.nim_id_anggota,
              t.periode_tagihan,
              bt.nama_bank, bt.pemilik_rekening, bt.nomor_rekening, bt.tanggal_bukti, bt.foto_bukti
       FROM pembayaran_iuran p
       JOIN users u ON p.user_id = u.user_id
       JOIN tagihan t ON p.tagihan_id = t.tagihan_id
       LEFT JOIN bukti_transfer bt ON bt.pembayaran_id = p.pembayaran_id
       ORDER BY FIELD(p.status_pembayaran, 'Pending', 'Lunas', 'Ditolak'), p.pembayaran_id DESC`,
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch("/api/admin/pembayaran/:id/verifikasi", async (req, res) => {
  const { id } = req.params;
  const { status_pembayaran } = req.body; // 'Lunas' atau 'Ditolak'
  try {
    await db.query(
      "UPDATE pembayaran_iuran SET status_pembayaran = ? WHERE pembayaran_id = ?",
      [status_pembayaran, id],
    );
    res.json({
      message: `Status pembayaran berhasil diubah menjadi ${status_pembayaran}.`,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Pengeluaran Kas & Nota
app.get("/api/pengeluaran", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT pg.pengeluaran_id, pg.tgl_pengeluaran, pg.nominal_pengeluaran, pg.deskripsi_pengeluaran,
              u.nama_lengkap AS dicatat_oleh,
              bn.nama_toko, bn.nomor_nota, bn.tanggal_nota, bn.foto_nota
       FROM pengeluaran pg
       JOIN users u ON pg.bendahara_user_id = u.user_id
       LEFT JOIN bukti_nota bn ON bn.pengeluaran_id = pg.pengeluaran_id
       ORDER BY pg.tgl_pengeluaran DESC, pg.pengeluaran_id DESC`,
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post(
  "/api/pengeluaran",
  uploadNota.single("foto_nota"),
  async (req, res) => {
    const {
      bendahara_user_id,
      tgl_pengeluaran,
      nominal_pengeluaran,
      deskripsi_pengeluaran,
      nama_toko,
      nomor_nota,
      tanggal_nota,
    } = req.body;

    if (!req.file) {
      return res
        .status(400)
        .json({ message: "Foto nota pengeluaran wajib diunggah!" });
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [outResult] = await conn.query(
        `INSERT INTO pengeluaran (bendahara_user_id, tgl_pengeluaran, nominal_pengeluaran, deskripsi_pengeluaran)
       VALUES (?, ?, ?, ?)`,
        [
          bendahara_user_id,
          tgl_pengeluaran,
          nominal_pengeluaran,
          deskripsi_pengeluaran,
        ],
      );

      await conn.query(
        `INSERT INTO bukti_nota (pengeluaran_id, nama_toko, nomor_nota, tanggal_nota, foto_nota)
       VALUES (?, ?, ?, ?, ?)`,
        [
          outResult.insertId,
          nama_toko,
          nomor_nota,
          tanggal_nota,
          req.file.filename,
        ],
      );

      await conn.commit();
      res
        .status(201)
        .json({ message: "Pengeluaran kas dan bukti nota berhasil disimpan." });
    } catch (err) {
      await conn.rollback();
      res.status(500).json({ message: err.message });
    } finally {
      conn.release();
    }
  },
);

// Laporan Keuangan & Dashboard Summary
app.get("/api/laporan", async (req, res) => {
  try {
    const [[inRow]] = await db.query(
      "SELECT COALESCE(SUM(nominal_dibayar), 0) AS total_pemasukan FROM pembayaran_iuran WHERE status_pembayaran = 'Lunas'",
    );
    const [[outRow]] = await db.query(
      "SELECT COALESCE(SUM(nominal_pengeluaran), 0) AS total_pengeluaran FROM pengeluaran",
    );
    const [[pendingRow]] = await db.query(
      "SELECT COUNT(*) AS total_pending FROM pembayaran_iuran WHERE status_pembayaran = 'Pending'",
    );

    const [pemasukanList] = await db.query(
      `SELECT p.pembayaran_id AS id, p.tgl_pembayaran AS tanggal,
              CONCAT('Iuran Kas - ', u.nama_lengkap, ' (', t.periode_tagihan, ')') AS keterangan,
              'Debet' AS kategori, p.cara_pembayaran AS metode, p.nominal_dibayar AS nominal,
              bt.foto_bukti AS lampiran, 'bukti_transfer' AS folder
       FROM pembayaran_iuran p
       JOIN users u ON p.user_id = u.user_id
       JOIN tagihan t ON p.tagihan_id = t.tagihan_id
       LEFT JOIN bukti_transfer bt ON bt.pembayaran_id = p.pembayaran_id
       WHERE p.status_pembayaran = 'Lunas'`,
    );

    const [pengeluaranList] = await db.query(
      `SELECT pg.pengeluaran_id AS id, pg.tgl_pengeluaran AS tanggal,
              CONCAT(pg.deskripsi_pengeluaran, ' (', bn.nama_toko, ')') AS keterangan,
              'Kredit' AS kategori, 'Kas Organisasi' AS metode, pg.nominal_pengeluaran AS nominal,
              bn.foto_nota AS lampiran, 'bukti_nota' AS folder
       FROM pengeluaran pg
       LEFT JOIN bukti_nota bn ON bn.pengeluaran_id = pg.pengeluaran_id`,
    );

    const jurnal = [...pemasukanList, ...pengeluaranList].sort(
      (a, b) => new Date(b.tanggal) - new Date(a.tanggal),
    );

    const totalPemasukan = Number(inRow.total_pemasukan);
    const totalPengeluaran = Number(outRow.total_pengeluaran);

    res.json({
      ringkasan: {
        total_pemasukan: totalPemasukan,
        total_pengeluaran: totalPengeluaran,
        saldo_aktif: totalPemasukan - totalPengeluaran,
        menunggu_verifikasi: pendingRow.total_pending,
      },
      jurnal,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Middleware tangkap error Multer (ukuran file > 5MB / format salah)
app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ message: err.message });
  }
  next();
});

app.listen(PORT, () => {
  console.log(`Server REST API KasKita berjalan di http://localhost:${PORT}`);
});

app.get("/api/admin/users", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT user_id, nama_lengkap, nim_id_anggota, peran_id, email FROM users ORDER BY peran_id ASC, nama_lengkap ASC`,
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/admin/users", async (req, res) => {
  const { nama_lengkap, nim_id_anggota, peran_id, email, password } = req.body;
  if (!nama_lengkap || !nim_id_anggota || !peran_id || !email || !password) {
    return res.status(400).json({ message: "Semua field wajib diisi!" });
  }

  try {
    await db.query(
      `INSERT INTO users (nama_lengkap, nim_id_anggota, peran_id, email, password_hash) VALUES (?, ?, ?, ?, ?)`,
      [nama_lengkap, nim_id_anggota, peran_id || 2, email, password],
    );
    res.status(201).json({
      message: "Anggota baru dan kredensial login berhasil ditambahkan.",
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      res.status(400).json({ message: "Email atau NIM sudah terdaftar!" });
    }
    res.status(500).json({ message: err.message });
  }
});

app.put("/api/admin/users/:id", async (req, res) => {
  const { id } = req.params;
  const { nama_lengkap, nim_id_anggota, peran_id, email, password } = req.body;

  try {
    if (password && password.trim() !== "") {
      await db.query(
        `UPDATE users SET nama_lengkap = ?, nim_id_anggota = ?, peran_id = ?, email = ?, password_hash = ? WHERE user_id = ?`,
        [nama_lengkap, nim_id_anggota, peran_id, email, password, id],
      );
    } else {
      await db.query(
        `UPDATE users SET nama_lengkap = ?, nim_id_anggota = ?, peran_id = ?, email = ? WHERE user_id = ?`,
        [nama_lengkap, nim_id_anggota, peran_id, email, id],
      );
    }
    res.json({ message: "Data anggota berhasil diperbarui." });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res
        .status(400)
        .json({ message: "Email atau NIM sudah terdaftar!" });
    }
    res.status(500).json({ message: err.message });
  }
});

app.delete("/api/admin/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM users WHERE user_id = ?", [id]);
    res.json({ message: "Data anggota berhasil dihapus." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
