// ===================== STATE =====================
let currentRole = "Student",
  currentUser = null,
  signupRole = "Student",
  signinRole = "Student";
let currentTicketId = null,
  _policyReturn = "signin";

let registeredUsers = [
  {
    name: "Sarah Omondi",
    email: "student@hostel.edu",
    password: "password",
    role: "Student",
    room: "102",
    phone: "",
  },
  {
    name: "Ali Hassan",
    email: "staff@hostel.edu",
    password: "password",
    role: "Staff",
    spec: "Plumbing",
    phone: "",
  },
  {
    name: "Dr. Wanjiku",
    email: "admin@hostel.edu",
    password: "password",
    role: "Admin",
    phone: "",
  },
  {
    name: "David Okonkwo",
    email: "david@hostel.edu",
    password: "password",
    role: "Staff",
    spec: "Electrical",
    phone: "",
  },
  {
    name: "Priya Rajan",
    email: "priya@hostel.edu",
    password: "password",
    role: "Staff",
    spec: "HVAC",
    phone: "",
  },
  {
    name: "John Mwenda",
    email: "john@hostel.edu",
    password: "password",
    role: "Staff",
    spec: "General",
    phone: "",
  },
];
let tickets = [
  {
    id: "TKT-001",
    student: "Sarah Omondi",
    room: "102",
    category: "Plumbing",
    urgency: "Urgent",
    status: "In Progress",
    date: "2024-07-10",
    desc: "Water leaking from pipe under sink.",
    assignedTo: "Ali Hassan",
  },
  {
    id: "TKT-002",
    student: "James Kamau",
    room: "205",
    category: "Electrical",
    urgency: "Medium",
    status: "Pending",
    date: "2024-07-11",
    desc: "Broken light switch in bathroom.",
    assignedTo: null,
  },
  {
    id: "TKT-003",
    student: "Sarah Omondi",
    room: "102",
    category: "Furniture",
    urgency: "Low",
    status: "Resolved",
    date: "2024-07-08",
    desc: "Bed frame is loose and wobbly.",
    assignedTo: "John Mwenda",
  },
  {
    id: "TKT-004",
    student: "Grace Achieng",
    room: "301",
    category: "HVAC",
    urgency: "Urgent",
    status: "Pending",
    date: "2024-07-12",
    desc: "Air conditioner not cooling.",
    assignedTo: null,
  },
  {
    id: "TKT-005",
    student: "Peter Njoroge",
    room: "203",
    category: "Internet/IT",
    urgency: "Medium",
    status: "In Progress",
    date: "2024-07-09",
    desc: "No WiFi access in room.",
    assignedTo: "David Okonkwo",
  },
  {
    id: "TKT-006",
    student: "Sarah Omondi",
    room: "Common Area",
    category: "Cleaning",
    urgency: "Low",
    status: "Resolved",
    date: "2024-07-07",
    desc: "Common area needs deep cleaning.",
    assignedTo: "John Mwenda",
  },
];
let inventory = [
  {
    id: "AST-001",
    name: "Water Heater",
    cat: "Plumbing",
    room: "101",
    lastMaint: "2024-06-01",
    status: "Good",
  },
  {
    id: "AST-002",
    name: "Ceiling Fan",
    cat: "Electrical",
    room: "102",
    lastMaint: "2024-05-15",
    status: "Good",
  },
  {
    id: "AST-003",
    name: "AC Unit",
    cat: "HVAC",
    room: "301",
    lastMaint: "2024-03-20",
    status: "Needs Service",
  },
  {
    id: "AST-004",
    name: "Generator",
    cat: "Electrical",
    room: "Common Area",
    lastMaint: "2024-07-01",
    status: "Good",
  },
  {
    id: "AST-005",
    name: "Water Purifier",
    cat: "Plumbing",
    room: "Common Area",
    lastMaint: "2024-04-10",
    status: "Needs Service",
  },
];
const rooms = [
  { no: "101", wing: "A", cap: 2, occ: 2, status: "Active" },
  { no: "102", wing: "A", cap: 2, occ: 2, status: "Active" },
  { no: "103", wing: "A", cap: 2, occ: 1, status: "Active" },
  { no: "201", wing: "B", cap: 3, occ: 3, status: "Active" },
  { no: "202", wing: "B", cap: 3, occ: 2, status: "Active" },
  { no: "203", wing: "B", cap: 3, occ: 3, status: "Active" },
  { no: "301", wing: "C", cap: 2, occ: 2, status: "Maintenance" },
  { no: "302", wing: "C", cap: 2, occ: 0, status: "Active" },
];
let roomChecklist = [
  { label: "Sweep and mop floor", done: false },
  { label: "Wipe down surfaces and furniture", done: false },
  { label: "Change bed linen", done: false },
  { label: "Empty dustbin", done: true },
  { label: "Check for maintenance issues", done: false },
];
let bathChecklist = [
  { label: "Scrub toilet bowl and seat", done: false },
  { label: "Clean sink and mirror", done: false },
  { label: "Mop floor with disinfectant", done: false },
  { label: "Refill soap dispensers", done: true },
  { label: "Remove hair from drain", done: false },
];

