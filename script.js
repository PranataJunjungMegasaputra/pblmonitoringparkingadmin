// ============================================================================
// 1. DATA STATE TERPUSAT
// ============================================================================
const state = {
  isAuthenticated: sessionStorage.getItem("sp_auth") === "true",
  currentPage: "dashboard",
  adminUser: "admin",
  adminPass: "admin",
  systemOpen: true,
  gatewayOnline: true,
  updateInterval: "5",
  openHour: "06:00",
  tarifMobil: 5000,
  tarifMotor: 2000,
  gates: { in: false, out: false },
  slots: [
    { id: "A01", type: "Mobil", occupied: false, plate: "", vehicle: "", logId: null },
    { id: "A02", type: "Mobil", occupied: false, plate: "", vehicle: "", logId: null },
    { id: "A03", type: "Mobil", occupied: false, plate: "", vehicle: "", logId: null },
    { id: "A04", type: "Mobil", occupied: false, plate: "", vehicle: "", logId: null },
    { id: "A05", type: "Mobil", occupied: false, plate: "", vehicle: "", logId: null },
    { id: "A06", type: "Mobil", occupied: false, plate: "", vehicle: "", logId: null },
    { id: "B01", type: "Motor", occupied: true, plate: "L 5632 ZP", vehicle: "Motor (Beat)", logId: 3 },
    { id: "B02", type: "Motor", occupied: false, plate: "", vehicle: "", logId: null },
    { id: "B03", type: "Motor", occupied: true, plate: "W 6874 NS", vehicle: "Motor (Mio)", logId: 7 },
    { id: "B04", type: "Motor", occupied: false, plate: "", vehicle: "", logId: null },
    { id: "B05", type: "Motor", occupied: false, plate: "", vehicle: "", logId: null },
    { id: "B06", type: "Motor", occupied: false, plate: "", vehicle: "", logId: null },
  ],
  history: [
    { id: 1, plate: "L 1999 JMK", vehicle: "Mobil (Avanza)", slot: "Blok A01", entry: "19:02:02", exit: "19:25:04", fee: 5000, status: "Selesai" },
    { id: 2, plate: "B 2841 RFS", vehicle: "Mobil (Brio)", slot: "Blok A02", entry: "18:10:15", exit: "19:05:30", fee: 5000, status: "Selesai" },
    { id: 3, plate: "L 5632 ZP", vehicle: "Motor (Beat)", slot: "Blok B01", entry: "18:20:40", exit: "-", fee: 2000, status: "Parking" },
    { id: 4, plate: "W 1738 QN", vehicle: "Mobil (Ayla)", slot: "Blok A03", entry: "18:45:10", exit: "19:40:25", fee: 5000, status: "Selesai" },
    { id: 5, plate: "L 4927 TR", vehicle: "Motor (Vario)", slot: "Blok B02", entry: "19:00:05", exit: "19:55:10", fee: 2000, status: "Selesai" },
    { id: 6, plate: "B 3156 KTR", vehicle: "Mobil (Jazz)", slot: "Blok A04", entry: "19:10:20", exit: "20:00:45", fee: 5000, status: "Selesai" },
    { id: 7, plate: "W 6874 NS", vehicle: "Motor (Mio)", slot: "Blok B03", entry: "19:20:15", exit: "-", fee: 2000, status: "Parking" },
  ],
  users: [
    { id: 1, name: "Budi Santoso", username: "@budis77", phone: "0812-3456-7890", vehicleType: "Mobil", vehicleName: "Toyota Avanza", plate: "L 1234 CD", registered: "12 Okt 2026", status: "Aktif" },
    { id: 2, name: "Andi Wijaya", username: "@andiw", phone: "0813-9876-5432", vehicleType: "Mobil", vehicleName: "Honda Brio", plate: "L 4521 AB", registered: "14 Okt 2026", status: "Aktif" },
    { id: 3, name: "Siti Aminah", username: "@sitiam", phone: "0857-1122-3344", vehicleType: "Motor", vehicleName: "Honda Vario 160", plate: "W 3389 XY", registered: "18 Okt 2026", status: "Aktif" },
    { id: 4, name: "Rizky Pratama", username: "@rizkyp", phone: "0821-5566-7788", vehicleType: "Motor", vehicleName: "Yamaha NMAX", plate: "L 6712 GH", registered: "21 Okt 2026", status: "Tidak Aktif" },
  ],
};

