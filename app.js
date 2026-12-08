import { db } from "./firebase-config.js";
import {
  doc,
  setDoc,
  updateDoc,
  collection,
  onSnapshot,
  arrayUnion
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

let reports = [];
let students = [];
let currentReportCode = null;
let activeStudent = null;
let html5QrScanner = null;
let urlHandled = false;

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join("");
}

function getDueDateLabel() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

function getQrUrl(code) {
  const baseUrl = window.location.origin + window.location.pathname;
  return `${baseUrl}?kode=${encodeURIComponent(code)}`;
}

let toastTimer = null;
window.notifyIsland = (text, dotColor = "#34C759") => {
  const toast = document.getElementById("statusToast");
  document.getElementById("toastText").textContent = text;
  document.getElementById("toastDot").style.backgroundColor = dotColor;
  toast.classList.remove("opacity-0", "-translate-y-2");
  toast.classList.add("opacity-100", "translate-y-0");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("opacity-100", "translate-y-0");
    toast.classList.add("opacity-0", "-translate-y-2");
  }, 2600);
};

onSnapshot(collection(db, "laporan_pw"), (snapshot) => {
  reports = [];
  snapshot.forEach((docSnap) => {
    reports.push(docSnap.data());
  });
  reports.sort((a, b) => (a.no_berkas || 0) - (b.no_berkas || 0));

  const params = new URLSearchParams(window.location.search);
  const kodeDariUrl = params.get("kode");

  if (!urlHandled && kodeDariUrl && reports.some((r) => r.code === kodeDariUrl.toUpperCase())) {
    urlHandled = true;
    currentReportCode = kodeDariUrl.toUpperCase();
    window.switchTab("saya");
    window.history.replaceState({}, document.title, window.location.pathname);
    setTimeout(() => {
      document.getElementById("nisInput").focus();
      notifyIsland(`Laporan terdeteksi: ${currentReportCode}`, "#34C759");
    }, 300);
  } else if (reports.length > 0 && (!currentReportCode || !reports.some((r) => r.code === currentReportCode))) {
    currentReportCode = reports[0].code;
  }

  renderReport();
  renderMyLoans();
  renderPrintableQRs();
});

onSnapshot(collection(db, "siswa"), (snapshot) => {
  students = [];
  snapshot.forEach((docSnap) => {
    students.push(docSnap.data());
  });
  students.sort((a, b) => a.name.localeCompare(b.name));
  validateNisInput(document.getElementById("nisInput").value);
});

function getCurrentReport() {
  return reports.find((r) => r.code === currentReportCode) || null;
}

