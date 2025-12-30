<?php
// pengeluaran_bulanan.php
session_start();
require_once 'config/config.php';

// Cek sesi login
if (!isset($_SESSION['class'])) {
    header("Location: login.php");
    exit();
}

$isAdmin = (strtoupper($_SESSION['class']) === 'ADMIN');
$backLink = $isAdmin ? 'admin_page.php' : 'user_page.php';
?>
<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pengeluaran Bulanan - PayClass</title>
    <link rel="stylesheet" href="assets/css/dashboard.css">
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f4f6f9;
        }

        .container {
            max-width: 900px;
            margin: 0 auto;
            background: #fff;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
        }

        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 25px;
            padding-bottom: 15px;
            border-bottom: 2px solid #f0f0f0;
        }

        .header h1 {
            color: #d63031;
            /* Red for expenditure */
            margin: 0;
            font-size: 24px;
        }

        .back-btn {
            background-color: #6c5ce7;
            color: white;
            padding: 10px 15px;
            text-decoration: none;
            border-radius: 5px;
            font-size: 14px;
            transition: background 0.3s;
        }

        .back-btn:hover {
            background-color: #5a4ad1;
        }

        /* Controls */
        .controls {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            flex-wrap: wrap;
            gap: 10px;
        }

        select {
            padding: 8px 12px;
            border-radius: 5px;
            border: 1px solid #ddd;
            font-size: 14px;
        }

        .view-btn {
            background: #fff;
            border: 1px solid #6c5ce7;
            color: #6c5ce7;
            padding: 8px 15px;
            border-radius: 5px;
            cursor: pointer;
            margin-left: 5px;
            transition: all 0.2s;
        }

        .view-btn.active,
        .view-btn:hover {
            background: #6c5ce7;
            color: white;
        }

        /* Table Styles */
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }

        table th,
        table td {
            padding: 12px 15px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        table th {
            background-color: #f8f9fa;
            color: #d63031;
            font-weight: 600;
        }

        table tr:hover {
            background-color: #f1f2f6;
        }

        .no-data {
            text-align: center;
            padding: 30px;
            color: #888;
            font-style: italic;
        }

        .subtotal {
            text-align: right;
            font-weight: bold;
            color: #d63031;
            margin-top: 15px;
            padding: 10px;
            background: #fff5f5;
            border-radius: 5px;
        }

        /* Accordion Styles */
        .accordion-item {
            border: 1px solid #ddd;
            margin-bottom: 10px;
            border-radius: 5px;
            overflow: hidden;
        }

        .accordion-header {
            background: #f8f9fa;
            padding: 15px;
            cursor: pointer;
            display: flex;
            justify-content: space-between;
            font-weight: bold;
            color: #444;
        }

        .accordion-header:hover {
            background: #e9ecef;
        }

        .accordion-content {
            display: none;
            padding: 15px;
            background: #fff;
            border-top: 1px solid #ddd;
        }

        .accordion-content.active {
            display: block;
        }

        .total-year {
            text-align: right;
            margin-top: 30px;
            padding-top: 20px;
            padding-right: 20px;
            border-top: 3px solid #d63031;
            font-size: 20px;
            font-weight: bold;
            color: #d63031;
            page-break-inside: avoid;
            overflow: visible;
            white-space: nowrap;
        }
        /* ===== Horizontal Scroll Table (Mobile Safe) ===== */
.table-scroll {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
}

.table-scroll table {
    min-width: 650px; /* bikin tabel geser ke samping */
}

/* Biar gak keluar dari container */
.container {
    overflow-x: hidden;
}
    </style>
</head>

<body>

    <div class="container">
        <div class="header">
            <h1>📉 Pengeluaran Bulanan</h1>
            <a href="<?php echo $backLink; ?>" class="back-btn">⬅ Kembali</a>
        </div>

        <div class="controls">
            <div>
                <label for="monthFilter">Filter Bulan:</label>
                <select id="monthFilter" onchange="filterByMonth()">
                    <option value="">-- Pilih Bulan --</option>
                </select>
            </div>
            <div class="view-buttons">
                <button class="view-btn" onclick="downloadPDF()"
                    style="background: #e74c3c; color: white; border: none;">📄 Download PDF</button>
                <button class="view-btn active" onclick="switchView('filter')">📊 Filter View</button>
                <button class="view-btn" onclick="switchView('accordion')">📂 Semua Bulan</button>
            </div>
        </div>

        <!-- Filter View -->
       <div id="filterView">
    <div class="table-scroll">
        <table id="filterTable">

                <thead>
                    <tr>
                        <th width="5%">No</th>
                        <th width="20%">Tanggal</th>
                        <th width="50%">Keterangan</th>
                        <th width="25%">Jumlah (Rp)</th>
                    </tr>
                </thead>
                <tbody id="filterTableBody">
                    <tr>
                        <td colspan="4" class="no-data">Pilih bulan untuk melihat data</td>
                    </tr>
                </tbody>
                    </table>
    </div>

     <div class="subtotal" id="filterSubtotal" style="display:none;"></div>
</div>


        <!-- Accordion View -->
        <div id="accordionView" style="display: none;">
            <div id="monthAccordion"></div>
            <div class="total-year">
                Total Pengeluaran: <span id="totalYear">Rp 0</span>
            </div>
        </div>

    </div>

    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
    <script>
        // ... (existing variables) ...

        function downloadPDF() {
            // Force switch to accordion view
            switchView('accordion');

            // Expand all accordion items
            document.querySelectorAll('.accordion-content').forEach(el => el.style.display = 'block');

            const element = document.getElementById('accordionView');
            element.style.paddingBottom = '100px'; // Add extra space

            const opt = {
                margin: [10, 10, 50, 10],
                filename: 'Laporan Pengeluaran.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 3 },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', properties: { title: 'Laporan Pengeluaran' } }
            };

           // Generate PDF (PREVIEW DULU)
html2pdf()
    .set(opt)
    .from(element)
    .outputPdf('bloburl')
    .then(function (pdfUrl) {
        const newWindow = window.open('', '_blank');
        newWindow.document.write(`<html><head><title>Laporan Pengeluaran</title></head><body style="margin:0;"><object data="${pdfUrl}" type="application/pdf" width="100%" height="100%"></object></body></html>`);
        newWindow.document.close();
        element.style.paddingBottom = ''; // Reset
    });

        }

        let pengeluaranData = [];
        // ... (rest of existing script) ...
        // Data grouped by YYYY-MM
        let groupedData = {};
        const months = [
            'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
            'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ];

        document.addEventListener('DOMContentLoaded', function () {
            loadData();
        });

        function loadData() {
            fetch('actions/pengeluaran_api.php')
                .then(r => r.json())
                .then(res => {
                    if (res.success && Array.isArray(res.data)) {
                        pengeluaranData = res.data;
                        processData();
                        initMonthSelect();
                        // ⬅️ Auto-select bulan terbaru dari data
const dataKeys = Object.keys(groupedData);
if (dataKeys.length > 0) {
    // Cari bulan terbaru (format YYYY-MM)
    const latestKey = dataKeys.reduce((a, b) => (a > b ? a : b));
    document.getElementById('monthFilter').value = latestKey;
    filterByMonth();
}

                    }
                })
                .catch(e => console.error("Error loading expenditure:", e));
        }

        function processData() {
            groupedData = {};
            pengeluaranData.forEach(item => {
                if (!item.tanggal) return;
                // item.tanggal format YYYY-MM-DD
                const parts = item.tanggal.split('-');
                if (parts.length < 2) return;

                const key = `${parts[0]}-${parts[1]}`; // YYYY-MM
                if (!groupedData[key]) groupedData[key] = { items: [], total: 0 };

                const amount = parseInt(item.biaya) || 0;
                groupedData[key].items.push(item);
                groupedData[key].total += amount;
            });

            populateAccordion();
        }

        function initMonthSelect() {
            const select = document.getElementById('monthFilter');
            select.innerHTML = '<option value="">-- Pilih Bulan --</option>';

            // Sort keys descending
            const keys = Object.keys(groupedData).sort().reverse();

            keys.forEach(key => {
                // key is YYYY-MM
                const [year, month] = key.split('-');
                const monthName = months[parseInt(month) - 1];

                const opt = document.createElement('option');
                opt.value = key;
                opt.textContent = `${monthName} ${year}`;
                select.appendChild(opt);
            });
        }

        function filterByMonth() {
            const key = document.getElementById('monthFilter').value;
            const tbody = document.getElementById('filterTableBody');
            const subtotalEl = document.getElementById('filterSubtotal');

            tbody.innerHTML = '';

            if (!key || !groupedData[key]) {
                tbody.innerHTML = '<tr><td colspan="4" class="no-data">Tidak ada data pengeluaran untuk bulan ini</td></tr>';
                subtotalEl.style.display = 'none';
                return;
            }

            const data = groupedData[key];

            data.items.forEach((item, index) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${formatDate(item.tanggal)}</td>
                    <td>${item.keterangan || '-'}</td>
                    <td>Rp ${parseInt(item.biaya).toLocaleString('id-ID')}</td>
                `;
                tbody.appendChild(tr);
            });

            subtotalEl.innerText = `Total Bulan Ini: Rp ${data.total.toLocaleString('id-ID')}`;
            subtotalEl.style.display = 'block';
        }

        function populateAccordion() {
            const container = document.getElementById('monthAccordion');
            container.innerHTML = '';
            let grandTotal = 0;

            const keys = Object.keys(groupedData).sort().reverse();

            if (keys.length === 0) {
                container.innerHTML = '<div class="no-data">Belum ada data pengeluaran.</div>';
            }

            keys.forEach(key => {
                const data = groupedData[key];
                grandTotal += data.total;

                const [year, month] = key.split('-');
                const monthName = months[parseInt(month) - 1];

                const itemDiv = document.createElement('div');
                itemDiv.className = 'accordion-item';

                const header = document.createElement('div');
                header.className = 'accordion-header';
                header.innerHTML = `
                    <span>${monthName} ${year}</span>
                    <span>Rp ${data.total.toLocaleString('id-ID')}</span>
                `;
                header.onclick = () => {
                    const content = itemDiv.querySelector('.accordion-content');
                    content.style.display = (content.style.display === 'block') ? 'none' : 'block';
                };

                const content = document.createElement('div');
                content.className = 'accordion-content';

               let tableHtml = `
    <div class="table-scroll">
        <table>
            <thead>
                <tr>
                    <th>Tanggal</th>
                    <th>Keterangan</th>
                    <th>Jumlah</th>
                </tr>
            </thead>
            <tbody>
`;


                data.items.forEach(item => {
                    tableHtml += `
                        <tr>
                            <td>${formatDate(item.tanggal)}</td>
                            <td>${item.keterangan || '-'}</td>
                            <td>Rp ${parseInt(item.biaya).toLocaleString('id-ID')}</td>
                        </tr>
                    `;
                });

               tableHtml += '</tbody></table></div>';

                content.innerHTML = tableHtml;

                itemDiv.appendChild(header);
                itemDiv.appendChild(content);
                container.appendChild(itemDiv);
            });

            document.getElementById('totalYear').innerText = `Rp ${grandTotal.toLocaleString('id-ID')}`;
        }

       function switchView(view) {
    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));

    if (view === 'filter') {
        document.getElementById('filterView').style.display = 'block';
        document.getElementById('accordionView').style.display = 'none';
        document.querySelector('button[onclick="switchView(\'filter\')"]').classList.add('active');
    } else {
    document.getElementById('filterView').style.display = 'none';
    document.getElementById('accordionView').style.display = 'block';
    document.querySelector('button[onclick="switchView(\'accordion\')"]').classList.add('active');

    // Reset dropdown
    document.getElementById('monthFilter').value = '';
    // Reset subtotal
    document.getElementById('filterSubtotal').style.display = 'none';
    // ⬅️ Penting: update filter view supaya muncul pesan "Tidak ada data..."
    filterByMonth();
}

}


        function formatDate(dateString) {
            if (!dateString) return '-';
            const [y, m, d] = dateString.split('-');
            return `${d}/${m}/${y}`;
        }
    </script>
</body>

</html>