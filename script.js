/* =====================================================
   ALPO - script.js (versi lengkap)

   Fitur 1: tab aktif berpindah saat diklik
   Fitur 2: dropdown (buka/tutup, pilih item)
   Fitur 3: galeri dibuat dari DATA, bukan ditulis manual di HTML
   Fitur 4: pencarian + filter kategori + urutan
   Fitur 5: tombol "Explore more photos" (muat lebih banyak)
   Fitur 6: mengambil foto dari internet dengan fetch() (API)
   Fitur 7: login / sign up (localStorage) + tombol suka

   Alur besar program:
   DATA + STATE  --->  renderGallery()  --->  tampilan di layar
   Setiap ada klik/ketikan: ubah STATE, lalu gambar ulang tampilan.
   ===================================================== */


/* =====================================================
   0. PENGATURAN
   Angka dan alamat yang dipakai di banyak tempat dikumpulkan di sini,
   supaya mudah diubah di satu tempat saja.
   ===================================================== */
const INITIAL_COUNT = 12;   // jumlah foto saat halaman pertama dibuka
const PAGE_SIZE = 8;        // jumlah foto yang bertambah tiap klik "Explore more photos"

// Picsum: layanan foto gratis tanpa API key, cocok untuk belajar fetch().
// Hasilnya berupa daftar foto (JSON) yang dibagi per halaman (?page=1, 2, 3, ...)
const API_URL = "https://picsum.photos/v2/list";

// Nama "laci" di localStorage (penyimpanan kecil di browser)
const USERS_KEY = "alpo_users";
const SESSION_KEY = "alpo_session";


/* =====================================================
   1. DATA
   Array berisi object. Satu object = satu foto / satu koleksi.
   Foto lokal ini berupa gradasi warna (a -> b). Foto dari internet
   punya properti tambahan "src" (alamat gambar).
   ===================================================== */
const photos = [
  { id: 1,  author: "Sofia Chen",     category: "Travel",              type: "Editorial",     height: 330, a: "#2a8fa8", b: "#9bb4c0", tags: ["coastal living", "sea", "cliff"] },
  { id: 2,  author: "Oliver Park",    category: "Interiors",           type: "Editorial",     height: 250, a: "#e9dcc6", b: "#b98a63", tags: ["slow mornings", "chair", "minimal"] },
  { id: 3,  author: "Luca Moretti",   category: "Nature",              type: "Wallpapers",    height: 290, a: "#e5b9a3", b: "#5f7f4a", tags: ["wild places", "mountains", "trail"] },
  { id: 4,  author: "Isabella Green", category: "Nature",              type: "Wallpapers",    height: 350, a: "#2f4a33", b: "#16261a", tags: ["wild places", "forest", "fern"] },
  { id: 5,  author: "Daniel Lee",     category: "Food & drink",        type: "Editorial",     height: 250, a: "#1f5fae", b: "#0f3f80", tags: ["lemon", "still life", "blue"] },
  { id: 6,  author: "Amara Okafor",   category: "People",              type: "Editorial",     height: 350, a: "#e8c9a0", b: "#c98f55", tags: ["portrait", "golden hour"] },
  { id: 7,  author: "Mia Thompson",   category: "Food & drink",        type: "Editorial",     height: 250, a: "#b8bdb9", b: "#7d8a86", tags: ["slow mornings", "cafe", "croissant"] },
  { id: 8,  author: "Finn Brooks",    category: "Nature",              type: "Wallpapers",    height: 270, a: "#d9c8a9", b: "#2e9aa3", tags: ["coastal living", "beach", "aerial"] },
  { id: 9,  author: "Alex Rivera",    category: "Street photography",  type: "Editorial",     height: 260, a: "#14283f", b: "#d9772b", tags: ["night", "city", "rain"] },
  { id: 10, author: "Emma Wilson",    category: "Nature",              type: "Wallpapers",    height: 250, a: "#f2dca0", b: "#d9593a", tags: ["wild places", "flowers", "poppy"] },
  { id: 11, author: "Noah Kim",       category: "Architecture",        type: "3D & renders",  height: 300, a: "#d9694a", b: "#1d58b0", tags: ["colorful", "stairs", "pink"] },
  { id: 12, author: "Eva Laurent",    category: "Textures & patterns", type: "3D & renders",  height: 220, a: "#f2cdbd", b: "#e8a98f", tags: ["still life", "vase", "pastel"] },
  { id: 13, author: "Hana Sato",      category: "Textures & patterns", type: "Illustrations", height: 280, a: "#f2c14e", b: "#e07a5f", tags: ["pattern", "abstract", "warm"] },
  { id: 14, author: "Rafael Cruz",    category: "Architecture",        type: "3D & renders",  height: 240, a: "#cfd8dc", b: "#607d8b", tags: ["minimal", "concrete", "geometry"] },
  { id: 15, author: "Chloe Martin",   category: "Travel",              type: "Editorial",     height: 310, a: "#f4a261", b: "#264653", tags: ["coastal living", "harbor", "boats"] },
  { id: 16, author: "Ethan Cole",     category: "Interiors",           type: "3D & renders",  height: 270, a: "#f1e3d3", b: "#c8a98b", tags: ["slow mornings", "sofa", "warm light"] },
  { id: 17, author: "Maya Ito",       category: "People",              type: "Illustrations", height: 300, a: "#a8dadc", b: "#457b9d", tags: ["portrait", "blue", "sketch"] },
];

