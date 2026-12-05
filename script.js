document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const openingGate = document.getElementById("openingGate");
  const openGateBtn = document.getElementById("openGateBtn");
  const gununganPortal = document.getElementById("gununganPortal");
  const gateVideo = document.getElementById("gateVideo");
  const mainVideo = document.getElementById("mainVideo");
  const bgMusic = document.getElementById("bgAudio");
  const toast = document.getElementById("toast");

  // 1. Ambil Nama Tamu dari URL (?to=Nama+Tamu)
  const urlParams = new URLSearchParams(window.location.search);
  const guestParam = urlParams.get("to");
  if (guestParam) {
    document.getElementById("guestNameDisplay").textContent = guestParam;
    const rsvpInput = document.getElementById("rsvpName");
    const wishInput = document.getElementById("wishName");
    if (rsvpInput) rsvpInput.value = guestParam;
    if (wishInput) wishInput.value = guestParam;
  }

  // 2. Putar Video Gerbang Otomatis
  if (gateVideo) {
    gateVideo.play().catch(() => {});
  }

  // 3. Fungsi Utama Membuka Undangan & Menyalakan Backsound
  function openKelirGate() {
    openingGate.classList.add("opened");
    body.classList.remove("locked");

    // Paksa nyalakan backsound
    if (bgMusic) {
      bgMusic.volume = 0.7;
      bgMusic.play().then(() => {
        console.log("Backsound berhasil diputar!");
      }).catch((err) => {
        console.log("Gagal memutar backsound:", err);
      });
    }

    // Pastikan Video Background Utama Berputar
    if (mainVideo) {
      mainVideo.play().catch(() => {});
    }

    // Jeda video gerbang setelah terbuka agar hemat resource HP
    if (gateVideo) {
      setTimeout(() => {
        gateVideo.pause();
      }, 1300);
    }
  }

  // Event listener untuk membuka gerbang & menyalakan musik
  openGateBtn.addEventListener("click", openKelirGate);
  gununganPortal.addEventListener("click", openKelirGate);
  gununganPortal.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openKelirGate();
    }
  });

  // Back-up listener sentuhan pertama di layar jika tamu mengetuk area lain
  window.addEventListener("click", () => {
    if (bgMusic && bgMusic.paused && !openingGate.classList.contains("opened")) {
      bgMusic.play().catch(() => {});
    }
  }, { once: true });

  // 4. Sticky Hamburger Menu Drawer
  const menuToggle = document.getElementById("menuToggle");
  const navDrawer = document.getElementById("navDrawer");
  const drawerBackdrop = document.getElementById("drawerBackdrop");

  function toggleDrawer(forceClose = false) {
    const isOpen = forceClose ? false : !navDrawer.classList.contains("open");
    navDrawer.classList.toggle("open", isOpen);
    menuToggle.classList.toggle("active", isOpen);
    drawerBackdrop.classList.toggle("show", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    navDrawer.setAttribute("aria-hidden", String(!isOpen));
  }

  menuToggle.addEventListener("click", () => toggleDrawer());
  drawerBackdrop.addEventListener("click", () => toggleDrawer(true));
  navDrawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => toggleDrawer(true));
  });

  // 5. Kartu Mempelai 3D Flip Wayang
  document.querySelectorAll(".wayang-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.classList.toggle("flipped");
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.classList.toggle("flipped");
      }
    });
  });

  // 6. Countdown & Bilah Saron Gamelan (Web Audio API)
  const targetDate = new Date("2027-08-14T08:00:00+07:00").getTime();

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetDate - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    document.getElementById("cd-days").textContent = String(days).padStart(2, "0");
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("cd-seconds").textContent = String(seconds).padStart(2, "0");
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  let audioCtx = null;
  function playSaronTone(freq) {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const harmonic = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = "sine";
    harmonic.frequency.setValueAtTime(freq * 2.02, now);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    osc.connect(gain);
    harmonic.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 1.45);
    harmonic.stop(now + 1.45);
  }

  document.querySelectorAll(".saron-key").forEach((key) => {
    key.addEventListener("click", () => {
      const freq = parseFloat(key.dataset.freq || "261.63");
      playSaronTone(freq);
      key.classList.add("struck");
      setTimeout(() => key.classList.remove("struck"), 160);
    });
  });

  // 7. Lightbox Galeri Simpingan
  const lightbox = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const closeLightbox = document.getElementById("closeLightbox");

  document.querySelectorAll(".simpingan-item").forEach((item) => {
    item.addEventListener("click", () => {
      lightboxImg.src = item.dataset.full;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
    });
  });

  closeLightbox.addEventListener("click", () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
    }
  });

  // 8. RSVP ke WhatsApp
  const rsvpForm = document.getElementById("rsvpForm");
  rsvpForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nama = document.getElementById("rsvpName").value.trim();
    const status = document.getElementById("rsvpStatus").value;
    const jumlah = document.getElementById("rsvpGuests").value;
    const pageUrl = window.location.href;

    const waNumber = "6281234567890"; // Ganti dengan nomor WhatsApp tujuan Anda
    const text =
      `Halo Danang & Kinanthi,\n\n` +
      `Saya *${nama}* ingin mengonfirmasi kehadiran pada acara Pawiwahan:\n` +
      `• Status: *${status}*\n` +
      `• Jumlah Tamu: *${jumlah}*\n\n` +
      `Tautan Undangan: ${pageUrl}`;

    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  });

  // 9. Salin Rekening & Toast
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2600);
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const textToCopy = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(textToCopy);
        showToast(`Nomor rekening ${textToCopy} berhasil disalin.`);
      } catch {
        showToast(`Nomor rekening: ${textToCopy}`);
      }
    });
  });

  // 10. Buku Tamu Pangestu (LocalStorage)
  const wishForm = document.getElementById("wishForm");
  const wishList = document.getElementById("wishList");
  const STORAGE_KEY = "rxfatih_pakeliran_wishes";

  function renderStoredWishes() {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    saved.forEach((item) => appendWishCard(item.name, item.message, item.time, false));
  }

  function appendWishCard(name, message, time, prepend = true) {
    const card = document.createElement("div");
    card.className = "wish-item";
    card.innerHTML = `
      <div class="wish-header">
        <strong></strong>
        <span></span>
      </div>
      <p></p>
    `;
    card.querySelector("strong").textContent = name;
    card.querySelector("span").textContent = time;
    card.querySelector("p").textContent = message;
    if (prepend) {
      wishList.prepend(card);
    } else {
      wishList.appendChild(card);
    }
  }

  renderStoredWishes();

  wishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("wishName").value.trim();
    const message = document.getElementById("wishMessage").value.trim();
    if (!name || !message) return;

    const nowLabel = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

    appendWishCard(name, message, nowLabel, true);

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    saved.unshift({ name, message, time: nowLabel });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));

    wishForm.reset();
    showToast("Matur nuwun, doa pangestu Anda telah tertempel.");
  });

  // 11. Scroll Reveal Observer
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
});