function renderReport() {
  const rep = getCurrentReport();
  if (!rep) {
    lucide.createIcons();
    return;
  }

  const isAvailable = rep.status === "Tersedia";

  document.getElementById("rakText").textContent = rep.rak || `Berkas #${rep.no_berkas}`;
  document.getElementById("headerReportCode").textContent = rep.code;
  document.getElementById("reportTitle").textContent = rep.title;
  document.getElementById("reportAuthor").textContent = rep.author;
  document.getElementById("reportAuthorNis").textContent = `NIS: ${rep.authorNis}`;
  document.getElementById("reportMentor").textContent = rep.pembimbing || "-";
  document.getElementById("reportMajor").textContent = rep.kelas || "XI RPL";
  document.getElementById("reportCopy").textContent = rep.year || "2025 / 2026";

  const statusBadge = document.getElementById("reportStatusBadge");
  const statusDot = document.getElementById("reportStatusDot");
  const statusText = document.getElementById("reportStatusText");

  if (isAvailable) {
    statusBadge.className = "inline-flex items-center gap-1.5 bg-[#34C759]/15 text-[#248A3D] px-2.5 py-1 rounded-full text-[12px] font-semibold";
    statusDot.className = "w-1.5 h-1.5 rounded-full bg-[#34C759]";
    statusText.textContent = "Tersedia";
  } else {
    statusBadge.className = "inline-flex items-center gap-1.5 bg-[#FF9500]/15 text-[#B25000] px-2.5 py-1 rounded-full text-[12px] font-semibold";
    statusDot.className = "w-1.5 h-1.5 rounded-full bg-[#FF9500]";
    statusText.textContent = `Dipinjam (${rep.borrowerName || rep.borrowerNis} • s/d ${rep.dueDate})`;
  }

  const ctaBtn = document.getElementById("borrowCtaBtn");
  const ctaLabel = document.getElementById("borrowCtaLabel");
  const ctaIcon = document.getElementById("borrowCtaIcon");

  if (isAvailable) {
    ctaBtn.disabled = false;
    ctaBtn.className = "ios-spring mt-4 w-full h-[50px] bg-[#007AFF] hover:bg-[#0062CC] text-white font-semibold text-[16px] tracking-[-0.01em] rounded-[15px] flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_14px_rgba(0,122,255,0.28)]";
    ctaLabel.textContent = "Pinjam Laporan Sekarang";
    ctaIcon.setAttribute("data-lucide", "arrow-right");
  } else {
    ctaBtn.disabled = false;
    ctaBtn.className = "ios-spring mt-4 w-full h-[50px] bg-[#34C759] hover:bg-[#28B14B] text-white font-semibold text-[16px] tracking-[-0.01em] rounded-[15px] flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_14px_rgba(52,199,89,0.28)]";
    ctaLabel.textContent = "Konfirmasi Pengembalian";
    ctaIcon.setAttribute("data-lucide", "rotate-ccw");
  }

  const activities = rep.activities || [];
  const activityList = document.getElementById("activityList");
  document.getElementById("activityCountBadge").textContent = `${activities.length} riwayat`;
  activityList.innerHTML = activities.length === 0
    ? `<div class="p-4 text-center text-[12.5px] text-ios-secondary">Belum ada riwayat peminjaman</div>`
    : activities.map((act) => `
      <div class="p-3.5 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-8 h-8 rounded-full ${act.type === "return" ? "bg-[#34C759]/15 text-[#248A3D]" : "bg-[#007AFF]/12 text-[#007AFF]"} flex items-center justify-center shrink-0">
            <i data-lucide="${act.type === "return" ? "check" : "book-open"}" class="w-4 h-4 stroke-[2.3]"></i>
          </div>
          <div class="min-w-0">
            <div class="text-[13.5px] font-semibold text-black truncate">
              ${act.user} <span class="text-[11px] font-medium text-ios-secondary">• ${act.kelas}</span>
            </div>
            <div class="text-[12px] text-ios-secondary truncate">${act.action}</div>
          </div>
        </div>
        <span class="text-[11px] font-medium text-ios-gray shrink-0">${act.time}</span>
      </div>
    `).join("");

  lucide.createIcons();
}

function validateNisInput(nisValue) {
  const cleaned = nisValue.trim();
  const found = students.find((s) => s.nis === cleaned);
  const validBadge = document.getElementById("nisValidBadge");
  const manualBox = document.getElementById("manualBorrowerBox");
  const previewCard = document.getElementById("studentPreviewCard");

  if (found) {
    activeStudent = found;
    validBadge.classList.remove("hidden");
    manualBox.classList.add("hidden");
    previewCard.classList.remove("hidden");

    document.getElementById("studentAvatar").textContent = getInitials(found.name);
    document.getElementById("studentName").textContent = found.name;
    document.getElementById("studentClass").textContent = found.kelas;
    document.getElementById("dueDateText").textContent = `(s/d ${getDueDateLabel()})`;
  } else if (cleaned.length >= 4) {
    activeStudent = null;
    validBadge.classList.add("hidden");
    previewCard.classList.add("hidden");
    manualBox.classList.remove("hidden");
  } else {
    activeStudent = null;
    validBadge.classList.add("hidden");
    previewCard.classList.add("hidden");
    manualBox.classList.add("hidden");
  }
}

document.getElementById("nisInput").addEventListener("input", (e) => {
  validateNisInput(e.target.value);
});

window.handleBorrowAction = async () => {
  const rep = getCurrentReport();
  if (!rep) {
    notifyIsland("Data laporan belum dimuat!", "#FF3B30");
    return;
  }

  const nowLabel = new Date().toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });

  if (rep.status === "Tersedia") {
    const nisVal = document.getElementById("nisInput").value.trim();
    let borrower = activeStudent;

    if (!borrower) {
      const manualName = document.getElementById("manualNameInput").value.trim();
      const manualClass = document.getElementById("manualClassInput").value.trim();
      if (!nisVal || !manualName || !manualClass) {
        notifyIsland("Lengkapi NIS, Nama, & Kelas!", "#FF3B30");
        document.getElementById("nisInput").focus();
        return;
      }
      borrower = { nis: nisVal, name: manualName, kelas: manualClass };
      await setDoc(doc(db, "siswa", nisVal), borrower);
    }

    const due = getDueDateLabel();
    const newAct = {
      user: borrower.name,
      kelas: borrower.kelas,
      action: `Meminjam laporan (s/d ${due})`,
      time: nowLabel,
      type: "borrow"
    };

    await updateDoc(doc(db, "laporan_pw", rep.code), {
      status: "Dipinjam",
      borrowerNis: borrower.nis,
      borrowerName: borrower.name,
      borrowerClass: borrower.kelas,
      dueDate: due,
      activities: arrayUnion(newAct)
    });

    notifyIsland(`Berhasil pinjam ${rep.code}`, "#34C759");
  } else {
    const returnAct = {
      user: rep.borrowerName || "Peminjam",
      kelas: rep.borrowerClass || "-",
      action: "Mengembalikan laporan",
      time: nowLabel,
      type: "return"
    };

    await updateDoc(doc(db, "laporan_pw", rep.code), {
      status: "Tersedia",
      borrowerNis: null,
      borrowerName: null,
      borrowerClass: null,
      dueDate: null,
      activities: arrayUnion(returnAct)
    });

    notifyIsland(`Dikembalikan: ${rep.code}`, "#007AFF");
  }
};