// Data koleksi. "keyword" = kata yang dicari saat kartu koleksi diklik.
const collections = [
  { title: "The art of less",  count: 86,  description: "Shape, space & simplicity",     keyword: "minimal",       a: "#d9cdb8", b: "#a88c6a" },
  { title: "A softer pace",    count: 124, description: "Find beauty in the everyday",   keyword: "slow mornings", a: "#e8d8bd", b: "#8f7a55" },
  { title: "Outside, always",  count: 208, description: "A breath of fresh perspective", keyword: "wild places",   a: "#3d6b6a", b: "#1f3a35" },
];


/* =====================================================
   2. FUNGSI BANTU (helper)
   Fungsi kecil yang dipakai di banyak tempat.
   ===================================================== */

// Mengubah karakter berbahaya (< > & ") menjadi teks biasa.
// Wajib dipakai saat memasukkan teks dari luar ke innerHTML,
// supaya tidak ada orang yang bisa menyelipkan kode HTML/JavaScript (serangan XSS).
function escapeHTML(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Membaca data dari localStorage. Data disimpan sebagai teks JSON,
// jadi perlu JSON.parse. try/catch menangani kasus localStorage diblokir browser.
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

// Menyimpan data ke localStorage (JSON.stringify mengubah object menjadi teks)
function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn("Gagal menyimpan ke localStorage:", error);
  }
}

// Menghapus satu data dari localStorage
function removeJSON(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn("Gagal menghapus dari localStorage:", error);
  }
}


/* =====================================================
   3. REFERENSI ELEMEN HTML (DOM)
   Dicari sekali di awal, lalu dipakai berulang.
   ===================================================== */
const gallery = document.querySelector(".gallery");
const emptyMessage = document.querySelector(".empty");
const statusMessage = document.getElementById("status");
const loadMoreBtn = document.getElementById("loadMore");
const toolbar = document.querySelector(".toolbar");
const searchForm = document.querySelector(".search");
const searchInput = document.querySelector(".search input");
const trendingItems = document.querySelectorAll(".trending-item");
const collectionsGrid = document.querySelector(".collections__grid");

// Elemen login
const authModal = document.getElementById("authModal");
const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authSubmit = document.getElementById("authSubmit");
const authError = document.getElementById("authError");
const nameField = document.getElementById("nameField");
const authSwitchText = document.getElementById("switchText");
const authSwitchBtn = document.getElementById("authSwitch");
const authTriggers = document.querySelectorAll("[data-auth]");  // tombol Log in & Sign up di navbar
const userArea = document.getElementById("userArea");
const userNameEl = document.getElementById("userName");
const logoutBtn = document.getElementById("logoutBtn");