// ===================== THEME =====================
function toggleTheme() {
  const l = document.documentElement.classList.toggle("light");
  document.getElementById("theme-btn").textContent = l ? "🌑" : "🌙";
  localStorage.setItem("hf-theme", l ? "light" : "dark");
}
(() => {
  if (localStorage.getItem("hf-theme") === "light") {
    document.documentElement.classList.add("light");
    document.getElementById("theme-btn").textContent = "🌑";
  }
})();

// ===================== SCREEN ROUTING =====================
function showScreen(name) {
  document
    .querySelectorAll(".auth-screen")
    .forEach((s) => s.classList.add("hidden"));
  document.getElementById("screen-policy").classList.add("hidden");
  document.getElementById("screen-" + name).classList.remove("hidden");
}

// ===================== SIGN IN =====================
function selectSigninRole(role, btn) {
  signinRole = role;
  document
    .querySelectorAll("#signin-role-tabs .role-tab")
    .forEach((t) => t.classList.remove("active"));
  btn.classList.add("active");
  const m = {
    Student: "student@hostel.edu",
    Staff: "staff@hostel.edu",
    Admin: "admin@hostel.edu",
  };
  document.getElementById("signin-email").value = m[role] || "";
  document.getElementById("signin-pass").value = "password";
}
function doSignIn() {
  const email = document
    .getElementById("signin-email")
    .value.trim()
    .toLowerCase();
  const pass = document.getElementById("signin-pass").value;
  if (!email || !pass) {
    showToast("Please enter email and password.", "error");
    return;
  }
  const u = registeredUsers.find((u) => u.email.toLowerCase() === email);
  if (!u) {
    showToast("No account found with that email.", "error");
    return;
  }
  if (u.password !== pass) {
    showToast("Incorrect password. Try again.", "error");
    return;
  }
  currentUser = u;
  currentRole = u.role;
  launchApp();
}

// ===================== SIGN UP =====================
function selectSignupRole(role, btn) {
  signupRole = role;
  document
    .querySelectorAll("#signup-role-tabs .role-tab")
    .forEach((t) => t.classList.remove("active"));
  btn.classList.add("active");
  document
    .getElementById("signup-room-group")
    .classList.toggle("hidden", role !== "Student");
  document
    .getElementById("signup-spec-group")
    .classList.toggle("hidden", role !== "Staff");
}
function doSignUp() {
  const fname = document.getElementById("signup-fname").value.trim();
  const lname = document.getElementById("signup-lname").value.trim();
  const email = document
    .getElementById("signup-email")
    .value.trim()
    .toLowerCase();
  const phone = document.getElementById("signup-phone").value.trim();
  const pass = document.getElementById("signup-pass").value;
  const pass2 = document.getElementById("signup-pass2").value;
  const terms = document.getElementById("signup-terms").checked;
  const room = document.getElementById("signup-room").value;
  const spec = document.getElementById("signup-spec").value;

  if (!fname || !lname) {
    showToast("Please enter your full name.", "error");
    return;
  }
  if (!email) {
    showToast("Please enter a valid email.", "error");
    return;
  }
  if (pass.length < 8) {
    showToast("Password must be at least 8 characters.", "error");
    return;
  }
  if (pass !== pass2) {
    showToast("Passwords do not match.", "error");
    return;
  }
  if (signupRole === "Student" && !room) {
    showToast("Please select your room number.", "error");
    return;
  }
  if (signupRole === "Staff" && !spec) {
    showToast("Please select your specialization.", "error");
    return;
  }
  if (!terms) {
    showToast("You must agree to the Terms & Privacy Policy.", "error");
    return;
  }
  if (registeredUsers.find((u) => u.email.toLowerCase() === email)) {
    showToast("An account with this email already exists.", "error");
    return;
  }

  registeredUsers.push({
    name: fname + " " + lname,
    email,
    password: pass,
    role: signupRole,
    phone,
    room: signupRole === "Student" ? room : null,
    spec: signupRole === "Staff" ? spec : null,
  });
  showToast("🎉 Account created! Please sign in.", "success");
  document.getElementById("signin-email").value = email;
  document.getElementById("signin-pass").value = pass;
  showScreen("signin");
}