// Instance Modal Bootstrap 5
const userModalInstance = new bootstrap.Modal(document.getElementById("userModal"));

// ============================================================================
// 2. FUNGSI PEMBANTU (HELPER)
// ============================================================================
function formatRupiah(amount) {
  return "Rp " + Number(amount).toLocaleString("id-ID");
}

function nowTime() {
  return new Date().toTimeString().split(" ")[0];
}

function getTotalRevenue() {
  return state.history
    .filter((item) => item.status === "Selesai")
    .reduce((sum, item) => sum + item.fee, 0);
}

function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  const bgMap = {
    success: "text-bg-success",
    warning: "text-bg-warning",
    error: "text-bg-danger",
  };

  const toastEl = document.createElement("div");
  toastEl.className = `toast align-items-center ${bgMap[type] || "text-bg-dark"} border-0 show mb-2`;
  toastEl.setAttribute("role", "alert");

  const wrapper = document.createElement("div");
  wrapper.className = "d-flex";

  const body = document.createElement("div");
  body.className = "toast-body small fw-semibold";
  body.textContent = message;

  wrapper.appendChild(body);
  toastEl.appendChild(wrapper);
  container.appendChild(toastEl);

  setTimeout(() => toastEl.remove(), 3000);
}

function generateRandomPlate(type) {
  const prefixes = ["L", "W", "B", "N", "S"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const num = Math.floor(1000 + Math.random() * 8999);
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const suffix =
    letters[Math.floor(Math.random() * letters.length)] +
    letters[Math.floor(Math.random() * letters.length)];
  const models =
    type === "Mobil"
      ? ["Avanza", "Brio", "Innova", "Xpander", "Civic", "Yaris"]
      : ["Beat", "Vario", "NMAX", "Scoopy", "PCX", "Aerox"];
  const model = models[Math.floor(Math.random() * models.length)];

  return {
    plate: `${prefix} ${num} ${suffix}`,
    vehicle: `${type} (${model})`,
  };
}

// ============================================================================
// 3. LOGIKA PARKIR & GERBANG
// ============================================================================
function pulseGate(gateKey) {
  state.gates[gateKey] = true;
  updateUI();
  setTimeout(() => {
    state.gates[gateKey] = false;
    updateUI();
  }, 1500);
}

function parkVehicle(slotId) {
  if (!state.systemOpen) {
    showToast("Sistem sedang dalam mode Tutup Utama.", "error");
    return;
  }

  const slot = state.slots.find((s) => s.id === slotId && !s.occupied);
  if (!slot) return;

  const { plate, vehicle } = generateRandomPlate(slot.type);
  const nextLogId = state.history.length ? Math.max(...state.history.map((h) => h.id)) + 1 : 1;
  const fee = slot.type === "Mobil" ? state.tarifMobil : state.tarifMotor;

  slot.occupied = true;
  slot.plate = plate;
  slot.vehicle = vehicle;
  slot.logId = nextLogId;

  state.history.unshift({
    id: nextLogId,
    plate,
    vehicle,
    slot: `Blok ${slot.id}`,
    entry: nowTime(),
    exit: "-",
    fee,
    status: "Parking",
  });

  pulseGate("in");
  showToast(`${plate} masuk ke Blok ${slot.id}`, "success");
}

function exitVehicle(slotId) {
  const slot = state.slots.find((s) => s.id === slotId && s.occupied);
  if (!slot) return;

  const exitingPlate = slot.plate;
  const fee = slot.type === "Mobil" ? state.tarifMobil : state.tarifMotor;

  const logEntry = state.history.find((h) => h.id === slot.logId);
  if (logEntry) {
    logEntry.exit = nowTime();
    logEntry.fee = fee;
    logEntry.status = "Selesai";
  }

  slot.occupied = false;
  slot.plate = "";
  slot.vehicle = "";
  slot.logId = null;

  pulseGate("out");
  showToast(`${exitingPlate} keluar dari ${slot.id} (+${formatRupiah(fee)})`, "success");
}

// ============================================================================
// 4. PEMBARUAN TAMPILAN DOM
// ============================================================================
function switchPage(page) {
  state.currentPage = page;
  const titles = {
    dashboard: ["Dashboard Admin", "Pemantauan Real Time - Sistem Parkir IoT"],
    history: ["Riwayat & Log Transaksi", "Catatan Waktu Masuk, Keluar, dan Pendapatan Parkir"],
    users: ["Data Pengguna", "Manajemen Data Pengendara dan Kendaraan Terdaftar"],
    settings: ["Pengaturan Sistem", "Konfigurasi Akun, Tarif Parkir, dan Perangkat Keras IoT"],
  };

  const [title, subtitle] = titles[page] || titles.dashboard;
  document.getElementById("pageTitle").textContent = title;
  document.getElementById("pageSubtitle").textContent = subtitle;

  document.querySelectorAll(".page-view").forEach((el) => {
    el.classList.toggle("d-none", el.id !== `page-${page}`);
  });

  document.querySelectorAll("[data-page]").forEach((btn) => {
    if (btn.classList.contains("nav-link-custom")) {
      btn.classList.toggle("active", btn.dataset.page === page);
    }
  });
}

function updateUI() {
  const loginSection = document.getElementById("loginSection");
  const appShell = document.getElementById("appShell");

  if (!state.isAuthenticated) {
    loginSection.classList.remove("d-none");
    appShell.classList.add("d-none");
    return;
  }

  loginSection.classList.add("d-none");
  appShell.classList.remove("d-none");

  // Topbar info
  document.getElementById("topbarAdminName").textContent = state.adminUser;
  document.getElementById("topbarAvatar").textContent = state.adminUser.slice(0, 2).toUpperCase();
  const connEl = document.getElementById("connectionStatus");
  connEl.textContent = state.gatewayOnline ? "Terkoneksi" : "Terputus";
  connEl.classList.toggle("offline", !state.gatewayOnline);

  // Statistik Dashboard
  const total = state.slots.length;
  const occupied = state.slots.filter((s) => s.occupied).length;
  const completedCount = state.history.filter((h) => h.status === "Selesai").length;

  document.getElementById("statTotal").textContent = total;
  document.getElementById("statAvailable").textContent = total - occupied;
  document.getElementById("statOccupied").textContent = occupied;
  document.getElementById("dashRevenue").textContent = formatRupiah(getTotalRevenue());
  document.getElementById("dashCompletedCount").textContent = `Dari ${completedCount} transaksi selesai`;

  // Status Gerbang Dashboard
  document.getElementById("gateInStatus").textContent = `Status: ${state.gates.in ? "Terbuka" : "Tertutup"}`;
  const btnGateIn = document.getElementById("btnGateIn");
  btnGateIn.textContent = state.gates.in ? "Tutup" : "Buka";
  btnGateIn.classList.toggle("btn-red", state.gates.in);
  btnGateIn.classList.toggle("btn-navy", !state.gates.in);

  document.getElementById("gateOutStatus").textContent = `Status: ${state.gates.out ? "Terbuka" : "Tertutup"}`;
  const btnGateOut = document.getElementById("btnGateOut");
  btnGateOut.textContent = state.gates.out ? "Tutup" : "Buka";
  btnGateOut.classList.toggle("btn-red", state.gates.out);
  btnGateOut.classList.toggle("btn-navy", !state.gates.out);

  // Update 12 Blok Slot Parkir
  state.slots.forEach((slot) => {
    const dashBlock = document.querySelector(`#dashboardSlotGrid [data-slot-id="${slot.id}"]`);
    if (dashBlock) {
      dashBlock.classList.toggle("occupied", slot.occupied);
      dashBlock.querySelector(".slot-status").textContent = slot.occupied ? "Terisi" : "Kosong";
      const plateEl = dashBlock.querySelector(".slot-plate");
      plateEl.textContent = slot.plate;
      plateEl.classList.toggle("d-none", !slot.occupied);
    }
  });

  renderHistoryTable();
  renderUsersTable();
}

function renderHistoryTable() {
  const tbody = document.getElementById("historyBody");
  const query = document.getElementById("historySearch").value.trim().toLowerCase();
  const blockFilter = document.getElementById("historyBlockFilter").value;
  const statusFilter = document.getElementById("historyStatusFilter").value;

  tbody.replaceChildren();
  let visibleCount = 0;

  state.history.forEach((row, index) => {
    const textMatch = `${row.plate} ${row.vehicle} ${row.slot}`.toLowerCase().includes(query);
    const blockMatch = !blockFilter || row.slot.includes(blockFilter);
    const statusMatch = !statusFilter || row.status === statusFilter;
    if (!textMatch || !blockMatch || !statusMatch) return;

    visibleCount++;
    const tr = document.createElement("tr");

    [index + 1, row.plate, row.vehicle, row.slot, row.entry, row.exit, formatRupiah(row.fee)].forEach(
      (val, idx) => {
        const td = document.createElement("td");
        if (idx === 1) {
          const strong = document.createElement("strong");
          strong.textContent = val;
          td.appendChild(strong);
        } else {
          td.textContent = val;
        }
        tr.appendChild(td);
      }
    );

    const statusTd = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `badge ${row.status === "Selesai" ? "bg-green" : "btn-navy"}`;
    badge.textContent = row.status;
    statusTd.appendChild(badge);
    tr.appendChild(statusTd);

    const actionTd = document.createElement("td");
    if (row.status === "Parking") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-red btn-sm py-0 px-2 fw-bold";
      btn.style.fontSize = "11px";
      btn.textContent = "Selesaikan";
      btn.addEventListener("click", () => exitVehicle(row.slot.replace("Blok ", "")));
      actionTd.appendChild(btn);
    } else {
      actionTd.textContent = "-";
    }
    tr.appendChild(actionTd);

    tbody.appendChild(tr);
  });

  document.getElementById("historyCount").textContent =
    `Menampilkan ${visibleCount} dari ${state.history.length} Data`;
}