/* =====================================================
   4. STATE
   Variabel yang berubah mengikuti tindakan pengguna (pakai `let`).
   ===================================================== */
let activeCategory = "Discover";   // tab kategori di bawah navbar
let activeGalleryTab = "For you";  // tab di atas galeri
let searchQuery = "";              // teks pencarian (huruf kecil)
let sortBy = "Featured";           // pilihan urutan
let visibleCount = INITIAL_COUNT;  // berapa foto yang boleh tampil sekarang
let apiPage = 1;                   // halaman berikutnya yang akan diambil dari API
let isLoading = false;             // true saat sedang menunggu jawaban internet
let currentUser = null;            // data pengguna yang login ({name, email}) atau null
let likedIds = [];                 // daftar id foto yang disukai pengguna
let authMode = "login";            // mode modal: "login" atau "signup"
let pendingLikeId = null;          // foto yang mau disukai saat pengguna belum login


/* =====================================================
   5. FUNGSI TAMPILAN GALERI
   ===================================================== */

// 5a. Menyaring dan mengurutkan foto sesuai STATE.
// Hanya MENGHITUNG daftar, tidak menyentuh HTML.
function getVisiblePhotos() {

  // filter: simpan hanya foto yang lolos semua syarat (return true)
  const result = photos.filter(function (photo) {

    // Syarat 1: kategori. "Discover" = semua. Foto dari internet punya category null,
    // jadi hanya muncul di "Discover".
    const matchCategory =
      activeCategory === "Discover" || photo.category === activeCategory;

    // Syarat 2: tab galeri. "For you" = semua jenis.
    const matchTab =
      activeGalleryTab === "For you" || photo.type === activeGalleryTab;

    // Syarat 3: pencarian. Gabungkan nama, kategori, dan tag jadi satu teks.
    // filter(Boolean) membuang nilai kosong (null) supaya tidak ikut tergabung.
    const haystack = [photo.author, photo.category, ...photo.tags]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    // Pecah kata kunci per kata, pastikan SETIAP kata ada di haystack
    const matchSearch = searchQuery.split(" ").every(function (word) {
      return haystack.includes(word);
    });

    return matchCategory && matchTab && matchSearch;
  });

  // sort: mengurutkan. Hasil negatif = a di depan, positif = b di depan.
  if (sortBy === "Newest") {
    result.sort((a, b) => b.id - a.id);                       // id besar dulu
  } else if (sortBy === "Name (A–Z)") {
    result.sort((a, b) => a.author.localeCompare(b.author));  // urut abjad
  }
  // "Featured" = urutan asli di array

  return result;
}

// 5b. Apakah pengguna sedang melihat tampilan awal (tanpa filter/pencarian)?
// Foto dari internet hanya diambil di tampilan ini.
function isDefaultView() {
  return activeCategory === "Discover" &&
         activeGalleryTab === "For you" &&
         searchQuery === "";
}

// 5c. Membuat HTML untuk SATU foto.
// Template literal (tanda ` `) membolehkan teks multi-baris dan ${variabel}.
function createCardHTML(photo) {
  const liked = likedIds.includes(photo.id);

  // Kalau foto punya "src" (dari internet), tampilkan <img>. Kalau tidak, kosong
  // (yang tampil hanya warna gradasi dari CSS).
  const image = photo.src
    ? `<img src="${photo.src}" alt="Foto oleh ${escapeHTML(photo.author)}" loading="lazy" />`
    : "";

  return `
    <figure class="card">
      <div class="photo" style="--h:${photo.height}px; --a:${photo.a || "#e6e3dc"}; --b:${photo.b || "#cfcac0"}">
        ${image}
        <button type="button" class="like ${liked ? "is-liked" : ""}"
                data-id="${photo.id}" aria-pressed="${liked}" aria-label="Suka foto ini">
          ${liked ? "♥" : "♡"}
        </button>
      </div>
      <figcaption>${escapeHTML(photo.author)}</figcaption>
    </figure>
  `;
}