function renderMyLoans() {
  const container = document.getElementById("myLoansContainer");
  const countEl = document.getElementById("activeLoansCount");
  const navDot = document.getElementById("navLoanDot");

  const borrowedList = reports.filter((r) => r.status === "Dipinjam");
  countEl.textContent = borrowedList.length;

  if (borrowedList.length > 0) {
    navDot.textContent = borrowedList.length;
    navDot.classList.remove("hidden");
  } else {
    navDot.classList.add("hidden");
  }

  if (borrowedList.length === 0) {
    container.innerHTML = `
      <div class="ios-card p-7 text-center">
        <div class="w-12 h-12 rounded-full bg-[#F2F2F7] text-ios-gray flex items-center justify-center mx-auto mb-3">
          <i data-lucide="book-open" class="w-5 h-5"></i>
        </div>
        <div class="text-[15px] font-bold text-black">Semua Laporan Tersedia</div>
        <p class="text-[12.5px] text-ios-secondary mt-1">Tidak ada laporan yang sedang dipinjam saat ini.</p>
      </div>
    `;
  } else {
    container.innerHTML = borrowedList.map((loan) => `
      <div class="ios-card p-4 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="font-mono text-[11.5px] font-semibold bg-[#F2F2F7] text-black px-2.5 py-0.5 rounded-full">${loan.code}</span>
          <span class="text-[11.5px] font-semibold text-[#B25000] bg-[#FF9500]/15 px-2.5 py-0.5 rounded-full">Jatuh tempo ${loan.dueDate}</span>
        </div>
        <div class="text-[14.5px] font-bold text-black leading-snug">${loan.title}</div>
        <div class="text-[12px] text-ios-secondary">
          Peminjam: <strong class="text-black">${loan.borrowerName}</strong> (${loan.borrowerClass})
        </div>
        <div class="flex items-center justify-between pt-1">
          <span class="text-[11.5px] text-ios-gray">Penulis: ${loan.author}</span>
          <button
            type="button"
            onclick="returnLoanByCode('${loan.code}')"
            class="ios-spring bg-[#34C759]/15 text-[#248A3D] font-semibold text-[12.5px] px-3.5 py-1.5 rounded-full"
          >
            Kembalikan
          </button>
        </div>
      </div>
    `).join("");
  }

  lucide.createIcons();
}

window.returnLoanByCode = async (code) => {
  const rep = reports.find((r) => r.code === code);
  if (!rep) return;

  const nowLabel = new Date().toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });

  await updateDoc(doc(db, "laporan_pw", code), {
    status: "Tersedia",
    borrowerNis: null,
    borrowerName: null,
    borrowerClass: null,
    dueDate: null,
    activities: arrayUnion({
      user: rep.borrowerName || "Peminjam",
      kelas: rep.borrowerClass || "-",
      action: "Mengembalikan laporan",
      time: nowLabel,
      type: "return"
    })
  });

  notifyIsland(`Dikembalikan: ${code}`, "#34C759");
};

function renderPrintableQRs() {
  const area = document.getElementById("printableQrArea");
  document.getElementById("totalQrCount").textContent = reports.length;
  area.innerHTML = "";

  reports.forEach((rep) => {
    const card = document.createElement("div");
    card.className = "ios-card p-3 flex flex-col items-center text-center border border-black/10";
    card.innerHTML = `
      <div id="print-qr-${rep.code}" class="mb-2"></div>
      <span class="font-mono text-[12px] font-bold text-black">${rep.code}</span>
      <span class="text-[11px] font-semibold text-[#007AFF] line-clamp-1 mt-0.5">${rep.author}</span>
      <span class="text-[9.5px] text-ios-secondary line-clamp-2 mt-0.5">${rep.title}</span>
    `;
    area.appendChild(card);

    new QRCode(document.getElementById(`print-qr-${rep.code}`), {
      text: getQrUrl(rep.code),
      width: 96,
      height: 96
    });
  });
}

