import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SUPABASE_URL = 'https://srmapdrqdsnsetkjeahq.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNybWFwZHJxZHNuc2V0a2plYWhxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4NTI5MTksImV4cCI6MjA3NDQyODkxOX0.jSjn6oAp6KtYlJ6tBUuzBmOJzuxkxt4o8r_dltmncys'

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// === Element DOM ===
const gallery = document.getElementById('gallery')
const form = document.getElementById('formSkincare')
const modalTitle = document.getElementById('modalTitle')
const alertBox = document.getElementById('alert')
const modal = new bootstrap.Modal(document.getElementById('modalForm'))

// === Fungsi Alert ===
function showAlert(msg, type='success') {
  alertBox.textContent = msg
  alertBox.className = `alert alert-${type}`
  alertBox.classList.remove('d-none')
  setTimeout(() => alertBox.classList.add('d-none'), 2000)
}

// === Ambil Data dari Supabase ===
async function fetchData() {
  const { data, error } = await supabase
    .from('skincare')
    .select('*')
    .order('id', { ascending: false })

  if (error) {
    console.error('Error fetch data:', error)
    showAlert('Gagal memuat data!', 'danger')
    return
  }

  gallery.innerHTML = ''

  data.forEach(item => {
    const card = document.createElement('div')
    card.className = 'col-md-4'
    card.innerHTML = `
      <div class="card p-3 mb-3 shadow">
        <h5>${item.nama_produk}</h5>
        <p><strong>Brand:</strong> ${item.brand || '-'}</p>
        <p><strong>Harga:</strong> ${item.harga || '-'}</p>
        <p><strong>Kategori:</strong> ${item.kategori || '-'}</p>
        <p><strong>Tanggal Beli:</strong> ${item.tanggal_beli || '-'}</p>
        <p><strong>Kondisi:</strong> ${item.kondisi || '-'}</p>
        <button class="btn btn-warning btn-sm me-2" onclick="openEdit(${item.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteData(${item.id})">Hapus</button>
      </div>
    `
    gallery.appendChild(card)
  })
}

// === Tambah / Update Data ===
form.addEventListener('submit', async (e) => {
  e.preventDefault()

  const id = document.getElementById('id').value

  const dataInput = {
    nama_produk: form.nama_produk.value,
    brand: form.brand.value,
    harga: form.harga.value,
    kategori: form.kategori.value,
    tanggal_beli: form.tanggal_beli.value,
    kondisi: form.kondisi.value
  }

  try {
    if (id) {
      await supabase.from('skincare').update(dataInput).eq('id', id)
      showAlert('Produk berhasil diupdate!')
    } else {
      await supabase.from('skincare').insert([dataInput])
      showAlert('Produk berhasil ditambahkan!')
    }
    form.reset()
    modal.hide()
    fetchData()
  } catch (err) {
    console.error(err)
    showAlert('Terjadi kesalahan!', 'danger')
  }
})

// === Delete Data ===
window.deleteData = async function (id) {
  if (!confirm('Yakin ingin hapus?')) return

  try {
    await supabase.from('skincare').delete().eq('id', id)
    showAlert('Produk berhasil dihapus!', 'danger')
    fetchData()
  } catch (err) {
    console.error(err)
    showAlert('Terjadi kesalahan!', 'danger')
  }
}

// === Filter & Search ===
const searchInput = document.getElementById('searchInput')
const filterKategori = document.getElementById('filterKategori')

async function filterData() {
  const keyword = searchInput.value.toLowerCase()
  const kategori = filterKategori.value

  let query = supabase.from('skincare').select('*').order('id', { ascending: false })

  if (kategori && kategori !== 'all') {
    query = query.eq('kategori', kategori)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error filter data:', error)
    showAlert('Gagal memuat data!', 'danger')
    return
  }

  gallery.innerHTML = ''

  // Filter pencarian berdasarkan nama_produk atau brand
  const hasil = data.filter(item =>
    item.nama_produk.toLowerCase().includes(keyword) ||
    (item.brand && item.brand.toLowerCase().includes(keyword))
  )

  if (hasil.length === 0) {
    gallery.innerHTML = `<div class="col-12"><p class="text-center text-muted">Produk tidak ditemukan</p></div>`
    return
  }

  hasil.forEach(item => {
    const card = document.createElement('div')
    card.className = 'col-md-4'
    card.innerHTML = `
      <div class="card p-3 mb-3 shadow">
        <h5>${item.nama_produk}</h5>
        <p><strong>Brand:</strong> ${item.brand || '-'}</p>
        <p><strong>Harga:</strong> ${item.harga || '-'}</p>
        <p><strong>Kategori:</strong> ${item.kategori || '-'}</p>
        <p><strong>Tanggal Beli:</strong> ${item.tanggal_beli || '-'}</p>
        <p><strong>Kondisi:</strong> ${item.kondisi || '-'}</p>
        <button class="btn btn-warning btn-sm me-2" onclick="openEdit(${item.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteData(${item.id})">Hapus</button>
      </div>
    `
    gallery.appendChild(card)
  })
}

// === Event Search dan Filter ===
searchInput.addEventListener('input', filterData)
filterKategori.addEventListener('change', filterData)

// === Open Modal Edit ===
window.openEdit = async function (id) {
  const { data, error } = await supabase.from('skincare').select('*').eq('id', id)

  if (error) {
    console.error(error)
    return
  }

  if (data.length > 0) {
    const item = data[0]
    document.getElementById('id').value = item.id
    form.nama_produk.value = item.nama_produk
    form.brand.value = item.brand
    form.harga.value = item.harga
    form.kategori.value = item.kategori
    form.tanggal_beli.value = item.tanggal_beli
    form.kondisi.value = item.kondisi
    modalTitle.textContent = 'Edit Produk'
    modal.show()
  }
}



// === Reset Modal Saat Tambah ===
document.querySelector('[data-bs-target="#modalForm"]').addEventListener('click', () => {
  form.reset()
  document.getElementById('id').value = ''
  modalTitle.textContent = 'Tambah Produk'
})

// === Inisialisasi ===
fetchData().then(() => {
  filterData() // supaya pas awal langsung tampil semua
})