// 5d. Menggambar ulang galeri sesuai STATE.
function renderGallery() {
  const list = getVisiblePhotos();

  // slice(0, n) = ambil n foto pertama saja (sisanya belum ditampilkan)
  const shown = list.slice(0, visibleCount);

  // map: tiap foto jadi teks HTML. join(""): sambung semuanya.
  // innerHTML: ganti isi elemen dengan HTML tersebut.
  gallery.innerHTML = shown.map(createCardHTML).join("");

  // Pesan "tidak ada hasil": tampil hanya kalau daftar kosong dan tidak sedang memuat
  emptyMessage.hidden = list.length > 0 || isLoading;

  // Tombol "Explore more": tampil kalau masih ada foto tersembunyi,
  // atau kalau di tampilan awal (karena masih bisa mengambil dari internet)
  const hasHiddenPhotos = list.length > visibleCount;
  loadMoreBtn.hidden = !(hasHiddenPhotos || isDefaultView());
  loadMoreBtn.disabled = isLoading;
  loadMoreBtn.textContent = isLoading ? "Loading…" : "Explore more photos";
}

// 5e. Dipanggil saat filter/pencarian/urutan berubah:
// kembali ke jumlah foto awal, lalu gambar ulang.
function refresh() {
  visibleCount = INITIAL_COUNT;
  renderGallery();
}

// 5f. Menampilkan / menyembunyikan pesan status (memuat atau gagal)
function showStatus(text, isError) {
  statusMessage.textContent = text;
  statusMessage.hidden = text === "";
  statusMessage.classList.toggle("is-error", Boolean(isError));
}


/* =====================================================
   6. FITUR 1: TAB
   Satu fungsi dipakai untuk dua kelompok tab.
   ===================================================== */
function setupTabs(selector, onChange) {
  const tabs = document.querySelectorAll(selector);

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function (event) {
      event.preventDefault();   // cegah <a href="#"> meloncat ke atas halaman

      tabs.forEach(function (t) { t.classList.remove("is-active"); });  // hapus aktif di semua tab
      tab.classList.add("is-active");                                   // aktifkan tab yang diklik

      if (onChange) {
        onChange(tab.textContent.trim());   // kabari bagian lain: tab berganti ke apa
      }
    });
  });
}

setupTabs(".categories .tab", function (name) {
  activeCategory = name;
  refresh();
});

setupTabs(".toolbar__tabs .tab", function (name) {
  activeGalleryTab = name;
  refresh();
});


/* =====================================================
   7. FITUR 2: DROPDOWN
   Struktur HTML: .dropdown > .dropdown__toggle (tombol) + .dropdown__menu (daftar)
   Menu terbuka saat .dropdown punya class "is-open" (diatur di CSS).

   - name    : nilai atribut data-dropdown di HTML
   - options : { updateLabel: true/false, onSelect: fungsi }
   ===================================================== */
function setupDropdown(name, options) {
  const dropdown = document.querySelector('[data-dropdown="' + name + '"]');
  const toggle = dropdown.querySelector(".dropdown__toggle");
  const label = dropdown.querySelector(".dropdown__label");
  const items = dropdown.querySelectorAll(".dropdown__menu button");

  // Menutup menu
  function close() {
    dropdown.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }

  // Klik tombol: buka kalau tertutup, tutup kalau terbuka.
  // classList.toggle mengembalikan true jika class sekarang ADA.
  toggle.addEventListener("click", function () {
    const isOpen = dropdown.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen);
  });

  // Klik salah satu item di menu
  items.forEach(function (item) {
    item.addEventListener("click", function () {
      const value = item.dataset.value;   // baca atribut data-value dari HTML

      if (options.updateLabel) {
        label.textContent = value;                                          // ganti tulisan tombol
        items.forEach(function (i) { i.classList.remove("is-selected"); });
        item.classList.add("is-selected");                                  // tandai item terpilih
      }

      close();

      if (options.onSelect) {
        options.onSelect(value);
      }
    });
  });

  // Klik di LUAR dropdown: tutup menu
  document.addEventListener("click", function (event) {
    if (!dropdown.contains(event.target)) {
      close();
    }
  });

  // Tekan Escape: tutup menu
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      close();
    }
  });
}