function renderUsersTable() {
  const tbody = document.getElementById("usersBody");
  const query = document.getElementById("userSearch").value.trim().toLowerCase();
  const vehicleFilter = document.getElementById("userVehicleFilter").value;
  const statusFilter = document.getElementById("userStatusFilter").value;

  tbody.replaceChildren();
  let visibleCount = 0;

  state.users.forEach((u, index) => {
    const textMatch = `${u.name} ${u.username} ${u.phone} ${u.plate}`.toLowerCase().includes(query);
    const vehicleMatch = !vehicleFilter || u.vehicleType === vehicleFilter;
    const statusMatch = !statusFilter || u.status === statusFilter;
    if (!textMatch || !vehicleMatch || !statusMatch) return;

    visibleCount++;
    const tr = document.createElement("tr");

    const tdNo = document.createElement("td");
    tdNo.textContent = index + 1;
    tr.appendChild(tdNo);

    const tdName = document.createElement("td");
    const strongName = document.createElement("strong");
    strongName.className = "d-block";
    strongName.textContent = u.name;
    const smallUser = document.createElement("small");
    smallUser.className = "text-muted";
    smallUser.textContent = u.username;
    tdName.append(strongName, smallUser);
    tr.appendChild(tdName);

    const tdPhone = document.createElement("td");
    tdPhone.textContent = u.phone;
    tr.appendChild(tdPhone);

    const tdVeh = document.createElement("td");
    const divVeh = document.createElement("div");
    divVeh.textContent = `${u.vehicleType} (${u.vehicleName})`;
    const strongPlate = document.createElement("strong");
    strongPlate.textContent = u.plate;
    tdVeh.append(divVeh, strongPlate);
    tr.appendChild(tdVeh);

    const tdReg = document.createElement("td");
    tdReg.textContent = u.registered;
    tr.appendChild(tdReg);

    const tdStatus = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = `badge ${u.status === "Aktif" ? "bg-green" : "bg-danger"}`;
    badge.textContent = u.status;
    tdStatus.appendChild(badge);
    tr.appendChild(tdStatus);

    const tdAction = document.createElement("td");
    const btnGroup = document.createElement("div");
    btnGroup.className = "d-flex gap-1";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-navy btn-sm py-0 px-2 fw-bold";
    editBtn.style.fontSize = "11px";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => openEditUserModal(u));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-red btn-sm py-0 px-2 fw-bold";
    delBtn.style.fontSize = "11px";
    delBtn.textContent = "Hapus";
    delBtn.addEventListener("click", () => {
      state.users = state.users.filter((item) => item.id !== u.id);
      showToast("Pengguna dihapus", "warning");
      updateUI();
    });

    btnGroup.append(editBtn, delBtn);
    tdAction.appendChild(btnGroup);
    tr.appendChild(tdAction);

    tbody.appendChild(tr);
  });

  document.getElementById("usersCount").textContent =
    `Menampilkan ${visibleCount} dari ${state.users.length} data`;
}

