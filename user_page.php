<?php
session_start();
require_once 'config/config.php';

// Ambil data user dari session
$user_name = $_SESSION['name'] ?? 'User';
$user_email = $_SESSION['email'] ?? '';
$user_phone = $_SESSION['phone'] ?? '';
// Gunakan kelas user jika ada, fallback ke 1KA25 agar sesuai konteks admin
$class = $_SESSION['class'] ?? '1KA25';

// 1. Ambil daftar anggota kelas (Read-Only)
$users = [];
$stmt = $conn->prepare("SELECT id, name, email, phone FROM users WHERE class = ? ORDER BY name");
if ($stmt) {
    $stmt->bind_param('s', $class);
    $stmt->execute();
    $res = $stmt->get_result();
    if ($res) {
        $users = $res->fetch_all(MYSQLI_ASSOC);
    }
    $stmt->close();
}

// 2. Data pembayaran dinonaktifkan (OPS I)
// karena tabel anggota_data belum digunakan
$paymentData = [];

// Ambil data pembayaran dari API / JSON
$jsonFile = 'config/anggota_payments.json';
if (file_exists($jsonFile)) {
    $raw = json_decode(file_get_contents($jsonFile), true) ?: [];
    foreach ($raw as $p) {
        if (isset($p['user_id'])) {
            $paymentData[$p['user_id']] = $p['weeks'] ?? [];
        }
    }
}

?>
<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PayClass - User</title>
    <link rel="stylesheet" href="assets/css/dashboard.css">
    <style>
        /* Ensure disabled inputs look clear */
        input[disabled] {
            background-color: #f9f9f9;
            color: #555;
            border: 1px solid #ddd;
            cursor: not-allowed;
        }
    </style>
</head>