// Dropdown "Explore" di navbar: hanya buka/tutup
setupDropdown("explore", {});

// Dropdown urutan: label berubah, lalu galeri diurutkan ulang
setupDropdown("sort", {
  updateLabel: true,
  onSelect: function (value) {
    sortBy = value;
    refresh();
  },
});


/* =====================================================
   8. FITUR 4: PENCARIAN
   ===================================================== */

// Simpan kata kunci ke state (huruf kecil, tanpa spasi berlebih), lalu gambar ulang
function updateSearch(value) {
  searchQuery = value.trim().toLowerCase();
  refresh();
}

// Setiap huruf yang diketik: hasil langsung berubah
searchInput.addEventListener("input", function () {
  updateSearch(searchInput.value);
});

// Tekan Enter / klik tombol panah: cegah halaman reload, lalu geser ke galeri
searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  updateSearch(searchInput.value);
  toolbar.scrollIntoView({ behavior: "smooth" });
});

// Klik "Trending searches": isi kotak pencarian dengan kata tersebut
trendingItems.forEach(function (item) {
  item.addEventListener("click", function () {
    searchInput.value = item.textContent.trim();
    updateSearch(searchInput.value);
    toolbar.scrollIntoView({ behavior: "smooth" });
  });
});


/* =====================================================
   9. KOLEKSI (dibuat dari data, sama seperti galeri)
   ===================================================== */
function renderCollections() {
  collectionsGrid.innerHTML = collections.map(function (item) {
    return `
      <article class="collection" data-keyword="${escapeHTML(item.keyword)}">
        <div class="collection__img" style="--a:${item.a}; --b:${item.b}"></div>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${item.count} photos · ${escapeHTML(item.description)}</p>
      </article>
    `;
  }).join("");
}

// EVENT DELEGATION: satu listener di elemen induk menangani klik semua kartu di dalamnya.
// Cocok untuk elemen yang dibuat ulang oleh JavaScript, karena listener tidak ikut hilang.
// closest(".collection") mencari kartu terdekat dari elemen yang diklik.
collectionsGrid.addEventListener("click", function (event) {
  const card = event.target.closest(".collection");
  if (!card) return;

  searchInput.value = card.dataset.keyword;
  updateSearch(searchInput.value);
  toolbar.scrollIntoView({ behavior: "smooth" });
});


/* =====================================================
   10. FITUR 5 & 6: MUAT LEBIH BANYAK + AMBIL DATA DARI INTERNET
   ===================================================== */

// Mengubah data mentah dari API menjadi bentuk object yang sama dengan foto lokal
function convertApiPhoto(item) {
  const ratio = item.height / item.width;   // perbandingan tinggi : lebar foto asli

  return {
    id: 1000 + Number(item.id),   // +1000 supaya id tidak bentrok dengan foto lokal
    author: item.author,
    category: null,               // API ini tidak punya kategori
    type: null,
    // Tinggi kartu = lebar kolom (~328px) x rasio, dibatasi 200-380px agar rapi
    height: Math.min(Math.max(Math.round(328 * ratio), 200), 380),
    src: "https://picsum.photos/id/" + item.id + "/600/" + Math.round(600 * ratio),
    tags: [],
  };
}

// Mengambil satu halaman foto dari internet.
// async/await: "tunggu jawaban internet" tanpa membekukan halaman.
async function fetchMorePhotos() {
  if (isLoading) return;   // sedang memuat? jangan mulai lagi

  isLoading = true;
  showStatus("Memuat foto…");
  renderGallery();   // supaya tombol berubah jadi "Loading…"

  // try/catch/finally: coba jalankan; kalau ada error, tangani; terakhir selalu jalankan finally
  try {
    const response = await fetch(API_URL + "?page=" + apiPage + "&limit=" + PAGE_SIZE);

    // response.ok bernilai false untuk kode error seperti 404 atau 500
    if (!response.ok) {
      throw new Error("Server menjawab dengan kode " + response.status);
    }

    const data = await response.json();             // ubah teks JSON menjadi array
    photos.push(...data.map(convertApiPhoto));      // tambahkan ke data foto kita
    apiPage++;                                      // lain kali ambil halaman berikutnya
    visibleCount += PAGE_SIZE;                      // tampilkan foto-foto baru
    showStatus("");                                 // sembunyikan pesan status
  } catch (error) {
    console.error(error);   // detail error bisa dilihat di Console (F12)
    showStatus("Gagal memuat foto. Periksa koneksi internet Anda, lalu klik tombol lagi.", true);
  } finally {
    isLoading = false;
    renderGallery();
  }
}