window.switchTab = (tab) => {
  const views = ["saya", "pinjaman", "bantuan"];
  const titles = {
    saya: "REPLIKAS",
    pinjaman: "Dipinjam",
    bantuan: "Admin QR"
  };

  views.forEach((v) => {
    const viewEl = document.getElementById(`view-${v}`);
    const navEl = document.getElementById(`nav-${v}`);
    if (v === tab) {
      viewEl.classList.remove("hidden");
      navEl.classList.remove("text-ios-gray");
      navEl.classList.add("text-[#007AFF]");
    } else {
      viewEl.classList.add("hidden");
      navEl.classList.remove("text-[#007AFF]");
      navEl.classList.add("text-ios-gray");
    }
  });

  document.getElementById("navLargeTitle").textContent = titles[tab];
};

function renderReportModalList(keyword = "") {
  const list = document.getElementById("sampleReportsList");
  const filtered = reports.filter(
    (r) =>
      r.code.toLowerCase().includes(keyword) ||
      r.title.toLowerCase().includes(keyword) ||
      r.author.toLowerCase().includes(keyword)
  );
  document.getElementById("reportListCount").textContent = filtered.length;

  list.innerHTML = filtered.map((r) => `
    <button
      type="button"
      onclick="selectSampleReport('${r.code}')"
      class="w-full p-3.5 text-left flex items-center justify-between gap-3 hover:bg-[#F2F2F7]/60 transition-colors ${r.code === currentReportCode ? "bg-[#007AFF]/6" : ""}"
    >
      <div class="min-w-0">
        <div class="flex items-center gap-2">
          <span class="font-mono text-[11.5px] font-bold text-[#007AFF]">${r.code}</span>
          <span class="text-[11px] font-semibold ${r.status === "Tersedia" ? "text-[#248A3D]" : "text-[#B25000]"}">• ${r.status}</span>
        </div>
        <div class="text-[13px] font-semibold text-black truncate mt-0.5">${r.title}</div>
        <div class="text-[11px] text-ios-secondary truncate">${r.author} (${r.kelas})</div>
      </div>
      ${r.code === currentReportCode
        ? '<i data-lucide="check" class="w-4 h-4 text-[#007AFF] stroke-[2.6] shrink-0"></i>'
        : '<i data-lucide="chevron-right" class="w-4 h-4 text-ios-gray2 shrink-0"></i>'}
    </button>
  `).join("");

  lucide.createIcons();
}

document.getElementById("searchReportInput").addEventListener("input", (e) => {
  renderReportModalList(e.target.value.toLowerCase());
});

window.openScannerModal = (mode) => {
  const modal = document.getElementById("scannerModal");
  const title = document.getElementById("scannerModalTitle");
  const subtitle = document.getElementById("scannerModalSubtitle");
  const cameraBox = document.getElementById("cameraBox");
  const singleQrBox = document.getElementById("singleQrBox");

  renderReportModalList();
  modal.classList.remove("hidden");

  if (mode === "view-qr") {
    const rep = getCurrentReport();
    title.textContent = "QR Code Laporan";
    subtitle.textContent = rep ? `Stiker untuk ${rep.code}` : "Belum ada data";
    cameraBox.classList.add("hidden");
    singleQrBox.classList.remove("hidden");

    const canvas = document.getElementById("singleQrCanvas");
    canvas.innerHTML = "";
    if (rep) {
      document.getElementById("singleQrLabel").textContent = `${rep.code} — ${rep.author}`;
      new QRCode(canvas, { text: getQrUrl(rep.code), width: 170, height: 170 });
    }
  } else {
    title.textContent = "Scanner QR Laporan";
    subtitle.textContent = "Arahkan kamera ke QR sampul laporan";
    singleQrBox.classList.add("hidden");
    cameraBox.classList.remove("hidden");

    if (!html5QrScanner) {
      html5QrScanner = new Html5Qrcode("qr-reader");
    }
    html5QrScanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          let kode = decodedText.trim();
          if (kode.includes("kode=")) {
            try {
              const urlObj = new URL(kode);
              kode = urlObj.searchParams.get("kode") || kode;
            } catch (_) {
              kode = kode.split("kode=")[1].split("&")[0];
            }
          }
          kode = kode.toUpperCase();

          const exists = reports.some((r) => r.code === kode);
          if (exists) {
            selectSampleReport(kode);
            document.getElementById("nisInput").focus();
          } else {
            notifyIsland(`QR ${kode} tidak dikenal`, "#FF3B30");
          }
        }
      )
      .catch(() => {});
  }
};