// ===================== LAUNCH APP =====================
function launchApp() {
  document
    .querySelectorAll(".auth-screen")
    .forEach((s) => s.classList.add("hidden"));
  document.getElementById("screen-policy").classList.add("hidden");
  document.getElementById("app").classList.add("visible");
  const h = new Date().getHours();
  const g =
    h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  document.getElementById("dash-greeting").textContent =
    g + ", " + currentUser.name.split(" ")[0] + " 👋";
  document.getElementById("dash-sub").textContent =
    currentRole === "Admin"
      ? "Full system overview and management."
      : currentRole === "Staff"
        ? "Your task assignments and housekeeping duties."
        : "Track your maintenance requests and hostel updates.";
  document.getElementById("sidebar-name").textContent = currentUser.name;
  document.getElementById("sidebar-email").textContent = currentUser.email;
  document.getElementById("sidebar-avatar").textContent =
    currentUser.name[0].toUpperCase();
  document.getElementById("sidebar-role-label").textContent =
    currentRole + " Portal";
  document.getElementById("student-nav").style.display =
    currentRole === "Student" ? "block" : "none";
  document.getElementById("staff-nav").style.display =
    currentRole === "Staff" ? "block" : "none";
  document.getElementById("admin-nav").style.display =
    currentRole === "Admin" ? "block" : "none";
  renderDashboard();
  showPage("dashboard");
}
function doLogout() {
  currentUser = null;
  document.getElementById("app").classList.remove("visible");
  document.getElementById("signin-pass").value = "";
  showScreen("signin");
  showToast("Signed out successfully.", "success");
}

// ===================== POLICY =====================
function showPolicy(tab) {
  _policyReturn = document
    .getElementById("screen-signup")
    .classList.contains("hidden")
    ? "signin"
    : "signup";
  document
    .querySelectorAll(".auth-screen")
    .forEach((s) => s.classList.add("hidden"));
  document.getElementById("screen-policy").classList.remove("hidden");
  switchPolicy(tab, null);
}
function closePolicyScreen() {
  document.getElementById("screen-policy").classList.add("hidden");
  showScreen(_policyReturn);
}
function switchPolicy(tab, btn) {
  document
    .querySelectorAll(".policy-content")
    .forEach((c) => c.classList.remove("active"));
  document
    .querySelectorAll(".policy-tab")
    .forEach((t) => t.classList.remove("active"));
  document.getElementById("policy-" + tab).classList.add("active");
  if (btn) btn.classList.add("active");
  else
    document.querySelectorAll(".policy-tab").forEach((t) => {
      if (t.textContent.toLowerCase().includes(tab)) t.classList.add("active");
    });
}

// ===================== FORGOT PASSWORD =====================
function showForgotModal() {
  document.getElementById("forgot-modal").classList.add("open");
}
function closeForgotModal() {
  document.getElementById("forgot-modal").classList.remove("open");
}
function confirmForgot() {
  const e = document.getElementById("forgot-email").value.trim();
  if (!e) {
    showToast("Please enter your email.", "error");
    return;
  }
  closeForgotModal();
  showToast("📧 Reset link sent to " + e, "success");
}