// Klik "Explore more photos":
// 1) kalau masih ada foto tersembunyi, tampilkan dulu
// 2) kalau sudah habis, ambil foto baru dari internet
loadMoreBtn.addEventListener("click", function () {
  const list = getVisiblePhotos();

  if (list.length > visibleCount) {
    visibleCount += PAGE_SIZE;
    renderGallery();
  } else if (isDefaultView()) {
    fetchMorePhotos();
  }
});


/* =====================================================
   11. FITUR 7A: TOMBOL SUKA
   Daftar foto yang disukai disimpan per pengguna di localStorage.
   ===================================================== */

// Kunci penyimpanan khusus untuk pengguna yang sedang login
function likesKey() {
  return "alpo_likes_" + currentUser.email;
}

// Mengubah tampilan satu tombol suka (♥ / ♡)
function setLikeButton(button, liked) {
  button.classList.toggle("is-liked", liked);
  button.textContent = liked ? "♥" : "♡";
  button.setAttribute("aria-pressed", liked);
}

// Menyukai / membatalkan suka
function toggleLike(id, button) {
  // Belum login? Ingat fotonya, minta login dulu
  if (!currentUser) {
    pendingLikeId = id;
    openAuth("login");
    return;
  }

  const index = likedIds.indexOf(id);   // -1 berarti belum ada di daftar
  if (index === -1) {
    likedIds.push(id);
  } else {
    likedIds.splice(index, 1);          // hapus 1 item di posisi index
  }

  saveJSON(likesKey(), likedIds);
  setLikeButton(button, likedIds.includes(id));   // ubah satu tombol saja, tidak perlu gambar ulang galeri
}

// EVENT DELEGATION lagi: satu listener di galeri untuk semua tombol suka
gallery.addEventListener("click", function (event) {
  const button = event.target.closest(".like");
  if (!button) return;

  toggleLike(Number(button.dataset.id), button);   // dataset.id berupa teks, ubah ke angka
});


/* =====================================================
   12. FITUR 7B: LOGIN / SIGN UP
   PERINGATAN: ini hanya untuk BELAJAR. Password disimpan apa adanya di browser
   sehingga TIDAK AMAN. Aplikasi sungguhan harus memakai backend
   (misalnya Firebase atau Supabase) yang menyimpan password secara terenkripsi.
   ===================================================== */

// Memperbarui navbar sesuai status login
function updateAuthUI() {
  const loggedIn = currentUser !== null;

  authTriggers.forEach(function (element) {
    element.hidden = loggedIn;            // sembunyikan Log in/Sign up saat sudah login
  });
  userArea.hidden = !loggedIn;            // tampilkan nama + Log out saat sudah login

  if (loggedIn) {
    userNameEl.textContent = "Hi, " + currentUser.name;
  }
}

// Membuka modal. mode = "login" atau "signup"
function openAuth(mode) {
  authMode = mode;
  const isLogin = mode === "login";

  // Sesuaikan teks modal dengan mode
  authTitle.textContent = isLogin ? "Log in" : "Sign up";
  authSubmit.textContent = isLogin ? "Log in" : "Create account";
  nameField.hidden = isLogin;                       // kolom nama hanya untuk sign up
  authSwitchText.textContent = isLogin ? "Belum punya akun?" : "Sudah punya akun?";
  authSwitchBtn.textContent = isLogin ? "Sign up" : "Log in";

  authForm.reset();            // kosongkan isian
  authError.hidden = true;     // sembunyikan pesan error lama
  authModal.hidden = false;    // tampilkan modal

  // Arahkan kursor ke kolom pertama
  const firstInput = authForm.querySelector(isLogin ? '[name="email"]' : '[name="name"]');
  firstInput.focus();
}