function openEditUserModal(user) {
  document.getElementById("editUserId").value = user.id;
  document.getElementById("userModalTitle").textContent = "Edit Pengguna";
  document.getElementById("uName").value = user.name;
  document.getElementById("uUsername").value = user.username;
  document.getElementById("uPhone").value = user.phone;
  document.getElementById("uVehicleType").value = user.vehicleType;
  document.getElementById("uVehicleName").value = user.vehicleName;
  document.getElementById("uPlate").value = user.plate;
  document.getElementById("uStatus").value = user.status;
  userModalInstance.show();
}

// ============================================================================
// 5. EVENT LISTENERS
// ============================================================================
document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  if (username === state.adminUser && password === state.adminPass) {
    state.isAuthenticated = true;
    sessionStorage.setItem("sp_auth", "true");
    switchPage("dashboard");
    updateUI();
    showToast("Berhasil masuk sebagai Administrator", "success");
  } else {
    showToast(`Username atau password salah. Gunakan ${state.adminUser} / ${state.adminPass}`, "error");
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  state.isAuthenticated = false;
  sessionStorage.removeItem("sp_auth");
  updateUI();
});

// Navigasi Halaman
document.querySelectorAll("[data-page]").forEach((btn) => {
  btn.addEventListener("click", () => switchPage(btn.dataset.page));
});