<body>

    <!-- 🏠 HALAMAN UTAMA -->
    <div id="home">
        <!-- Header -->
        <header class="main-header">
            <div class="profile-btn" onclick="openProfilePage()">
                👤
            </div>
            <div class="header-title-container">
                <h1 class="header-title">PAYCLASS</h1>
            </div>
        </header>

        <div class="content-wrapper">
            <!-- Info Cards -->
            <div class="info-cards">
                <div class="info-card">
                    <h3>Saldo Terkini</h3>
                    <div class="value" id="saldoValue">Rp. 0</div>
                </div>
                <!-- Box Pengeluaran -->
                <div class="info-card">
                    <h3>Pengeluaran Bulan Ini</h3>
                    <div class="value" id="pengeluaranValueDisplay">Rp. 0</div>
                </div>
                <div class="info-card">
                    <h3>Pembayaran</h3>
                    <div class="value" id="pemasukanValue">Rp. 0</div>
                </div>
            </div>

            <!-- Buttons -->
            <div class="action-buttons">
                <button class="action-btn" onclick="goToPembayaran()">
                    Pembayaran
                </button>
                <button class="action-btn" onclick="showPengeluaran()">
                    Pengeluaran
                </button>
                <button class="action-btn" onclick="showAnggota()">
                    Anggota
                </button>
                <button class="action-btn" onclick="window.location.href='pemasukan_bulanan.php'">
                    Pemasukkan Bulanan
                </button>
            </div>
        </div>
    </div>

    <!-- 👤 HALAMAN PROFILE -->
    <div id="profilePage" class="profile-modal">
        <div class="profile-content">
            <div style="font-size: 50px; margin-bottom: 20px;">👤</div>
            <h2 style="margin: 0; color: #333;"><?php echo htmlspecialchars($user_name); ?></h2>
            <p style="color: #666; margin: 5px 0;">User</p>
            <p style="color: #888; font-size: 14px; margin-bottom: 20px;"><?php echo htmlspecialchars($user_email); ?>
            </p>

            <div style="text-align: left; background: #f9f9f9; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <div style="margin-bottom: 10px;">
                    <span style="font-size: 12px; color: #999; display: block;">KELAS</span>
                    <span style="color: #333; font-weight: 500;"><?php echo htmlspecialchars($class); ?></span>
                </div>

                <?php if (!empty($user_phone)): ?>
                    <div>
                        <span style="font-size: 12px; color: #999; display: block;">NO. TELEPON</span>
                        <span style="color: #333; font-weight: 500;"><?php echo htmlspecialchars($user_phone); ?></span>
                    </div>
                <?php endif; ?>
            </div>

            <div style="display: flex; gap: 10px;">
                <button onclick="closeProfilePage()"
                    style="background: #eee; color: #333; flex: 1; padding: 12px; border: none; border-radius: 6px; cursor: pointer;">Kembali</button>
                <button onclick="logout()"
                    style="background: #e53935; color: white; flex: 1; padding: 12px; border: none; border-radius: 6px; cursor: pointer;">Logout</button>
            </div>
        </div>
    </div>

    <!-- QR Modal -->
    <div id="qrModal" class="profile-modal">
        <div class="profile-content">
            <h3 style="margin-top: 0;">QR PEMBAYARAN</h3>
            <p style="font-size: 14px; color: #666;">Scan untuk membayar KAS</p>
            <img id="qrisImg" src="assets/img/qris.jpg" alt="QR Pembayaran"
                style="width: 100%; max-width: 250px; border-radius: 8px; margin: 10px 0;">
            <div style="display: flex; gap: 10px; margin-top: 15px;">
                <button onclick="closeQRModal()"
                    style="background: #eee; color: #333; flex: 1; padding: 12px; border: none; border-radius: 6px; cursor: pointer;">Tutup</button>
                <button onclick="downloadQR()"
                    style="background: var(--primary-purple); color: white; flex: 1; padding: 12px; border: none; border-radius: 6px; cursor: pointer;">Download</button>
            </div>
        </div>
    </div>

    <!-- 👥 HALAMAN ANGGOTA (READ ONLY) -->
    <div id="anggota" class="page-container">
        <div class="content-wrapper">
            <button class="back-button" onclick="showHome()">⬅ Kembali</button>
            <h2 style="text-align: center; color: var(--dark-purple); margin-bottom: 20px;">📊 Tabel Pembayaran Uang Kas
            </h2>
            <div style="overflow-x: auto;">
                <table id="anggotaTable">
                    <tr>
                        <th>No</th>
                        <th>Nama</th>
                        <th>Minggu 1</th>
                        <th>Minggu 2</th>
                        <th>Minggu 3</th>
                        <th>Minggu 4</th>
                    </tr>
                    <?php
                    if (empty($users)) {
                        echo "<tr><td colspan='6'>Belum ada data anggota untuk kelas ini.</td></tr>";
                    } else {
                        foreach ($users as $index => $u):
                            $uid = $u['id'];
                            $weeks = $paymentData[$uid] ?? [];
                            ?>
                            <tr>
                                <td><?php echo $index + 1; ?></td>
                                <td style="text-align:left;"><?php echo htmlspecialchars($u['name']); ?></td>
                                <?php for ($i = 0; $i < 4; $i++):
                                    $dateVal = $weeks[$i]['date'] ?? '';
                                    $isChecked = !empty($weeks[$i]['checked']) && $weeks[$i]['checked'] == 1;
                                    ?>
                                    <td>
                                        <input type="date" value="<?php echo htmlspecialchars($dateVal); ?>" disabled><br>
                                        <input type="checkbox" <?php echo $isChecked ? 'checked' : ''; ?> disabled>
                                    </td>
                                <?php endfor; ?>
                            </tr>
                        <?php endforeach;
                    }
                    ?>
                </table>
            </div>
        </div>
    </div>

    <!-- 📉 HALAMAN PENGELUARAN (READ ONLY) -->
    <div id="pengeluaran" class="page-container">
        <div class="content-wrapper">
            <button class="back-button" onclick="showHome()">⬅ Kembali</button>
            <h2 style="text-align: center; color: var(--dark-purple); margin-bottom: 20px;">📉 Tabel Pengeluaran Uang
                Kas</h2>
            <div style="text-align:center; color:#666; font-style:italic; padding:10px;">
                (Data pengeluaran ditampilkan dari perangkat lokal. Jika kosong, berarti data tersimpan di perangkat
                Admin)
            </div>
            <div style="overflow-x: auto;">
                <table id="pengeluaranTable">
                    <tr>
                        <th>No</th>
                        <th>Tanggal</th>
                        <th>Pengeluaran</th>
                        <th>Biaya (Rp)</th>
                    </tr>
                    <!-- Placeholder -->
                    <tr>
                        <td>1</td>
                        <td><input type="date" disabled></td>
                        <td><input type="text" placeholder="-" disabled></td>
                        <td><input type="text" placeholder="0" disabled></td>
                    </tr>
                </table>
            </div>
            <div class="total" id="totalBiaya" style="color: var(--dark-purple);">Total Pengeluaran: Rp 0</div>
        </div>
    </div>

    <script>
        let totalPembayaran = 0;
        let totalPengeluaran = 0;

        function goToPembayaran() {
            const anggotaEl = document.getElementById('anggota');
            const pengeluaranEl = document.getElementById('pengeluaran');
            let tab = 'home';
            if (anggotaEl && getComputedStyle(anggotaEl).display !== 'none') tab = 'anggota';
            else if (pengeluaranEl && getComputedStyle(pengeluaranEl).display !== 'none') tab = 'pengeluaran';
            window.location.href = 'pembayaran.php?tab=' + encodeURIComponent(tab) + '&from=user';
        }

        document.addEventListener("DOMContentLoaded", function () {
            // muatData(); // No longer needed as PHP renders it
            updateSaldo();
            loadPengeluaranLocal();

            const params = new URLSearchParams(window.location.search);
            const tab = params.get('tab');
            if (tab === 'anggota') showAnggota();
            else if (tab === 'pengeluaran') showPengeluaran();
            else showHome();
        });

        function showAnggota() {
            document.getElementById("home").style.display = "none";
            document.getElementById("anggota").style.display = "block";
            document.getElementById("pengeluaran").style.display = "none";
            closeProfilePage();
        }
        function showPengeluaran() {
            document.getElementById("home").style.display = "none";
            document.getElementById("anggota").style.display = "none";
            document.getElementById("pengeluaran").style.display = "block";
            closeProfilePage();
        }
        function showHome() {
            document.getElementById("anggota").style.display = "none";
            document.getElementById("pengeluaran").style.display = "none";
            document.getElementById("home").style.display = "block";
            updateSaldo();
        }

        // ✅ Hitung saldo dari checkbox yang sudah ter-render by PHP
        function updateSaldo() {
            const rows = document.querySelectorAll('#anggotaTable tr');
            let total = 0;
            rows.forEach((row, i) => {
                if (i === 0) return;
                const checkboxes = row.querySelectorAll('input[type="checkbox"]');
                checkboxes.forEach(cb => { if (cb.checked) total += 5000; });
            });
            totalPembayaran = total;

            const pemasukanEl = document.getElementById("pemasukanValue");
            if (pemasukanEl) pemasukanEl.textContent = "Rp. " + totalPembayaran.toLocaleString("id-ID");

            updateSaldoTerkini();
        }

        // ✅ Hitung total pengeluaran
        function hitungTotalPengeluaran() {
            let total = 0;
            document.querySelectorAll('#pengeluaranTable tr td:nth-child(4) input').forEach(input => {
                const nilai = parseInt(input.value.replace(/[^0-9]/g, '')) || 0;
                total += nilai;
            });
            totalPengeluaran = total;
            const totalBiayaEl = document.getElementById("totalBiaya");
            if (totalBiayaEl) totalBiayaEl.textContent = "Total Pengeluaran: Rp " + total.toLocaleString("id-ID");

            const extBoxValue = document.getElementById("pengeluaranValueDisplay");
            if (extBoxValue) extBoxValue.textContent = "Rp " + total.toLocaleString("id-ID");

            updateSaldoTerkini();
        }

        function updateSaldoTerkini() {
            let saldo = totalPembayaran - totalPengeluaran;
            if (saldo < 0) saldo = 0;
            const saldoEl = document.getElementById("saldoValue");
            if (saldoEl) saldoEl.textContent = "Rp. " + saldo.toLocaleString("id-ID");
        }

        function loadPengeluaranLocal() {
            // Load Pengeluaran dari Server via API
            fetch('actions/pengeluaran_api.php')
                .then(r => r.json())
                .then(res => {
                    if (res.success && Array.isArray(res.data)) {
                        const data = res.data;
                        if (data.length > 0) {
                            const table = document.getElementById("pengeluaranTable");
                            // Hapus baris placeholder default jika ada (sisakan header)
                            while (table.rows.length > 1) {
                                table.deleteRow(1);
                            }

                            data.forEach((item, index) => {
                                const row = table.insertRow();
                                row.innerHTML = `
                                    <td>${index + 1}</td>
                                    <td><input type="date" value="${item.tanggal || ''}" disabled></td>
                                    <td><input type="text" value="${item.keterangan || ''}" disabled></td>
                                    <td><input type="text" value="${item.biaya || ''}" disabled></td>
                                `;
                            });
                            hitungTotalPengeluaran();
                        }
                    }
                })
                .catch(e => console.error("Error loading server data", e));
        }

        function openProfilePage() {
            document.getElementById('profilePage').classList.add('show');
        }

        function closeProfilePage() {
            document.getElementById('profilePage').classList.remove('show');
        }

        function logout() {
            if (confirm("Apakah anda yakin ingin logout?")) {
                window.location.href = 'actions/logout.php';
            }
        }

        function closeQRModal() {
            document.getElementById('qrModal').classList.remove('show');
        }

        function downloadQR() {
            const link = document.createElement('a');
            link.href = 'assets/img/qris.jpg';
            link.download = 'qris_payclass.jpg';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        window.closeQRModal = closeQRModal;
        window.downloadQR = downloadQR;
    </script>
</body>

</html>