// Menutup modal
function closeAuth() {
  authModal.hidden = true;
}

// Menutup modal karena DIBATALkan pengguna (foto yang menunggu untuk disukai ikut dibatalkan)
function cancelAuth() {
  pendingLikeId = null;
  closeAuth();
}

function showAuthError(message) {
  authError.textContent = message;
  authError.hidden = false;
}

// Menandai pengguna sebagai sudah login
function loginAs(user) {
  currentUser = user;
  saveJSON(SESSION_KEY, user);              // simpan sesi agar tetap login saat halaman dimuat ulang
  likedIds = loadJSON(likesKey(), []);      // ambil daftar suka milik pengguna ini

  // Ada foto yang tadi mau disukai sebelum login? Sukai sekarang.
  if (pendingLikeId !== null) {
    if (!likedIds.includes(pendingLikeId)) {
      likedIds.push(pendingLikeId);
      saveJSON(likesKey(), likedIds);
    }
    pendingLikeId = null;
  }

  closeAuth();
  updateAuthUI();
  renderGallery();   // gambar ulang supaya ♥ tampil di foto yang disukai
}

// Saat formulir dikirim (klik tombol atau tekan Enter)
authForm.addEventListener("submit", function (event) {
  event.preventDefault();   // cegah halaman reload

  // FormData membaca semua isian formulir berdasarkan atribut name="..."
  const data = new FormData(authForm);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim().toLowerCase();
  const password = String(data.get("password") || "");

  // Validasi sederhana
  if (!email.includes("@")) {
    showAuthError("Masukkan email yang valid.");
    return;
  }
  if (password.length < 6) {
    showAuthError("Password minimal 6 karakter.");
    return;
  }

  const users = loadJSON(USERS_KEY, []);                          // daftar semua akun
  const existing = users.find(function (u) { return u.email === email; });   // cari akun dengan email ini

  if (authMode === "signup") {
    if (!name) {
      showAuthError("Nama wajib diisi.");
      return;
    }
    if (existing) {
      showAuthError("Email sudah terdaftar. Silakan log in.");
      return;
    }
    users.push({ name: name, email: email, password: password });
    saveJSON(USERS_KEY, users);
    loginAs({ name: name, email: email });
  } else {
    if (!existing || existing.password !== password) {
      showAuthError("Email atau password salah.");
      return;
    }
    loginAs({ name: existing.name, email: email });
  }
});

// Tombol Log in / Sign up di navbar: buka modal dengan mode sesuai atribut data-auth
authTriggers.forEach(function (element) {
  element.addEventListener("click", function (event) {
    event.preventDefault();
    openAuth(element.dataset.auth);
  });
});

// Tautan di bawah formulir: pindah antara mode login dan sign up
authSwitchBtn.addEventListener("click", function () {
  openAuth(authMode === "login" ? "signup" : "login");
});

// Klik latar gelap atau tombol × (elemen ber-atribut data-close): tutup modal
authModal.addEventListener("click", function (event) {
  if (event.target.closest("[data-close]")) {
    cancelAuth();
  }
});

// Tekan Escape: tutup modal
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !authModal.hidden) {
    cancelAuth();
  }
});

// Tombol Log out
logoutBtn.addEventListener("click", function () {
  currentUser = null;
  likedIds = [];
  removeJSON(SESSION_KEY);
  updateAuthUI();
  renderGallery();
});


/* =====================================================
   13. JALANKAN PERTAMA KALI
   ===================================================== */

// Pulihkan sesi login kalau pengguna sebelumnya belum log out
currentUser = loadJSON(SESSION_KEY, null);
if (currentUser) {
  likedIds = loadJSON(likesKey(), []);
}

updateAuthUI();
renderCollections();
renderGallery();