// Klik langsung pada kotak slot parkir di Dashboard
document.querySelectorAll("[data-slot-id]").forEach((el) => {
  el.addEventListener("click", () => {
    const slotId = el.dataset.slotId;
    const slot = state.slots.find((s) => s.id === slotId);
    if (!slot) return;
    slot.occupied ? exitVehicle(slotId) : parkVehicle(slotId);
  });
});

// Kontrol Gerbang di Dashboard
document.querySelectorAll("[data-gate]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const gateKey = btn.dataset.gate;
    state.gates[gateKey] = !state.gates[gateKey];
    updateUI();
  });
});

// Filter Riwayat Log
["historySearch", "historyBlockFilter", "historyStatusFilter"].forEach((id) => {
  document.getElementById(id).addEventListener("input", renderHistoryTable);
});

// Filter, Modal Tambah/Edit, dan Ekspor CSV Pengguna
["userSearch", "userVehicleFilter", "userStatusFilter"].forEach((id) => {
  document.getElementById(id).addEventListener("input", renderUsersTable);
});

document.getElementById("addUserBtn").addEventListener("click", () => {
  document.getElementById("userForm").reset();
  document.getElementById("editUserId").value = "";
  document.getElementById("userModalTitle").textContent = "Tambah Pengguna";
  userModalInstance.show();
});

