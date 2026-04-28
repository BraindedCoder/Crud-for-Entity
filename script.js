let data = { osa: [], officers: [], admins: [] };
let currentTab = "osa";
let editIndex = null;

// ── Switch Tab ──
function switchTab(tab, el) {
    currentTab = tab;
    document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
    el.classList.add("active");
    renderTable();
}

// ── Avatar Initials ──
function initials(name) {
    return name.split(" ").map(w => w[0] || "").join("").slice(0, 2).toUpperCase() || "?";
}

// ── Open Modal ──
function openModal(index = null) {
    editIndex = index;
    const overlay = document.getElementById("overlay");
    const form = document.getElementById("formFields");
    const title = document.getElementById("modalTitle");

    title.textContent = index !== null ? "Edit User" : "Add User";
    overlay.classList.add("open");

    let user = index !== null ? data[currentTab][index] : {};

    const f = (label, id, type = "text", req = false) => `
        <div class="field">
            <label>${label}${req ? '<span class="req"> *</span>' : ""}</label>
            <input type="${type}" id="${id}" placeholder="${label}">
        </div>`;

    const fHalf = (label, id, type = "text", req = false) => `
        <div class="field" style="margin-bottom:0">
            <label>${label}${req ? '<span class="req"> *</span>' : ""}</label>
            <input type="${type}" id="${id}" placeholder="${label}">
        </div>`;

    let html = "";

    if (currentTab === "osa" || currentTab === "admins") {
        html = `
            <div class="form-row">
                ${fHalf("Full name", "name", "text", true)}
                ${fHalf("Username", "username", "text", true)}
            </div>
            ${f("Email address", "email", "email", true)}
            <div class="divider"><span>Password</span></div>
            <div class="form-row">
                ${fHalf("New password", "password", "password")}
                ${fHalf("Confirm password", "confirm", "password")}
            </div>`;
    } else if (currentTab === "officers") {
        html = `
            <div class="form-row">
                ${fHalf("Full name", "name", "text", true)}
                ${fHalf("Username", "username", "text", true)}
            </div>
            ${f("Email address", "email", "email", true)}
            <div class="form-row">
                ${fHalf("Course", "course")}
                ${fHalf("Year level", "year")}
            </div>
            <div class="form-row">
                ${fHalf("Organization", "organization")}
                ${fHalf("Officer role", "role")}
            </div>
            <div class="divider"><span>Password</span></div>
            <div class="form-row">
                ${fHalf("New password", "password", "password")}
                ${fHalf("Confirm password", "confirm", "password")}
            </div>`;
    }

    form.innerHTML = html;

    // Pre-fill in edit mode
    if (index !== null) {
        Object.keys(user).forEach(k => {
            const el = document.getElementById(k);
            if (el) el.value = user[k];
        });
    }
}

// ── Close on overlay click ──
function handleOverlayClick(e) {
    if (e.target === document.getElementById("overlay")) closeModal();
}

// ── Close Modal ──
function closeModal() {
    document.getElementById("overlay").classList.remove("open");
}

// ── Get input value ──
function val(id) {
    return (document.getElementById(id)?.value || "").trim();
}

// ── Toast Notification ──
function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2500);
}

// ── Save User ──
function saveUser() {
    const name = val("name");
    const username = val("username");
    const email = val("email");
    const pw = val("password");
    const conf = val("confirm");

    let ok = true;

    // Required field validation
    ["name", "username", "email"].forEach(id => {
        const el = document.getElementById(id);
        if (el && !el.value.trim()) {
            el.classList.add("err");
            ok = false;
        } else if (el) {
            el.classList.remove("err");
        }
    });

    if (!ok) {
        showToast("Please fill in required fields");
        return;
    }

    // Password match validation
    if (pw && pw !== conf) {
        const cel = document.getElementById("confirm");
        if (cel) cel.classList.add("err");
        showToast("Passwords don't match");
        return;
    }

    let userData = { name, username, email };

    if (currentTab === "officers") {
        userData = {
            ...userData,
            course: val("course"),
            year: val("year"),
            organization: val("organization"),
            role: val("role")
        };
    }

    if (currentTab === "osa" || currentTab === "admins") {
        userData.created = new Date().toLocaleDateString("en-US", {
            month: "short", day: "numeric", year: "numeric"
        });
    }

    if (editIndex === null) {
        data[currentTab].push(userData);
    } else {
        data[currentTab][editIndex] = userData;
    }

    closeModal();
    renderTable();
    showToast(editIndex === null ? "User added" : "Changes saved");
}

// ── Delete User ──
function deleteUser(index) {
    if (!confirm("Remove this user? This can't be undone.")) return;
    data[currentTab].splice(index, 1);
    renderTable();
    showToast("User removed");
}

// ── Render Table ──
function renderTable() {
    const head = document.getElementById("tableHead");
    const body = document.getElementById("userTable");
    const empty = document.getElementById("emptyState");
    const table = document.getElementById("mainTable");

    body.innerHTML = "";

    const heads = {
        osa:      ["#", "Name", "Username", "Email", "Created", ""],
        officers: ["#", "Name", "Username", "Course", "Year", "Organization", "Role", ""],
        admins:   ["#", "Name", "Username", "Email", "Created", ""]
    };

    head.innerHTML = heads[currentTab].map(h => `<th>${h}</th>`).join("");

    const users = data[currentTab];
    empty.style.display = users.length ? "none" : "block";
    table.style.display = users.length ? "table" : "none";

    users.forEach((u, i) => {
        const av = `<div class="avatar">${initials(u.name || u.username || "")}</div>`;
        const nameCell = `<td><div class="name-cell">${av}<span>${u.name || "—"}</span></div></td>`;
        const actions = `
            <td>
                <div class="actions">
                    <button class="btn btn-sm btn-ghost" onclick="openModal(${i})">Edit</button>
                    <button class="btn btn-sm btn-danger-ghost" onclick="deleteUser(${i})">Remove</button>
                </div>
            </td>`;

        let cells = "";

        if (currentTab === "osa") {
            cells = `<td>${i + 1}</td>${nameCell}<td>${u.username}</td><td>${u.email}</td><td>${u.created || "—"}</td>${actions}`;
        } else if (currentTab === "officers") {
            const roleBadge = u.role ? `<span class="badge badge-blue">${u.role}</span>` : "—";
            cells = `<td>${i + 1}</td>${nameCell}<td>${u.username}</td><td>${u.course || "—"}</td><td>${u.year || "—"}</td><td>${u.organization || "—"}</td><td>${roleBadge}</td>${actions}`;
        } else if (currentTab === "admins") {
            cells = `<td>${i + 1}</td>${nameCell}<td>${u.username}</td><td>${u.email}</td><td>${u.created || "—"}</td>${actions}`;
        }

        body.innerHTML += `<tr>${cells}</tr>`;
    });
}

// ── Init ──
renderTable();