// ===================== PAGE NAV =====================
function showPage(id) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  document
    .querySelectorAll(".nav-item")
    .forEach((n) => n.classList.remove("active"));
  document.getElementById("page-" + id).classList.add("active");
  const map = {
    dashboard: 0,
    submit: 1,
    "my-tickets": 2,
    "my-tasks": 1,
    checklist: 2,
    "all-tickets": 1,
    inventory: 2,
    rooms: 3,
    "staff-mgmt": 4,
  };
  const nav = document.getElementById(
    currentRole === "Student"
      ? "student-nav"
      : currentRole === "Staff"
        ? "staff-nav"
        : "admin-nav",
  );
  const items = nav.querySelectorAll(".nav-item");
  if (items[map[id]]) items[map[id]].classList.add("active");
  const r = {
    "my-tickets": renderMyTickets,
    "my-tasks": renderStaffTasks,
    checklist: renderChecklist,
    "all-tickets": renderAllTickets,
    inventory: renderInventory,
    rooms: renderRooms,
    "staff-mgmt": renderStaff,
  };
  if (r[id]) r[id]();
}

// ===================== DASHBOARD =====================
function renderDashboard() {
  const total = tickets.length,
    pending = tickets.filter((t) => t.status === "Pending").length,
    inprog = tickets.filter((t) => t.status === "In Progress").length,
    resolved = tickets.filter((t) => t.status === "Resolved").length,
    urgent = tickets.filter((t) => t.urgency === "Urgent").length;
  const sg = document.getElementById("stats-grid");
  if (currentRole === "Student") {
    const m = tickets.filter((t) => t.student === currentUser.name);
    sg.innerHTML = `
      <div class="stat-card"><div class="stat-label">My Tickets</div><div class="stat-value yellow">${m.length}</div><div class="stat-change">Total raised</div></div>
      <div class="stat-card"><div class="stat-label">Pending</div><div class="stat-value red">${m.filter((t) => t.status === "Pending").length}</div><div class="stat-change">Awaiting assignment</div></div>
      <div class="stat-card"><div class="stat-label">In Progress</div><div class="stat-value blue">${m.filter((t) => t.status === "In Progress").length}</div><div class="stat-change">Being worked on</div></div>
      <div class="stat-card"><div class="stat-label">Resolved</div><div class="stat-value green">${m.filter((t) => t.status === "Resolved").length}</div><div class="stat-change">Fixed</div></div>`;
    renderDashRecent(m.slice(0, 4));
  } else if (currentRole === "Staff") {
    const m = tickets.filter((t) => t.assignedTo === currentUser.name);
    sg.innerHTML = `
      <div class="stat-card"><div class="stat-label">Assigned Tasks</div><div class="stat-value yellow">${m.length}</div></div>
      <div class="stat-card"><div class="stat-label">In Progress</div><div class="stat-value blue">${m.filter((t) => t.status === "In Progress").length}</div></div>
      <div class="stat-card"><div class="stat-label">Completed</div><div class="stat-value green">${m.filter((t) => t.status === "Resolved").length}</div></div>`;
    renderDashRecent(m.slice(0, 4));
  } else {
    sg.innerHTML = `
      <div class="stat-card"><div class="stat-label">Total Tickets</div><div class="stat-value yellow">${total}</div></div>
      <div class="stat-card"><div class="stat-label">Pending</div><div class="stat-value red">${pending}</div><div class="stat-change">Need assignment</div></div>
      <div class="stat-card"><div class="stat-label">In Progress</div><div class="stat-value blue">${inprog}</div></div>
      <div class="stat-card"><div class="stat-label">Resolved</div><div class="stat-value green">${resolved}</div></div>
      <div class="stat-card"><div class="stat-label">Urgent</div><div class="stat-value red">${urgent}</div></div>`;
    renderDashRecent(tickets.slice(-4).reverse());
  }
  const cats = {};
  tickets.forEach((t) => {
    cats[t.category] = (cats[t.category] || 0) + 1;
  });
  const colors = [
    "var(--accent)",
    "var(--accent2)",
    "var(--success)",
    "var(--warning)",
    "var(--danger)",
    "var(--muted)",
  ];
  document.getElementById("dash-categories").innerHTML = Object.entries(cats)
    .map(
      ([c, n], i) => `
    <div style="margin-bottom:12px;"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;"><span>${c}</span><span style="color:var(--muted)">${n}</span></div>
    <div class="progress-bar"><div class="progress-fill" style="width:${((n / total) * 100).toFixed(0)}%;background:${colors[i % colors.length]};"></div></div></div>
  `,
    )
    .join("");
}
function renderDashRecent(tks) {
  document.getElementById("dash-recent-tickets").innerHTML =
    tks
      .map(
        (t) => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);">
      <div><div style="font-size:13px;font-weight:500;">${t.category} — Room ${t.room}</div><div style="font-size:11px;color:var(--muted);">${t.id} · ${t.date}</div></div>
      ${statusBadge(t.status)}
    </div>
  `,
      )
      .join("") ||
    '<p style="color:var(--muted);font-size:13px;">No tickets yet.</p>';
}

// ===================== SUBMIT =====================
function submitRequest() {
  const cat = document.getElementById("req-category").value,
    room = document.getElementById("req-room").value,
    urgency = document.getElementById("req-urgency").value,
    desc = document.getElementById("req-desc").value.trim();
  if (!cat || !room || !desc) {
    showToast("Please fill all fields.", "error");
    return;
  }
  const id = "TKT-" + String(tickets.length + 1).padStart(3, "0");
  tickets.push({
    id,
    student: currentUser.name,
    room,
    category: cat,
    urgency,
    status: "Pending",
    date: new Date().toISOString().split("T")[0],
    desc,
    assignedTo: null,
  });
  document.getElementById("req-category").value = "";
  document.getElementById("req-room").value = "";
  document.getElementById("req-desc").value = "";
  showToast("✅ Request submitted! " + id, "success");
  renderDashboard();
  showPage("my-tickets");
}

// ===================== MY TICKETS =====================
function renderMyTickets() {
  const m =
    currentRole === "Student"
      ? tickets.filter((t) => t.student === currentUser.name)
      : tickets;
  document.getElementById("my-tickets-body").innerHTML = m
    .map(
      (t) => `
    <tr><td><span style="font-family:'Syne',sans-serif;font-weight:700;font-size:12px;color:var(--accent)">${t.id}</span></td>
    <td>${t.category}</td><td>${t.room}</td><td>${urgencyBadge(t.urgency)}</td><td>${statusBadge(t.status)}</td>
    <td style="color:var(--muted)">${t.date}</td></tr>
  `,
    )
    .join("");
}

// ===================== STAFF TASKS =====================
function renderStaffTasks() {
  const m = tickets.filter((t) => t.assignedTo === currentUser.name);
  document.getElementById("staff-tasks-list").innerHTML =
    m
      .map(
        (t) => `
    <div class="card" style="margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
        <div>
          <div style="font-family:'Syne',sans-serif;font-size:15px;font-weight:800;color:var(--accent);margin-bottom:4px;">${t.id}</div>
          <div style="font-size:14px;font-weight:500;">${t.category} — Room ${t.room}</div>
          <div style="font-size:13px;color:var(--muted);margin-top:4px;">${t.desc}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-shrink:0;">${urgencyBadge(t.urgency)} ${statusBadge(t.status)}</div>
      </div>
      ${
        t.status !== "Resolved"
          ? `<div style="display:flex;gap:8px;">
        ${t.status === "Pending" ? `<button class="btn-secondary" onclick="updateTicketStatus('${t.id}','In Progress')">Start Task</button>` : ""}
        ${t.status === "In Progress" ? `<button class="btn-success" onclick="updateTicketStatus('${t.id}','Resolved')">Mark Resolved ✓</button>` : ""}
      </div>`
          : '<span style="color:var(--success);font-size:13px;">✓ Completed</span>'
      }
    </div>
  `,
      )
      .join("") ||
    '<div class="card"><p style="color:var(--muted)">No tasks assigned to you yet.</p></div>';
}
function updateTicketStatus(id, status) {
  const t = tickets.find((t) => t.id === id);
  if (t) {
    t.status = status;
    showToast("Status updated to " + status, "success");
    renderStaffTasks();
    renderDashboard();
  }
}

// ===================== CHECKLIST =====================
function renderChecklist() {
  document.getElementById("room-checklist").innerHTML = renderChecklistItems(
    roomChecklist,
    "room",
  );
  document.getElementById("bath-checklist").innerHTML = renderChecklistItems(
    bathChecklist,
    "bath",
  );
  updateChecklistPcts();
}
function renderChecklistItems(list, prefix) {
  return list
    .map(
      (item, i) => `
    <div class="checklist-item ${item.done ? "done" : ""}" onclick="toggleCheck('${prefix}',${i})">
      <div class="check-box">${item.done ? "✓" : ""}</div><span>${item.label}</span>
    </div>`,
    )
    .join("");
}
function toggleCheck(prefix, i) {
  const l = prefix === "room" ? roomChecklist : bathChecklist;
  l[i].done = !l[i].done;
  renderChecklist();
  showToast(
    l[i].done ? "✅ Marked complete" : "Marked incomplete",
    l[i].done ? "success" : "",
  );
}
function updateChecklistPcts() {
  document.getElementById("room-check-pct").textContent =
    Math.round(
      (roomChecklist.filter((i) => i.done).length / roomChecklist.length) * 100,
    ) + "%";
  document.getElementById("bath-check-pct").textContent =
    Math.round(
      (bathChecklist.filter((i) => i.done).length / bathChecklist.length) * 100,
    ) + "%";
}

// ===================== ALL TICKETS =====================
let filteredTickets = [...tickets];
function renderAllTickets() {
  filteredTickets = [...tickets];
  renderTicketsTable(filteredTickets);
}
function renderTicketsTable(tks) {
  document.getElementById("all-tickets-body").innerHTML = tks
    .map(
      (t) => `
    <tr><td><span style="font-family:'Syne',sans-serif;font-weight:700;font-size:12px;color:var(--accent)">${t.id}</span></td>
    <td>${t.student}</td><td>${t.category}</td><td>${t.room}</td>
    <td>${urgencyBadge(t.urgency)}</td><td>${statusBadge(t.status)}</td>
    <td style="color:var(--muted)">${t.date}</td>
    <td>${t.status !== "Resolved" ? `<button class="btn-secondary" style="font-size:12px;padding:6px 12px;" onclick="openAssign('${t.id}')">Assign</button>` : '<span style="color:var(--success);font-size:12px;">✓ Done</span>'}</td></tr>
  `,
    )
    .join("");
}
function filterTickets(query) {
  const q = (typeof query === "string" ? query : "").toLowerCase();
  const s = document.getElementById("filter-status").value;
  filteredTickets = tickets.filter((t) => {
    const mQ =
      !q ||
      t.id.toLowerCase().includes(q) ||
      t.student.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q) ||
      t.room.toLowerCase().includes(q);
    return mQ && (!s || t.status === s);
  });
  renderTicketsTable(filteredTickets);
}

// ===================== ASSIGN =====================
function openAssign(id) {
  currentTicketId = id;
  const t = tickets.find((t) => t.id === id);
  document.getElementById("assign-ticket-info").textContent =
    `${t.id} — ${t.category} in Room ${t.room}`;
  document.getElementById("assign-date").value = new Date()
    .toISOString()
    .split("T")[0];
  document.getElementById("assign-modal").classList.add("open");
}
function closeModal() {
  document.getElementById("assign-modal").classList.remove("open");
}
function confirmAssign() {
  const t = tickets.find((t) => t.id === currentTicketId);
  if (t) {
    t.assignedTo = document.getElementById("assign-staff-select").value;
    t.status = "In Progress";
    showToast("✅ Assigned to " + t.assignedTo, "success");
    closeModal();
    renderAllTickets();
    renderDashboard();
  }
}

// ===================== INVENTORY =====================
function renderInventory() {
  document.getElementById("inventory-body").innerHTML = inventory
    .map(
      (a) => `
    <tr><td><span style="font-family:'Syne',sans-serif;font-size:12px;color:var(--accent)">${a.id}</span></td>
    <td>${a.name}</td><td>${a.cat}</td><td>${a.room}</td><td style="color:var(--muted)">${a.lastMaint}</td>
    <td><span class="badge ${a.status === "Good" ? "badge-resolved" : "badge-urgent"}">${a.status}</span></td></tr>
  `,
    )
    .join("");
}
function openAddAsset() {
  document.getElementById("asset-modal").classList.add("open");
}
function closeAssetModal() {
  document.getElementById("asset-modal").classList.remove("open");
}
function confirmAddAsset() {
  const name = document.getElementById("new-asset-name").value.trim();
  if (!name) {
    showToast("Enter asset name", "error");
    return;
  }
  const id = "AST-" + String(inventory.length + 1).padStart(3, "0");
  inventory.push({
    id,
    name,
    cat: document.getElementById("new-asset-cat").value,
    room: document.getElementById("new-asset-room").value,
    lastMaint: new Date().toISOString().split("T")[0],
    status: "Good",
  });
  document.getElementById("new-asset-name").value = "";
  showToast("✅ Asset added", "success");
  closeAssetModal();
  renderInventory();
}

// ===================== ROOMS =====================
function renderRooms() {
  const a = rooms.filter((r) => r.status === "Active").length,
    m = rooms.filter((r) => r.status === "Maintenance").length;
  document.getElementById("room-stats").innerHTML = `
    <div class="stat-card"><div class="stat-label">Total Rooms</div><div class="stat-value yellow">${rooms.length}</div></div>
    <div class="stat-card"><div class="stat-label">Active</div><div class="stat-value green">${a}</div></div>
    <div class="stat-card"><div class="stat-label">Under Maintenance</div><div class="stat-value red">${m}</div></div>
    <div class="stat-card"><div class="stat-label">Total Occupancy</div><div class="stat-value blue">${rooms.reduce((s, r) => s + r.occ, 0)}/${rooms.reduce((s, r) => s + r.cap, 0)}</div></div>`;
  document.getElementById("rooms-body").innerHTML = rooms
    .map((r) => {
      const open = tickets.filter(
        (t) => t.room === r.no && t.status !== "Resolved",
      ).length;
      return `<tr><td><span style="font-family:'Syne',sans-serif;font-weight:700;">${r.no}</span></td>
    <td>Wing ${r.wing}</td><td>${r.cap}</td><td>${r.occ}/${r.cap}</td>
    <td><span class="badge ${r.status === "Active" ? "badge-resolved" : "badge-urgent"}">${r.status}</span></td>
    <td>${open > 0 ? `<span style="color:var(--warning)">${open} open</span>` : '<span style="color:var(--muted)">—</span>'}</td></tr>`;
    })
    .join("");
}

// ===================== STAFF =====================
function renderStaff() {
  const s = registeredUsers.filter((u) => u.role === "Staff");
  document.getElementById("staff-body").innerHTML = s
    .map((s) => {
      const a = tickets.filter(
        (t) => t.assignedTo === s.name && t.status !== "Resolved",
      ).length;
      const d = tickets.filter(
        (t) => t.assignedTo === s.name && t.status === "Resolved",
      ).length;
      return `<tr><td style="font-weight:500;">${s.name}</td><td style="color:var(--muted)">Maintenance Staff</td>
    <td>${s.spec || "General"}</td><td style="color:var(--warning)">${a}</td>
    <td style="color:var(--success)">${d}</td><td><span class="badge badge-resolved">Active</span></td></tr>`;
    })
    .join("");
}

// ===================== HELPERS =====================
function statusBadge(s) {
  const m = {
    Pending: "badge-pending",
    "In Progress": "badge-progress",
    Resolved: "badge-resolved",
  };
  return `<span class="badge ${m[s] || ""}">${s}</span>`;
}
function urgencyBadge(u) {
  const m = {
    Urgent: "badge-urgent",
    Medium: "badge-medium",
    Low: "badge-low",
  };
  return `<span class="badge ${m[u] || ""}">${u}</span>`;
}
function showToast(msg, type = "") {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "show " + type;
  clearTimeout(window._tt);
  window._tt = setTimeout(() => {
    t.className = "";
  }, 3200);
}

// Prefill demo credentials
document.getElementById("signin-email").value = "student@hostel.edu";
document.getElementById("signin-pass").value = "password";