document.getElementById("userForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const editId = Number(document.getElementById("editUserId").value);
  const rawUsername = document.getElementById("uUsername").value.trim();

  const payload = {
    name: document.getElementById("uName").value.trim(),
    username: rawUsername.startsWith("@") ? rawUsername : `@${rawUsername}`,
    phone: document.getElementById("uPhone").value.trim(),
    vehicleType: document.getElementById("uVehicleType").value,
    vehicleName: document.getElementById("uVehicleName").value.trim(),
    plate: document.getElementById("uPlate").value.trim().toUpperCase(),
    status: document.getElementById("uStatus").value,
  };

  if (editId) {
    const existing = state.users.find((u) => u.id === editId);
    if (existing) Object.assign(existing, payload);
    showToast("Data pengguna diperbarui", "success");
  } else {
    const nextId = state.users.length ? Math.max(...state.users.map((u) => u.id)) + 1 : 1;
    state.users.unshift({
      id: nextId,
      ...payload,
      registered: new Date().toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    });
    showToast("Pengguna baru berhasil ditambahkan", "success");
  }

  userModalInstance.hide();
  updateUI();
});

document.getElementById("exportUsersBtn").addEventListener("click", () => {
  const headers = ["No,Nama,Username,Telepon,Kendaraan,Plat,Terdaftar,Status"];
  const csvRows = state.users.map(
    (u, idx) =>
      `${idx + 1},"${u.name}","${u.username}","${u.phone}","${u.vehicleType} (${u.vehicleName})","${u.plate}","${u.registered}","${u.status}"`
  );
  const blob = new Blob([headers.concat(csvRows).join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "data-pengguna-smart-parking.csv";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Data pengguna berhasil diekspor ke CSV", "success");
});

// Halaman Pengaturan
document.getElementById("adminProfileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const newUsername = document.getElementById("setAdminUser").value.trim();
  const oldPass = document.getElementById("setOldPass").value;
  const newPass = document.getElementById("setNewPass").value;

  if (newPass) {
    if (oldPass !== state.adminPass) {
      showToast("Kata sandi lama tidak sesuai!", "error");
      return;
    }
    state.adminPass = newPass;
  }
  if (newUsername) state.adminUser = newUsername;
  showToast("Profil administrator disimpan", "success");
  updateUI();
});

document.getElementById("opsSettingsForm").addEventListener("submit", (e) => {
  e.preventDefault();
  state.openHour = document.getElementById("setOpenHour").value;
  state.tarifMobil = Math.max(0, Number(document.getElementById("setTarifMobil").value) || 0);
  state.tarifMotor = Math.max(0, Number(document.getElementById("setTarifMotor").value) || 0);
  showToast("Pengaturan operasional & tarif disimpan", "success");
});

document.getElementById("setInterval").addEventListener("change", (e) => {
  state.updateInterval = e.target.value;
  showToast(`Interval pembaruan diubah ke ${state.updateInterval} detik`, "success");
});

document.getElementById("systemModeToggle").addEventListener("change", (e) => {
  state.systemOpen = e.target.checked;
  document.getElementById("systemModeLabel").textContent = state.systemOpen ? "Buka Utama" : "Tutup Utama";
  showToast(`Mode sistem: ${state.systemOpen ? "Buka Utama" : "Tutup Utama"}`, "warning");
  updateUI();
});

document.getElementById("btnCalibrate").addEventListener("click", () => {
  showToast("Kalibrasi seluruh sensor blok berhasil!", "success");
});

document.getElementById("btnRestart").addEventListener("click", () => {
  state.gatewayOnline = false;
  const gwText = document.getElementById("setGatewayText");
  gwText.textContent = "Reconnecting...";
  gwText.classList.replace("text-green", "text-red");
  showToast("Me-restart mikrokontroler IoT...", "warning");
  updateUI();

  setTimeout(() => {
    state.gatewayOnline = true;
    gwText.textContent = "Online (MQTT Connected)";
    gwText.classList.replace("text-red", "text-green");
    showToast("Mikrokontroler kembali Online!", "success");
    updateUI();
  }, 2000);
});

// ============================================================================
// 6. INISIALISASI AWAL
// ============================================================================
switchPage("dashboard");
updateUI();