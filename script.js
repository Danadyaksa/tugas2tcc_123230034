// Sesuaikan IP jika di-deploy ke Cloud, untuk lokal pakai localhost
const API_URL = 'http://localhost:3000/api/v1/notes'; 

// Palet warna Pastel yang sangat Soft (Cewek banget)
const softPastelColors = [
    '#FFEDF2', // Pink sangat muda
    '#E9F6FF', // Biru awan muda
    '#F0FFF0', // Hijau melon muda
    '#FFF9E5', // Kuning mentega muda
    '#F3E5F5', // Lavender muda
    '#FFF5EB'  // Peach muda
];

document.addEventListener('DOMContentLoaded', ambilDaftarCatatan);

async function ambilDaftarCatatan() {
    try {
        const response = await fetch(API_URL);
        const hasil = await response.json();
        const daftarCatatan = hasil.payload; 
        
        const wadahCatatan = document.getElementById('notesList');
wadahCatatan.innerHTML = '';

        if (daftarCatatan.length === 0) {
            wadahCatatan.innerHTML = '<p class="empty-text">Belum ada catatan.</p>';
            return;
        }

        daftarCatatan.forEach((item, indeks) => {
            const formatTanggal = new Date(item.tanggal_dibuat).toLocaleDateString('id-ID', {
                day: '2-digit', month: 'short', year: 'numeric'
            });
            
            // Pilih warna berdasarkan urutan
            const warnaKartu = softPastelColors[indeks % softPastelColors.length];

            // Render struktur kartu baru yang simpel (HAPUS fungsi transform rotate)
wadahCatatan.innerHTML += `
                <div class="note-card" style="background-color: ${warnaKartu};">
                    <div class="card-header">
                        <h3>${item.judul}</h3>
                        <span class="card-date">${formatTanggal}</span>
                    </div>
                    <div class="card-body">
                        <p>${item.isi}</p>
                    </div>
                    <div class="card-actions">
                        <button class="action-btn edit" onclick="editCatatan('${item.id}', '${item.judul.replace(/'/g, "\\'")}', '${item.isi.replace(/'/g, "\\'")}')">Ubah</button>
                        <button class="action-btn delete" onclick="hapusCatatan('${item.id}')">Hapus</button>
                    </div>
                </div>
            `;
        });
    } catch (err) {
        console.error('Gagal mengambil data:', err);
        document.getElementById('notesList').innerHTML = '<p class="error-text">Gagal terhubung ke server.</p>';
    }
}

async function saveNote() {
    const idInput = document.getElementById('noteId').value;
    const judulInput = document.getElementById('judul').value;
    const isiInput = document.getElementById('isi').value;
    const saveBtn = document.getElementById('saveBtn');

    if (!judulInput || !isiInput) {
        alert('Judul dan isi catatan jangan dikosongkan ya..');
        return;
    }

    saveBtn.innerText = 'Menyimpan...';
    saveBtn.disabled = true;

    const metode = idInput ? 'PUT' : 'POST';
    const endpoint = idInput ? `${API_URL}/${idInput}` : API_URL;

    try {
        await fetch(endpoint, {
            method: metode,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ judul: judulInput, isi: isiInput })
        });

        // Reset Form
        document.getElementById('noteId').value = '';
        document.getElementById('judul').value = '';
        document.getElementById('isi').value = '';
        saveBtn.innerText = 'Simpan Catatan';
        saveBtn.disabled = false;
        
        ambilDaftarCatatan();
    } catch (err) {
        console.error('Catatan gagal disimpan:', err);
        saveBtn.innerText = 'Gagal Simpan';
        saveBtn.disabled = false;
    }
}

function editCatatan(id, judul, isi) {
    document.getElementById('noteId').value = id;
    document.getElementById('judul').value = judul;
    document.getElementById('isi').value = isi;
    document.getElementById('saveBtn').innerText = 'Perbarui Catatan';
    // Scroll pelan ke atas
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function hapusCatatan(id) {
    if (!confirm('Catatan ini mau dihapus?')) return;

    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        ambilDaftarCatatan();
    } catch (err) {
        console.error('Gagal menghapus:', err);
    }
}