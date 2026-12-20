const ADMIN_WA = '6285233387129';
const DP = 50000;
const BUKA = new Date('2026-12-20T00:00:00+07:00');
const TUTUP = new Date('2027-01-13T23:59:59+07:00');
const rp = n => 'Rp' + n.toLocaleString('id-ID');
const $ = id => document.getElementById(id);
let pesananTerakhir = null;

function hitung() {
  const harga = +$('lengan').selectedOptions[0].dataset.harga;
  const jumlah = Math.max(1, parseInt($('jumlah').value) || 1);
  const total = harga * jumlah;
  $('rPesanan').textContent = `${jumlah} kaos ${$('desain').value}, lengan ${$('lengan').value.toLowerCase()}, ukuran ${$('ukuran').value}`;
  $('rTotal').textContent = rp(total);
  $('rSisa').textContent = rp(Math.max(0, total - DP));
  return {harga, jumlah, total};
}
['desain','lengan','ukuran','jumlah'].forEach(id => $(id).addEventListener('input', hitung));

/* Pilih desain lewat kartu gambar */
const kartu = document.querySelectorAll('.desain-card');
function tandai() {
  kartu.forEach(k => k.classList.toggle('aktif', k.dataset.desain === $('desain').value));
}
kartu.forEach(k => {
  const pilih = () => { $('desain').value = k.dataset.desain; tandai(); hitung(); $('form').scrollIntoView({behavior:'smooth'}); };
  k.addEventListener('click', pilih);
  k.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pilih(); } });
});
$('desain').addEventListener('input', tandai);

/* Status PO dan hitung mundur */
function statusPO() {
  const now = new Date();
  const btn = $('btnKirim');
  const cd = $('countdown');
  let target, label;
  if (now < BUKA) {
    btn.disabled = true; target = BUKA; label = 'PO dibuka dalam';
    $('infoPO').textContent = 'PO belum dibuka. Pemesanan mulai 20 Desember 2026.';
  } else if (now > TUTUP) {
    btn.disabled = true;
    $('infoPO').textContent = 'PO sudah ditutup pada 13 Januari 2027.';
    cd.innerHTML = '<span class="info">PO sudah ditutup.</span>'; return;
  } else {
    target = TUTUP; label = 'PO ditutup dalam';
    $('infoPO').textContent = 'PO dibuka sampai 13 Januari 2027.';
  }
  const s = Math.max(0, Math.floor((target - now) / 1000));
  const p = [['Hari', Math.floor(s/86400)], ['Jam', Math.floor(s%86400/3600)], ['Menit', Math.floor(s%3600/60)], ['Detik', s%60]];
  cd.innerHTML = `<span class="info w-100">${label}</span>` + p.map(([n,v]) => `<div class="kotak"><b>${String(v).padStart(2,'0')}</b><small>${n}</small></div>`).join('');
}

/* Struk */
function buatNoPesanan() {
  const d = new Date();
  const t = d.getFullYear().toString().slice(2) + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
  return `BD-${t}-${Math.floor(1000 + Math.random()*9000)}`;
}

$('formPesan').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (!f.checkValidity()) { f.classList.add('was-validated'); return; }
  const {harga, jumlah, total} = hitung();
  const catatan = $('catatan').value.trim();
  pesananTerakhir = {
    no: buatNoPesanan(),
    tgl: new Date().toLocaleString('id-ID', {dateStyle:'long', timeStyle:'short'}),
    nama: $('nama').value.trim(), wa: $('wa').value.trim(),
    desain: $('desain').value, lengan: $('lengan').value, ukuran: $('ukuran').value,
    harga, jumlah, total, catatan
  };
  const o = pesananTerakhir;
  $('sNo').textContent = o.no; $('sTgl').textContent = o.tgl;
  $('sNama').textContent = o.nama; $('sWa').textContent = o.wa;
  $('sDesain').textContent = o.desain; $('sLengan').textContent = o.lengan;
  $('sUkuran').textContent = o.ukuran; $('sHarga').textContent = rp(o.harga);
  $('sJumlah').textContent = o.jumlah; $('sTotal').textContent = rp(o.total);
  $('sDp').textContent = rp(DP); $('sSisa').textContent = rp(Math.max(0, o.total - DP));
  $('sCatatan').textContent = o.catatan; $('sCatatanRow').style.display = o.catatan ? '' : 'none';
  bootstrap.Modal.getOrCreateInstance($('modalStruk')).show();
});

$('btnWa').addEventListener('click', () => {
  const o = pesananTerakhir; if (!o) return;
  const pesan = [
    "Assalamu'alaikum, saya ingin memesan Kaos Merchandise Badridduja.",
    '',
    `No. Pesanan: ${o.no}`,
    `Nama: ${o.nama}`,
    `No. WA: ${o.wa}`,
    `Desain: ${o.desain} (Hitam)`,
    `Lengan: ${o.lengan}`,
    `Ukuran: ${o.ukuran}`,
    `Jumlah: ${o.jumlah}`,
    `Total: ${rp(o.total)}`,
    `DP: ${rp(DP)}`,
    `Sisa: ${rp(Math.max(0, o.total - DP))}`,
    o.catatan ? `Catatan: ${o.catatan}` : ''
  ].filter((l, i) => l !== '' || i === 1).join('\n');
  window.open(`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(pesan)}`, '_blank');
});

$('btnCetak').addEventListener('click', () => window.print());

$('btnUnduh').addEventListener('click', async () => {
  if (!window.html2canvas) { window.print(); return; }
  const c = await html2canvas($('struk'), {backgroundColor: '#ffffff', scale: 2});
  const a = document.createElement('a');
  a.download = `struk-${pesananTerakhir.no}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
});

/* Animasi muncul saat scroll */
const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('tampil'); io.unobserve(x.target); } }), {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

hitung(); tandai(); statusPO(); setInterval(statusPO, 1000);