window.closeScannerModal = async () => {
  document.getElementById("scannerModal").classList.add("hidden");
  if (html5QrScanner && html5QrScanner.isScanning) {
    await html5QrScanner.stop().catch(() => {});
  }
};

window.selectSampleReport = (code) => {
  currentReportCode = code;
  renderReport();
  closeScannerModal();
  notifyIsland(`Dipilih: ${code}`, "#007AFF");
};

function renderStudentPickerList(keyword = "") {
  const list = document.getElementById("studentPickerList");
  const filtered = students.filter(
    (s) => s.name.toLowerCase().includes(keyword) || s.nis.includes(keyword)
  );

  list.innerHTML = filtered.map((s) => {
    const isSelected = activeStudent && activeStudent.nis === s.nis;
    return `
      <button
        type="button"
        onclick="selectStudent('${s.nis}')"
        class="w-full p-3.5 flex items-center justify-between gap-3 hover:bg-[#F2F2F7]/60 transition-colors text-left"
      >
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-gradient-to-b from-[#5AC8FA] to-[#007AFF] text-white font-bold text-[13.5px] flex items-center justify-center shrink-0">
            ${getInitials(s.name)}
          </div>
          <div>
            <div class="text-[14.5px] font-semibold text-black">${s.name}</div>
            <div class="font-mono text-[11.5px] text-ios-secondary">NIS: ${s.nis} • ${s.kelas}</div>
          </div>
        </div>
        ${isSelected ? '<i data-lucide="check" class="w-4 h-4 text-[#007AFF] stroke-[2.6]"></i>' : ""}
      </button>
    `;
  }).join("");

  lucide.createIcons();
}

document.getElementById("searchStudentInput").addEventListener("input", (e) => {
  renderStudentPickerList(e.target.value.toLowerCase());
});

window.openStudentPickerModal = () => {
  renderStudentPickerList();
  document.getElementById("studentPickerModal").classList.remove("hidden");
};

window.closeStudentPickerModal = () => {
  document.getElementById("studentPickerModal").classList.add("hidden");
};

window.selectStudent = (nis) => {
  const input = document.getElementById("nisInput");
  input.value = nis;
  validateNisInput(nis);
  closeStudentPickerModal();
  if (activeStudent) notifyIsland(`Peminjam: ${activeStudent.name}`, "#007AFF");
};

document.getElementById("inputExcel").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  notifyIsland("Mengimpor data Excel...", "#FF9500");

  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet);
  const validRows = rows.filter((row) => row["NIS"] && row["NAMA PESERTA"]);

  for (const row of validRows) {
    const noBerkas = String(row["NO BERKAS"] || row["NO"]).padStart(3, "0");
    const code = `PW-${noBerkas}`;
    const nisStr = String(row["NIS"]).trim();
    const namaStr = String(row["NAMA PESERTA"]).trim();
    const kelasStr = String(row["KELAS"] || "").trim();

    await setDoc(doc(db, "laporan_pw", code), {
      code,
      no_berkas: Number(row["NO BERKAS"] || 0),
      rak: `Berkas #${noBerkas}`,
      title: String(row["JUDUL TERBARU"] || "").trim(),
      author: namaStr,
      authorNis: nisStr,
      pembimbing: String(row["PEMBIMBING"] || "").trim(),
      kelas: kelasStr,
      year: "2025 / 2026",
      status: "Tersedia",
      borrowerNis: null,
      borrowerName: null,
      borrowerClass: null,
      dueDate: null,
      activities: []
    });

    await setDoc(doc(db, "siswa", nisStr), {
      nis: nisStr,
      name: namaStr,
      kelas: kelasStr
    });
  }

  notifyIsland(`${validRows.length} data berhasil masuk!`, "#34C759");
});

document.getElementById("scannerModal").addEventListener("click", (e) => {
  if (e.target.id === "scannerModal") closeScannerModal();
});
document.getElementById("studentPickerModal").addEventListener("click", (e) => {
  if (e.target.id === "studentPickerModal") closeStudentPickerModal();
});

lucide.createIcons();