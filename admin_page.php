<?php
session_start();
require_once 'config/config.php';

// Proteksi: hanya ADMIN boleh melihat halaman ini
if (!isset($_SESSION['class']) || strtoupper($_SESSION['class']) !== 'ADMIN') {
    header('Location: login.php');
    exit();
}

// Ambil daftar anggota kelas 1KA25 dari DB
$class = '1KA25';
$users = [];
$stmt = $conn->prepare("SELECT id, name, email, phone FROM users WHERE class = ? ORDER BY name");
if ($stmt) {
    $stmt->bind_param('s', $class);
    $stmt->execute();
    $res = $stmt->get_result();
    if ($res)
        $users = $res->fetch_all(MYSQLI_ASSOC);
    $stmt->close();
}

// Ambil nama user dari session
$user_name = $_SESSION['user_name'] ?? $_SESSION['name'] ?? 'Admin User';
$user_email = $_SESSION['email'] ?? 'admin@payclass.local';
$user_phone = $_SESSION['phone'] ?? '';

// Ambil data pembayaran dari JSON untuk pre-fill checkbox/date
$jsonFile = 'config/anggota_payments.json'; // Path relative to admin_page.php
$paymentsMap = [];
if (file_exists($jsonFile)) {
    $raw = json_decode(file_get_contents($jsonFile), true) ?: [];
    foreach ($raw as $p) {
        if (isset($p['user_id'])) {
            $paymentsMap[$p['user_id']] = $p['weeks'] ?? [];
        }
    }
}
?>
<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PayClass - Admin</title>
    <link rel="stylesheet" href="assets/css/dashboard.css">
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
                    Pemasukan Bulanan
                </button>
                <button class="action-btn" onclick="window.location.href='pengeluaran_bulanan.php'">
                    Pengeluaran Bulanan
                </button>
            </div>
        </div>
    </div>

    <!-- 👤 HALAMAN PROFILE -->
    <div id="profilePage" class="profile-modal">
        <div class="profile-content">
            <div style="font-size: 50px; margin-bottom: 20px;">👤</div>
            <h2 style="margin: 0; color: #333;"><?php echo htmlspecialchars($user_name); ?></h2>
            <p style="color: #666; margin: 5px 0;">Admin</p>
            <p style="color: #888; font-size: 14px; margin-bottom: 20px;"><?php echo htmlspecialchars($user_email); ?>
            </p>

            <div style="text-align: left; background: #f9f9f9; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <div style="margin-bottom: 10px;">
                    <span style="font-size: 12px; color: #999; display: block;">KELAS</span>
                    <span style="color: #333; font-weight: 500;">1KA25</span>
                </div>
                <div>
                    <span style="font-size: 12px; color: #999; display: block;">NO. TELEPON</span>
                    <span
                        style="color: #333; font-weight: 500;"><?php echo htmlspecialchars($user_phone ?: '-'); ?></span>
                </div>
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

    <!-- 👥 HALAMAN ANGGOTA (Table) -->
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
                    <?php foreach ($users as $index => $u):
                        $uid = (int) $u['id'];
                        $userWeeks = $paymentsMap[$uid] ?? [];
                        ?>
                        <tr>
                            <td><?php echo $index + 1; ?></td>
                            <td class="editable-name" data-id="<?php echo $uid; ?>" style="text-align: left;">
                                <?php echo htmlspecialchars($u['name']); ?>
                            </td>
                            <?php for ($w = 0; $w < 4; $w++):
                                $dateVal = $userWeeks[$w]['date'] ?? '';
                                $checked = isset($userWeeks[$w]['checked']) && $userWeeks[$w]['checked'] == 1 ? 'checked' : '';
                                ?>
                                <td>
                                    <input type="date" value="<?php echo htmlspecialchars($dateVal); ?>"><br>
                                    <input type="checkbox" <?php echo $checked; ?>>
                                </td>
                            <?php endfor; ?>
                        </tr>
                    <?php endforeach; ?>
                </table>
            </div>
        </div>
    </div>

    <!-- 📉 HALAMAN PENGELUARAN (Table) -->
    <div id="pengeluaran" class="page-container">
        <div class="content-wrapper">
            <button class="back-button" onclick="showHome()">⬅ Kembali</button>
            <h2 style="text-align: center; color: var(--dark-purple); margin-bottom: 20px;">📉 Tabel Pengeluaran Uang
                Kas</h2>
            <div style="overflow-x: auto;">
                <table id="pengeluaranTable">
                    <tr>
                        <th>No</th>
                        <th>Tanggal</th>
                        <th>Pengeluaran</th>
                        <th>Biaya (Rp)</th>
                        <th>Aksi</th>
                    </tr>
                    <tr>
                        <td>1</td>
                        <td><input type="date" onchange="simpanData()"></td>
                        <td><input type="text" placeholder="Ket..." onchange="simpanData()"></td>
                        <td><input type="text" placeholder="0" oninput="enforceBiayaMax(this); hitungTotal()"
                                onchange="simpanData()"></td>
                        <td><button onclick="hapusBaris(this)"
                                style="background:#e53935; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Hapus</button>
                        </td>
                    </tr>
                </table>
            </div>
            <button onclick="tambahBaris()"
                style="margin-top: 15px; background: var(--primary-purple); color: white; padding: 10px 20px; border: none; border-radius: 6px; cursor: pointer; display: block; width: 100%;">+
                Tambah Baris</button>
            <div class="total" id="totalBiaya" style="color: var(--dark-purple);">Total Pengeluaran: Rp 0</div>
        </div>
    </div>

    <!-- JAVASCRIPT Logic -->
    <script>
        let totalPembayaran = 0;
        let totalPengeluaran = 0;

        function goToPembayaran() {
            const anggotaEl = document.getElementById('anggota');
            const pengeluaranEl = document.getElementById('pengeluaran');
            let tab = 'home';
            if (anggotaEl && getComputedStyle(anggotaEl).display !== 'none') tab = 'anggota';
            else if (pengeluaranEl && getComputedStyle(pengeluaranEl).display !== 'none') tab = 'pengeluaran';
            window.location.href = 'pembayaran.php?tab=' + encodeURIComponent(tab) + '&from=admin';
        }

        document.addEventListener("DOMContentLoaded", function () {
            setTimeout(function () {
                muatData();
                hitungTotal();
                attachCheckboxListeners();
                updateSaldo();

                const params = new URLSearchParams(window.location.search);
                const tab = params.get('tab');
                if (tab === 'anggota') showAnggota();
                else if (tab === 'pengeluaran') showPengeluaran();
                else showHome();
            }, 100);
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

        // ✅ Hitung saldo dari checkbox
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

        const saveStatus = document.createElement('div');
        saveStatus.id = 'saveStatus';
        saveStatus.style.position = 'fixed';
        saveStatus.style.bottom = '20px';
        saveStatus.style.right = '20px';
        saveStatus.style.padding = '10px 20px';
        saveStatus.style.borderRadius = '5px';
        saveStatus.style.display = 'none';
        saveStatus.style.zIndex = '1000';
        document.body.appendChild(saveStatus);

        function showSaveStatus(state) {
            const el = document.getElementById('saveStatus');
            if (state === 'saving') {
                el.innerText = '💾 Menyimpan...';
                el.style.backgroundColor = '#2196f3'; // Blue
                el.style.color = 'white';
                el.style.display = 'block';
            } else if (state === 'saved') {
                el.innerText = '✅ Tersimpan';
                el.style.backgroundColor = '#4caf50'; // Green
                el.style.color = 'white';
                setTimeout(() => { el.style.display = 'none'; }, 2000);
            } else if (state === 'error') {
                el.innerText = '❌ Gagal Menyimpan';
                el.style.backgroundColor = '#f44336'; // Red
                el.style.color = 'white';
                el.style.display = 'block';
            }
        }

        let simpanDataTimeout;
        function attachCheckboxListeners() {
            const cbs = document.querySelectorAll('#anggotaTable input[type="checkbox"]');
            cbs.forEach(cb => {
                cb.onchange = function () {
                    // Auto-fill date if checked and date is empty
                    if (this.checked) {
                        const cell = this.parentNode; // td
                        const dateInput = cell.querySelector('input[type="date"]');
                        if (dateInput && !dateInput.value) {
                            const today = new Date().toISOString().split('T')[0];
                            dateInput.value = today;
                        }
                    }

                    clearTimeout(simpanDataTimeout);
                    showSaveStatus('saving');
                    simpanDataTimeout = setTimeout(function () {
                        simpanData();
                    }, 500);
                };
            });
            const dates = document.querySelectorAll('#anggotaTable input[type="date"]');
            dates.forEach(dt => {
                dt.onchange = function () {
                    clearTimeout(simpanDataTimeout);
                    showSaveStatus('saving');
                    simpanDataTimeout = setTimeout(function () {
                        simpanData();
                    }, 500);
                };
            });
        }

        // ✅ Hitung total pengeluaran
        function hitungTotal() {
            let total = 0;
            document.querySelectorAll('#pengeluaranTable tr td:nth-child(4) input').forEach(input => {
                const nilai = parseInt(input.value.replace(/[^0-9]/g, '')) || 0;
                total += nilai;
            });
            totalPengeluaran = total;
            const totalBiayaEl = document.getElementById("totalBiaya");
            if (totalBiayaEl) totalBiayaEl.textContent = "Total Pengeluaran: Rp " + total.toLocaleString("id-ID");

            // Update card value
            const extBoxValue = document.getElementById("pengeluaranValueDisplay");
            if (extBoxValue) extBoxValue.textContent = "Rp " + total.toLocaleString("id-ID");

            updateSaldoTerkini();
            simpanData();
        }

        function enforceBiayaMax(input) {
            if (!input) return;
            let v = (input.value || '').toString().replace(/[^0-9]/g, '');
            if (v === '') { input.value = ''; return; }
            let n = parseInt(v, 10) || 0;
            const MAX = 10000000;
            if (n > MAX) {
                n = MAX;
                input.classList.add('input-error');
                alert('Nilai maksimum pengeluaran per item adalah Rp 10.000.000');
            } else {
                input.classList.remove('input-error');
            }
            input.value = n.toString();
        }

        function updateSaldoTerkini() {
            let saldo = totalPembayaran - totalPengeluaran;
            if (saldo < 0) saldo = 0;
            const saldoEl = document.getElementById("saldoValue");
            if (saldoEl) saldoEl.textContent = "Rp. " + saldo.toLocaleString("id-ID");
        }

        function tambahBaris() {
            const table = document.getElementById("pengeluaranTable");
            const rowCount = table.rows.length;
            const row = table.insertRow(rowCount);
            row.innerHTML = `<td>${rowCount}</td>
    <td><input type="date" onchange="simpanData()"></td>
    <td><input type="text" placeholder="Ket..." onchange="simpanData()"></td>
    <td><input type="text" placeholder="0" oninput="enforceBiayaMax(this); hitungTotal()" onchange="simpanData()"></td>
    <td><button onclick="hapusBaris(this)" style="background:#e53935; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Hapus</button></td>`;
        }

        function hapusBaris(btn) {
            const row = btn.parentNode.parentNode;
            const table = document.getElementById("pengeluaranTable");
            // Prevent deleting the last remaining row if desired, or allow it. 
            // If allowing empty table, we just remove logic. 
            // Design choice: Allow deleting any row.
            row.parentNode.removeChild(row);
            reindexRows();
            hitungTotal();
            simpanData();
        }

        function reindexRows() {
            const table = document.getElementById("pengeluaranTable");
            // Row 0 is header
            for (let i = 1; i < table.rows.length; i++) {
                table.rows[i].cells[0].innerText = i;
            }
        }

        function simpanData() {
            const anggotaData = [];
            document.querySelectorAll('#anggotaTable tr').forEach((row, i) => {
                if (i === 0) return;
                const nameCell = row.querySelector('.editable-name');
                const userId = nameCell ? parseInt(nameCell.getAttribute('data-id')) : null;

                const weeks = [];
                for (let w = 0; w < 4; w++) {
                    const cell = row.cells[2 + w];
                    if (!cell) continue;
                    const dateInput = cell.querySelector('input[type="date"]');
                    const cbInput = cell.querySelector('input[type="checkbox"]');
                    weeks.push({
                        date: dateInput ? dateInput.value : '',
                        checked: cbInput ? (cbInput.checked ? 1 : 0) : 0
                    });
                }
                if (userId) {
                    anggotaData.push({ user_id: userId, weeks: weeks });
                }
            });

            // AJAX Save
            const xhr = new XMLHttpRequest();
            xhr.open("POST", "actions/anggota_api.php", true);
            xhr.setRequestHeader("Content-Type", "application/json");

            xhr.onload = function () {
                if (xhr.status === 200) {
                    try {
                        const res = JSON.parse(xhr.responseText);
                        if (res.success) {
                            showSaveStatus('saved');
                        } else {
                            console.error('Save failed:', res.error);
                            showSaveStatus('error');
                        }
                    } catch (e) {
                        console.error('Invalid JSON response', e);
                        showSaveStatus('error');
                    }
                } else {
                    showSaveStatus('error');
                }
            };
            xhr.onerror = function () { showSaveStatus('error'); };

            xhr.send(JSON.stringify({ class: '1KA25', data: anggotaData }));

            // Save Pengeluaran to Server
            const pengeluaranData = [];
            const pTable = document.getElementById('pengeluaranTable');
            if (pTable) {
                // Dimulai dari i=1 karena baris 0 adalah header
                for (let i = 1; i < pTable.rows.length; i++) {
                    const row = pTable.rows[i];
                    const inputs = row.getElementsByTagName('input');
                    // Pastikan baris memiliki input yang cukup (date, ket, biaya)
                    if (inputs.length >= 3) {
                        pengeluaranData.push({
                            tanggal: inputs[0].value,
                            keterangan: inputs[1].value,
                            biaya: inputs[2].value
                        });
                    }
                }

                // Gunakan fetch API untuk mengirim data
                fetch('actions/pengeluaran_api.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(pengeluaranData)
                }).catch(err => console.error('Gagal menyimpan pengeluaran:', err));
            }
        }

        function muatData() {
            // Load Pengeluaran dari Server
            fetch('actions/pengeluaran_api.php')
                .then(r => r.json())
                .then(res => {
                    if (res.success && Array.isArray(res.data)) {
                        const data = res.data;
                        const table = document.getElementById("pengeluaranTable");
                        if (data.length > 0) {
                            // Hapus baris lama (kecuali placeholder input default jika mau, 
                            // tapi lebih baik rebuild sesuai data yang ada)
                            // Kita sisakan header (indeks 0).
                            // Strategi: Hapus semua baris data, lalu buat ulang.
                            // Baris di HTML awal (row 1) adalah input kosong. Kita bisa timpa atau hapus.

                            // Hapus semua baris setelah header
                            while (table.rows.length > 1) {
                                table.deleteRow(1);
                            }

                            data.forEach((item, index) => {
                                const row = table.insertRow();
                                row.innerHTML = `<td>${index + 1}</td>
                                    <td><input type="date" value="${item.tanggal || ''}" onchange="simpanData()"></td>
                                    <td><input type="text" value="${item.keterangan || ''}" onchange="simpanData()"></td>
                                    <td><input type="text" value="${item.biaya || ''}" oninput="enforceBiayaMax(this); hitungTotal()" onchange="simpanData()"></td>
                                    <td><button onclick="hapusBaris(this)" style="background:#e53935; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Hapus</button></td>`;
                            });
                        }
                    }
                    // Setelah data load, hitung total
                    // Delay sedikit agar DOM updated (walaupun .then sinkronus DOM update)
                    hitungTotal();
                })
                .catch(e => console.error(e));

            // Load Anggota Data (Fix: Was missing)
            fetch('actions/load_anggota_data.php?class=1KA25')
                .then(r => r.json())
                .then(response => {
                    if (!response || !response.success) {
                        console.error('Failed to load anggota data', response);
                        return;
                    }
                    const dataList = response.data || [];
                    const dataMap = {};
                    dataList.forEach(item => {
                        dataMap[item.user_id] = item.weeks_data;
                    });

                    const rows = document.querySelectorAll('#anggotaTable tr');
                    rows.forEach((row, i) => {
                        if (i === 0) return;
                        const nameCell = row.querySelector('.editable-name');
                        const uid = nameCell ? parseInt(nameCell.getAttribute('data-id')) : null;

                        if (uid && dataMap[uid]) {
                            const weeks = dataMap[uid];
                            for (let w = 0; w < 4; w++) {
                                if (weeks[w]) {
                                    const cell = row.cells[2 + w]; // 0=No, 1=Name, 2..5=Weeks
                                    if (cell) {
                                        const dt = cell.querySelector('input[type="date"]');
                                        const cb = cell.querySelector('input[type="checkbox"]');
                                        if (dt) dt.value = weeks[w].date || '';
                                        if (cb) cb.checked = (weeks[w].checked == 1);
                                    }
                                }
                            }
                        }
                    });
                    hitungTotal(); // Recalculate totals after checkboxes are set
                    updateSaldo();
                })
                .catch(err => console.error('Error loading anggota:', err));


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