const { useState, useContext, createContext, useMemo } = React;

// ─── Design tokens ───────────────────
const T = {
  bg: "#F7F8FA",
  surface: "#FFFFFF",
  border: "#E4E7EE",
  borderHover: "#C9CDD8",
  primary: "#3B5BDB",
  primaryHover: "#2F4AC0",
  primaryLight: "#EEF1FF",
  danger: "#E03131",
  dangerLight: "#FFF0F0",
  success: "#2F9E44",
  successLight: "#EBFBEE",
  warning: "#E67700",
  warningLight: "#FFF9DB",
  text: "#1A1D23",
  textSecondary: "#6B7280",
  textMuted: "#9CA3AF",
  starFilled: "#F59E0B",
  roleAdmin: { bg: "#EDE9FE", text: "#5B21B6" },
  roleUser: { bg: "#E0F2FE", text: "#075985" },
  roleOwner: { bg: "#DCFCE7", text: "#166534" },
};

// ─── Seed data ─────────────────────────────────────────────────────────────────
const SEED_USERS = [
  { id: 1, name: "System Administrator Account", email: "admin@platform.com", password: "Admin@123", address: "123 Platform HQ, Tech City, TC 10001", role: "admin", createdAt: "2024-01-01" },
  { id: 2, name: "Alice Johnson Regular Member", email: "alice@example.com", password: "Alice@123", address: "456 Maple Street, Springfield, SP 20002", role: "user", createdAt: "2024-01-10" },
  { id: 3, name: "Bob Martinez Normal Platform", email: "bob@example.com", password: "Bob@1234!", address: "789 Oak Avenue, Riverside, RV 30003", role: "user", createdAt: "2024-01-15" },
  { id: 4, name: "Carol White Store Business", email: "carol@bestbeans.com", password: "Carol@123", address: "321 Pine Road, Lakeside, LS 40004", role: "owner", createdAt: "2024-01-20", storeId: 1 },
  { id: 5, name: "David Kim Owner Operator", email: "david@techzone.com", password: "David@123", address: "654 Elm Boulevard, Hilltown, HT 50005", role: "owner", createdAt: "2024-01-22", storeId: 2 },
  { id: 6, name: "Eva Santos Normal Account User", email: "eva@example.com", password: "Eva@1234!", address: "987 Cedar Lane, Meadowbrook, MB 60006", role: "user", createdAt: "2024-02-01" },
];

const SEED_STORES = [
  { id: 1, name: "Best Beans Coffee Co.", email: "info@bestbeans.com", address: "100 Coffee Lane, Brewtown, BT 11001", ownerId: 4, createdAt: "2024-01-21" },
  { id: 2, name: "TechZone Electronics Store", email: "hello@techzone.com", address: "200 Gadget Street, Silicon Valley, SV 22002", ownerId: 5, createdAt: "2024-01-23" },
  { id: 3, name: "Green Garden Nursery Shop", email: "plants@greengarden.com", address: "300 Blossom Road, Flowerfield, FF 33003", ownerId: null, createdAt: "2024-02-05" },
  { id: 4, name: "Quick Bites Sandwich Deli", email: "eat@quickbites.com", address: "400 Lunch Avenue, Foodville, FV 44004", ownerId: null, createdAt: "2024-02-10" },
];

const SEED_RATINGS = [
  { id: 1, userId: 2, storeId: 1, rating: 5, createdAt: "2024-02-01", updatedAt: "2024-02-01" },
  { id: 2, userId: 3, storeId: 1, rating: 4, createdAt: "2024-02-03", updatedAt: "2024-02-03" },
  { id: 3, userId: 6, storeId: 1, rating: 4, createdAt: "2024-02-04", updatedAt: "2024-02-04" },
  { id: 4, userId: 2, storeId: 2, rating: 3, createdAt: "2024-02-05", updatedAt: "2024-02-05" },
  { id: 5, userId: 3, storeId: 3, rating: 5, createdAt: "2024-02-06", updatedAt: "2024-02-06" },
  { id: 6, userId: 6, storeId: 4, rating: 2, createdAt: "2024-02-07", updatedAt: "2024-02-07" },
];

// ─── App Context ──────────────────────────────────────────────────────────────
const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

// ─── Validation ───────────────────────────────────────────────────────────────
function validateField(field, value) {
  if (field === "name") {
    if (!value || value.trim().length < 20) return "Name must be at least 20 characters";
    if (value.trim().length > 60) return "Name must be at most 60 characters";
  }
  if (field === "email") {
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address";
  }
  if (field === "password") {
    if (!value || value.length < 8) return "Password must be at least 8 characters";
    if (value.length > 16) return "Password must be at most 16 characters";
    if (!/[A-Z]/.test(value)) return "Password must include at least one uppercase letter";
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) return "Password must include at least one special character";
  }
  if (field === "address") {
    if (value && value.length > 400) return "Address must be at most 400 characters";
  }
  return null;
}

// ─── Tiny helpers ─────────────────────────────────────────────────────────────
function avgRating(ratings) {
  if (!ratings.length) return null;
  return ratings.reduce((s, r) => s + r.rating, 0) / ratings.length;
}

function Stars({ value, interactive, onChange, size = 18 }) {
  const [hover, setHover] = useState(0);
  const display = hover || value || 0;
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[1,2,3,4,5].map(n => (
        <span
          key={n}
          onClick={() => interactive && onChange(n)}
          onMouseEnter={() => interactive && setHover(n)}
          onMouseLeave={() => interactive && setHover(0)}
          style={{
            fontSize: size,
            cursor: interactive ? "pointer" : "default",
            color: n <= display ? T.starFilled : T.border,
            transition: "color 0.1s",
            userSelect: "none",
          }}
        >★</span>
      ))}
    </span>
  );
}

function Badge({ role }) {
  const map = { admin: T.roleAdmin, user: T.roleUser, owner: T.roleOwner };
  const c = map[role] || T.roleUser;
  const label = { admin: "Admin", user: "User", owner: "Owner" }[role] || role;
  return (
    <span style={{
      background: c.bg, color: c.text,
      fontSize: 11, fontWeight: 600, padding: "2px 8px",
      borderRadius: 99, letterSpacing: "0.02em",
    }}>{label}</span>
  );
}

function Pill({ children, color = T.primary }) {
  return (
    <span style={{
      background: color + "18", color,
      fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
    }}>{children}</span>
  );
}

// ─── UI primitives ────────────────────────────────────────────────────────────
const css = {
  input: {
    width: "100%", padding: "9px 12px", fontSize: 14,
    border: `1px solid ${T.border}`, borderRadius: 8,
    background: T.surface, color: T.text, outline: "none",
    boxSizing: "border-box", transition: "border 0.15s",
    fontFamily: "inherit",
  },
  btn: (variant = "primary", sm = false) => ({
    padding: sm ? "6px 14px" : "9px 18px",
    fontSize: sm ? 13 : 14, fontWeight: 600,
    borderRadius: 8, border: "none", cursor: "pointer",
    transition: "background 0.15s, opacity 0.15s",
    background: variant === "primary" ? T.primary
      : variant === "danger" ? T.danger
      : variant === "ghost" ? "transparent"
      : T.surface,
    color: variant === "primary" ? "#fff"
      : variant === "danger" ? "#fff"
      : variant === "ghost" ? T.textSecondary
      : T.text,
    border: ["ghost","secondary"].includes(variant) ? `1px solid ${T.border}` : "none",
    fontFamily: "inherit",
  }),
  card: { background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: "1.5rem" },
  label: { display: "block", fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 5 },
  error: { fontSize: 12, color: T.danger, marginTop: 4 },
};

function Input({ label, error, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={css.label}>{label}</label>}
      <input
        {...props}
        style={{ ...css.input, borderColor: error ? T.danger : T.border }}
        onFocus={e => e.target.style.borderColor = error ? T.danger : T.primary}
        onBlur={e => e.target.style.borderColor = error ? T.danger : T.border}
      />
      {error && <div style={css.error}>{error}</div>}
    </div>
  );
}

function Select({ label, error, children, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={css.label}>{label}</label>}
      <select
        {...props}
        style={{ ...css.input, borderColor: error ? T.danger : T.border, appearance: "auto" }}
      >{children}</select>
      {error && <div style={css.error}>{error}</div>}
    </div>
  );
}

function Textarea({ label, error, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={css.label}>{label}</label>}
      <textarea
        {...props}
        rows={3}
        style={{ ...css.input, borderColor: error ? T.danger : T.border, resize: "vertical", fontFamily: "inherit" }}
      />
      {error && <div style={css.error}>{error}</div>}
    </div>
  );
}

function Modal({ title, onClose, children, width = 500 }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 1000, padding: 16,
    }}>
      <div style={{ ...css.card, width: "100%", maxWidth: width, maxHeight: "90vh", overflowY: "auto", position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: T.text }}>{title}</h3>
          <button onClick={onClose} style={{ ...css.btn("ghost", true), padding: "4px 10px", fontSize: 18, lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Toast({ msg, type = "success" }) {
  const bg = type === "success" ? T.success : type === "error" ? T.danger : T.warning;
  return (
    <div style={{
      position: "fixed", top: 20, right: 20, zIndex: 2000,
      background: bg, color: "#fff",
      padding: "10px 18px", borderRadius: 10, fontSize: 14, fontWeight: 500,
      boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
    }}>{msg}</div>
  );
}

function StatCard({ label, value, color = T.primary }) {
  return (
    <div style={{ ...css.card, textAlign: "center", flex: 1 }}>
      <div style={{ fontSize: 36, fontWeight: 800, color, lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontSize: 13, color: T.textSecondary, marginTop: 6, fontWeight: 500 }}>{label}</div>
    </div>
  );
}

// ─── Sortable Table ────────────────────────────────────────────────────────────
function SortableTable({ columns, data, emptyMsg = "No results found" }) {
  const [sort, setSort] = useState({ col: null, dir: "asc" });

  const sorted = useMemo(() => {
    if (!sort.col) return data;
    return [...data].sort((a, b) => {
      const av = a[sort.col] ?? "";
      const bv = b[sort.col] ?? "";
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sort.dir === "asc" ? cmp : -cmp;
    });
  }, [data, sort]);

  function toggleSort(col) {
    setSort(s => s.col === col ? { col, dir: s.dir === "asc" ? "desc" : "asc" } : { col, dir: "asc" });
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr style={{ background: T.bg }}>
            {columns.map(col => (
              <th
                key={col.key}
                onClick={() => col.sortable !== false && toggleSort(col.key)}
                style={{
                  textAlign: "left", padding: "10px 14px",
                  fontSize: 12, fontWeight: 700, color: T.textSecondary,
                  letterSpacing: "0.05em", textTransform: "uppercase",
                  cursor: col.sortable !== false ? "pointer" : "default",
                  borderBottom: `1px solid ${T.border}`,
                  userSelect: "none", whiteSpace: "nowrap",
                }}
              >
                {col.label}
                {col.sortable !== false && (
                  <span style={{ marginLeft: 4, opacity: sort.col === col.key ? 1 : 0.3 }}>
                    {sort.col === col.key ? (sort.dir === "asc" ? " ↑" : " ↓") : " ↕"}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ textAlign: "center", padding: 40, color: T.textMuted }}>{emptyMsg}</td></tr>
          ) : sorted.map((row, i) => (
            <tr key={row.id ?? i} style={{ borderBottom: `1px solid ${T.border}` }}
              onMouseEnter={e => e.currentTarget.style.background = T.bg}
              onMouseLeave={e => e.currentTarget.style.background = ""}
            >
              {columns.map(col => (
                <td key={col.key} style={{ padding: "11px 14px", color: T.text, verticalAlign: "middle" }}>
                  {col.render ? col.render(row[col.key], row) : row[col.key] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Shared form: User fields ──────────────────────────────────────────────────
function UserForm({ initial = {}, onSubmit, onCancel, showRole = true, roleOptions }) {
  const [form, setForm] = useState({
    name: initial.name || "",
    email: initial.email || "",
    password: initial.password || "",
    address: initial.address || "",
    role: initial.role || "user",
  });
  const [errors, setErrors] = useState({});

  function set(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function validate() {
    const e = {};
    ["name","email","password","address"].forEach(f => {
      const err = validateField(f, form[f]);
      if (err) e[f] = err;
    });
    return e;
  }

  function submit() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSubmit(form);
  }

  return (
    <div>
      <Input label="Full Name" value={form.name} onChange={e => set("name", e.target.value)}
        error={errors.name} placeholder="Minimum 20 characters" />
      <Input label="Email" type="email" value={form.email} onChange={e => set("email", e.target.value)}
        error={errors.email} placeholder="name@example.com" />
      <Input label="Password" type="password" value={form.password} onChange={e => set("password", e.target.value)}
        error={errors.password} placeholder="8–16 chars, uppercase + special char" />
      <Textarea label="Address" value={form.address} onChange={e => set("address", e.target.value)}
        error={errors.address} placeholder="Street, City, State ZIP" />
      {showRole && (
        <Select label="Role" value={form.role} onChange={e => set("role", e.target.value)}>
          {(roleOptions || ["admin","user","owner"]).map(r => (
            <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
          ))}
        </Select>
      )}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <button style={css.btn("secondary", true)} onClick={onCancel}>Cancel</button>
        <button style={css.btn("primary")} onClick={submit}>Save</button>
      </div>
    </div>
  );
}

// ─── Change Password ───────────────────────────────────────────────────────────
function ChangePasswordModal({ onClose, onSave }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});

  function submit() {
    const { currentUser } = useApp();
    const e = {};
    if (!form.current) e.current = "Enter your current password";
    const pwErr = validateField("password", form.next);
    if (pwErr) e.next = pwErr;
    if (form.next !== form.confirm) e.confirm = "Passwords do not match";
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave(form.current, form.next);
  }

  return (
    <Modal title="Change password" onClose={onClose} width={420}>
      <Input label="Current password" type="password" value={form.current}
        onChange={e => setForm(f => ({ ...f, current: e.target.value }))} error={errors.current} />
      <Input label="New password" type="password" value={form.next}
        onChange={e => setForm(f => ({ ...f, next: e.target.value }))} error={errors.next}
        placeholder="8–16 chars, uppercase + special char" />
      <Input label="Confirm new password" type="password" value={form.confirm}
        onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} error={errors.confirm} />
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button style={css.btn("secondary", true)} onClick={onClose}>Cancel</button>
        <button style={css.btn("primary")} onClick={submit}>Update password</button>
      </div>
    </Modal>
  );
}

// ─── Sidebar + Shell ──────────────────────────────────────────────────────────
function Shell({ children, nav }) {
  const { currentUser, logout, setPage, page, showChangePw, setShowChangePw, users, setUsers, showToast } = useApp();

  function handleChangePw(currentPw, newPw) {
    if (currentUser.password !== currentPw) { showToast("Current password is incorrect", "error"); return; }
    setUsers(us => us.map(u => u.id === currentUser.id ? { ...u, password: newPw } : u));
    setShowChangePw(false);
    showToast("Password updated successfully");
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: T.bg, fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* Sidebar */}
      <div style={{
        width: 220, flexShrink: 0, background: T.surface,
        borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column",
        position: "sticky", top: 0, height: "100vh",
      }}>
        <div style={{ padding: "20px 20px 12px" }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: T.primary, letterSpacing: "-0.03em" }}>⭐ RateStore</div>
          <div style={{ fontSize: 11, color: T.textMuted, marginTop: 2 }}>Store Rating Platform</div>
        </div>

        <div style={{ padding: "0 10px", marginBottom: 8 }}>
          <div style={{
            background: T.bg, borderRadius: 8, padding: "8px 10px",
            fontSize: 12, color: T.textSecondary,
          }}>
            <div style={{ fontWeight: 700, color: T.text, fontSize: 13, marginBottom: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {currentUser.name.split(" ")[0]}
            </div>
            <Badge role={currentUser.role} />
          </div>
        </div>

        <nav style={{ flex: 1, padding: "0 10px" }}>
          {nav.map(item => (
            <button
              key={item.key}
              onClick={() => setPage(item.key)}
              style={{
                display: "block", width: "100%", textAlign: "left",
                padding: "9px 12px", borderRadius: 8, border: "none", cursor: "pointer",
                fontSize: 13, fontWeight: page === item.key ? 700 : 500,
                background: page === item.key ? T.primaryLight : "transparent",
                color: page === item.key ? T.primary : T.textSecondary,
                marginBottom: 2, transition: "all 0.1s", fontFamily: "inherit",
              }}
            >{item.label}</button>
          ))}
        </nav>

        <div style={{ padding: "10px" }}>
          <button
            onClick={() => setShowChangePw(true)}
            style={{ ...css.btn("ghost", true), width: "100%", textAlign: "left", fontSize: 13, marginBottom: 4 }}
          >🔑 Change password</button>
          <button
            onClick={logout}
            style={{ ...css.btn("ghost", true), width: "100%", textAlign: "left", fontSize: 13, color: T.danger }}
          >↩ Log out</button>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, padding: "32px 36px", overflowY: "auto" }}>
        {children}
      </div>

      {showChangePw && <ChangePasswordModal onClose={() => setShowChangePw(false)} onSave={handleChangePw} />}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── ADMIN PAGES ──────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

function AdminDashboard() {
  const { users, stores, ratings } = useApp();
  return (
    <div>
      <h2 style={{ margin: "0 0 24px", fontSize: 24, fontWeight: 800, color: T.text }}>Dashboard</h2>
      <div style={{ display: "flex", gap: 16, marginBottom: 32 }}>
        <StatCard label="Total users" value={users.length} color={T.primary} />
        <StatCard label="Total stores" value={stores.length} color={T.success} />
        <StatCard label="Total ratings" value={ratings.length} color={T.warning} />
      </div>
      <div style={{ ...css.card }}>
        <h3 style={{ margin: "0 0 12px", fontSize: 16, fontWeight: 700 }}>Quick overview</h3>
        <p style={{ color: T.textSecondary, fontSize: 14, lineHeight: 1.7, margin: 0 }}>
          Use the sidebar to manage users and stores, view detailed listings, and monitor platform activity.
          Admins can add users of any role and create new stores for the platform.
        </p>
      </div>
    </div>
  );
}

function AdminUsers() {
  const { users, setUsers, stores, showToast } = useApp();
  const [search, setSearch] = useState({ name: "", email: "", address: "", role: "" });
  const [showAdd, setShowAdd] = useState(false);
  const [viewUser, setViewUser] = useState(null);

  const filtered = useMemo(() => users.filter(u =>
    (!search.name || u.name.toLowerCase().includes(search.name.toLowerCase())) &&
    (!search.email || u.email.toLowerCase().includes(search.email.toLowerCase())) &&
    (!search.address || u.address.toLowerCase().includes(search.address.toLowerCase())) &&
    (!search.role || u.role === search.role)
  ), [users, search]);

  function addUser(form) {
    if (users.find(u => u.email === form.email)) { showToast("Email already registered", "error"); return; }
    const newUser = { ...form, id: Date.now(), createdAt: new Date().toISOString().slice(0,10) };
    setUsers(us => [...us, newUser]);
    setShowAdd(false);
    showToast("User added successfully");
  }

  function getUserStore(user) {
    if (user.role !== "owner") return null;
    return stores.find(s => s.ownerId === user.id);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: T.text }}>Users</h2>
        <button style={css.btn("primary", true)} onClick={() => setShowAdd(true)}>+ Add user</button>
      </div>

      {/* Filters */}
      <div style={{ ...css.card, marginBottom: 20, padding: "16px 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 12, alignItems: "end" }}>
          <div>
            <label style={{ ...css.label, marginBottom: 4 }}>Name</label>
            <input style={{ ...css.input }} placeholder="Filter by name…" value={search.name}
              onChange={e => setSearch(s => ({ ...s, name: e.target.value }))} />
          </div>
          <div>
            <label style={{ ...css.label, marginBottom: 4 }}>Email</label>
            <input style={{ ...css.input }} placeholder="Filter by email…" value={search.email}
              onChange={e => setSearch(s => ({ ...s, email: e.target.value }))} />
          </div>
          <div>
            <label style={{ ...css.label, marginBottom: 4 }}>Address</label>
            <input style={{ ...css.input }} placeholder="Filter by address…" value={search.address}
              onChange={e => setSearch(s => ({ ...s, address: e.target.value }))} />
          </div>
          <div>
            <label style={{ ...css.label, marginBottom: 4 }}>Role</label>
            <select style={{ ...css.input, appearance: "auto" }} value={search.role}
              onChange={e => setSearch(s => ({ ...s, role: e.target.value }))}>
              <option value="">All roles</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
              <option value="owner">Owner</option>
            </select>
          </div>
        </div>
        {Object.values(search).some(Boolean) && (
          <button style={{ ...css.btn("ghost", true), marginTop: 8, fontSize: 12 }}
            onClick={() => setSearch({ name:"",email:"",address:"",role:"" })}>Clear filters</button>
        )}
      </div>

      <div style={css.card}>
        <SortableTable
          data={filtered.map(u => ({ ...u, storeInfo: getUserStore(u) }))}
          columns={[
            { key: "name", label: "Name" },
            { key: "email", label: "Email" },
            { key: "address", label: "Address", render: v => <span style={{ maxWidth: 180, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v}</span> },
            { key: "role", label: "Role", render: v => <Badge role={v} /> },
            { key: "id", label: "Action", sortable: false, render: (_, row) => (
              <button style={css.btn("secondary", true)} onClick={() => setViewUser(row)}>View</button>
            )},
          ]}
        />
      </div>

      {showAdd && (
        <Modal title="Add new user" onClose={() => setShowAdd(false)}>
          <UserForm onSubmit={addUser} onCancel={() => setShowAdd(false)} />
        </Modal>
      )}

      {viewUser && (
        <Modal title="User details" onClose={() => setViewUser(null)}>
          <div style={{ display: "grid", gap: 12 }}>
            {[["Name", viewUser.name],["Email", viewUser.email],["Address", viewUser.address],["Joined", viewUser.createdAt]].map(([k,v]) => (
              <div key={k} style={{ display: "flex", gap: 16, paddingBottom: 12, borderBottom: `1px solid ${T.border}` }}>
                <span style={{ width: 90, color: T.textSecondary, fontSize: 13, flexShrink: 0 }}>{k}</span>
                <span style={{ fontSize: 14, color: T.text }}>{v}</span>
              </div>
            ))}
            <div style={{ display: "flex", gap: 16, paddingBottom: 12, borderBottom: `1px solid ${T.border}` }}>
              <span style={{ width: 90, color: T.textSecondary, fontSize: 13, flexShrink: 0 }}>Role</span>
              <Badge role={viewUser.role} />
            </div>
            {viewUser.role === "owner" && viewUser.storeInfo && (
              <div style={{ display: "flex", gap: 16 }}>
                <span style={{ width: 90, color: T.textSecondary, fontSize: 13, flexShrink: 0 }}>Store rating</span>
                <span style={{ fontSize: 14, color: T.text }}>
                  {viewUser.storeInfo ? "Store: " + viewUser.storeInfo.name : "No store assigned"}
                </span>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

function AdminStores() {
  const { stores, setStores, users, ratings, showToast } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", address: "", ownerId: "" });
  const [errors, setErrors] = useState({});

  const storeOwners = users.filter(u => u.role === "owner");

  function getAvgRating(storeId) {
    const rs = ratings.filter(r => r.storeId === storeId);
    const avg = avgRating(rs);
    return avg ? avg.toFixed(1) : "—";
  }

  function validateStore() {
    const e = {};
    if (!form.name || form.name.trim().length < 20) e.name = "Store name must be at least 20 characters";
    if (form.name.trim().length > 60) e.name = "Store name must be at most 60 characters";
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email";
    if (form.address && form.address.length > 400) e.address = "Address must be at most 400 characters";
    return e;
  }

  function addStore() {
    const e = validateStore();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (stores.find(s => s.email === form.email)) { showToast("Store email already exists", "error"); return; }
    const newStore = {
      id: Date.now(), name: form.name, email: form.email,
      address: form.address, ownerId: form.ownerId ? Number(form.ownerId) : null,
      createdAt: new Date().toISOString().slice(0,10),
    };
    setStores(ss => [...ss, newStore]);
    // If owner selected, link them
    setShowAdd(false);
    setForm({ name:"",email:"",address:"",ownerId:"" });
    setErrors({});
    showToast("Store added successfully");
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: T.text }}>Stores</h2>
        <button style={css.btn("primary", true)} onClick={() => setShowAdd(true)}>+ Add store</button>
      </div>
      <div style={css.card}>
        <SortableTable
          data={stores.map(s => ({
            ...s,
            ownerName: storeOwners.find(u => u.id === s.ownerId)?.name || "—",
            avgRating: getAvgRating(s.id),
          }))}
          columns={[
            { key: "name", label: "Store name" },
            { key: "email", label: "Email" },
            { key: "address", label: "Address", render: v => <span style={{ maxWidth: 160, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{v || "—"}</span> },
            { key: "ownerName", label: "Owner" },
            { key: "avgRating", label: "Rating", render: v => v === "—" ? <span style={{ color: T.textMuted }}>—</span> : (
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <Stars value={Math.round(Number(v))} size={14} /> <span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
              </span>
            )},
          ]}
        />
      </div>

      {showAdd && (
        <Modal title="Add new store" onClose={() => setShowAdd(false)}>
          <div>
            <Input label="Store name" value={form.name} error={errors.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Minimum 20 characters" />
            <Input label="Email" type="email" value={form.email} error={errors.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            <Textarea label="Address" value={form.address} error={errors.address}
              onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
            <Select label="Owner (optional)" value={form.ownerId}
              onChange={e => setForm(f => ({ ...f, ownerId: e.target.value }))}>
              <option value="">No owner assigned</option>
              {storeOwners.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
            </Select>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button style={css.btn("secondary", true)} onClick={() => setShowAdd(false)}>Cancel</button>
              <button style={css.btn("primary")} onClick={addStore}>Add store</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── NORMAL USER PAGES ────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

function UserStores() {
  const { stores, ratings, setRatings, currentUser, showToast } = useApp();
  const [search, setSearch] = useState({ name: "", address: "" });
  const [ratingModal, setRatingModal] = useState(null); // { store, existing }
  const [pendingRating, setPendingRating] = useState(0);

  function getUserRating(storeId) {
    return ratings.find(r => r.userId === currentUser.id && r.storeId === storeId);
  }

  function getAvg(storeId) {
    const rs = ratings.filter(r => r.storeId === storeId);
    return avgRating(rs);
  }

  const filtered = stores.filter(s =>
    (!search.name || s.name.toLowerCase().includes(search.name.toLowerCase())) &&
    (!search.address || s.address.toLowerCase().includes(search.address.toLowerCase()))
  );

  function openRating(store) {
    const existing = getUserRating(store.id);
    setPendingRating(existing?.rating || 0);
    setRatingModal({ store, existing });
  }

  function submitRating() {
    if (!pendingRating) { showToast("Please select a rating", "error"); return; }
    const now = new Date().toISOString().slice(0,10);
    if (ratingModal.existing) {
      setRatings(rs => rs.map(r => r.id === ratingModal.existing.id ? { ...r, rating: pendingRating, updatedAt: now } : r));
      showToast("Rating updated");
    } else {
      setRatings(rs => [...rs, { id: Date.now(), userId: currentUser.id, storeId: ratingModal.store.id, rating: pendingRating, createdAt: now, updatedAt: now }]);
      showToast("Rating submitted");
    }
    setRatingModal(null);
  }

  return (
    <div>
      <h2 style={{ margin: "0 0 24px", fontSize: 24, fontWeight: 800, color: T.text }}>Browse stores</h2>

      <div style={{ ...css.card, marginBottom: 20, padding: "16px 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 12, alignItems: "end" }}>
          <div>
            <label style={{ ...css.label, marginBottom: 4 }}>Search by name</label>
            <input style={css.input} placeholder="Store name…" value={search.name}
              onChange={e => setSearch(s => ({ ...s, name: e.target.value }))} />
          </div>
          <div>
            <label style={{ ...css.label, marginBottom: 4 }}>Search by address</label>
            <input style={css.input} placeholder="Address…" value={search.address}
              onChange={e => setSearch(s => ({ ...s, address: e.target.value }))} />
          </div>
          {(search.name || search.address) && (
            <button style={{ ...css.btn("secondary", true), marginTop: 22 }}
              onClick={() => setSearch({ name:"", address:"" })}>Clear</button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ ...css.card, textAlign: "center", padding: 48, color: T.textMuted }}>
          No stores match your search. Try different keywords.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
          {filtered.map(store => {
            const userRating = getUserRating(store.id);
            const avg = getAvg(store.id);
            return (
              <div key={store.id} style={css.card}>
                <div style={{ marginBottom: 12 }}>
                  <h3 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 700, color: T.text }}>{store.name}</h3>
                  <p style={{ margin: 0, fontSize: 13, color: T.textSecondary }}>{store.address || "Address not listed"}</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, paddingBottom: 14, borderBottom: `1px solid ${T.border}` }}>
                  <div>
                    <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 3, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Overall rating</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Stars value={Math.round(avg || 0)} size={16} />
                      <span style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{avg ? avg.toFixed(1) : "No ratings"}</span>
                    </div>
                  </div>
                  {userRating && (
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 3, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Your rating</div>
                      <Stars value={userRating.rating} size={16} />
                    </div>
                  )}
                </div>
                <button
                  style={{ ...css.btn(userRating ? "secondary" : "primary", true), width: "100%" }}
                  onClick={() => openRating(store)}
                >
                  {userRating ? "✏️ Update your rating" : "⭐ Rate this store"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {ratingModal && (
        <Modal title={ratingModal.existing ? "Update your rating" : "Rate this store"} onClose={() => setRatingModal(null)} width={420}>
          <p style={{ margin: "0 0 16px", fontSize: 15, color: T.text, fontWeight: 600 }}>{ratingModal.store.name}</p>
          <p style={{ margin: "0 0 8px", fontSize: 13, color: T.textSecondary }}>Select your rating:</p>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
            <Stars value={pendingRating} interactive onChange={setPendingRating} size={36} />
          </div>
          {pendingRating > 0 && (
            <p style={{ textAlign: "center", fontSize: 14, color: T.textSecondary, marginBottom: 20 }}>
              {["","Very poor","Poor","Average","Good","Excellent"][pendingRating]}
            </p>
          )}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button style={css.btn("secondary", true)} onClick={() => setRatingModal(null)}>Cancel</button>
            <button style={css.btn("primary")} onClick={submitRating}>
              {ratingModal.existing ? "Update rating" : "Submit rating"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── STORE OWNER PAGES ────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

function OwnerDashboard() {
  const { currentUser, stores, ratings, users } = useApp();
  const myStore = stores.find(s => s.ownerId === currentUser.id);

  if (!myStore) return (
    <div style={{ ...css.card, textAlign: "center", padding: 48 }}>
      <p style={{ fontSize: 16, color: T.textMuted }}>No store is assigned to your account yet. Contact an administrator.</p>
    </div>
  );

  const myRatings = ratings.filter(r => r.storeId === myStore.id);
  const avg = avgRating(myRatings);
  const raterUsers = myRatings.map(r => ({ ...r, user: users.find(u => u.id === r.userId) })).filter(r => r.user);

  return (
    <div>
      <h2 style={{ margin: "0 0 24px", fontSize: 24, fontWeight: 800, color: T.text }}>My store</h2>

      <div style={{ ...css.card, marginBottom: 24 }}>
        <h3 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 800, color: T.text }}>{myStore.name}</h3>
        <p style={{ margin: "0 0 16px", fontSize: 13, color: T.textSecondary }}>{myStore.address}</p>
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Average rating</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Stars value={Math.round(avg || 0)} size={22} />
              <span style={{ fontSize: 28, fontWeight: 800, color: avg ? T.starFilled : T.textMuted }}>
                {avg ? avg.toFixed(1) : "—"}
              </span>
            </div>
            <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>{myRatings.length} rating{myRatings.length !== 1 ? "s" : ""}</div>
          </div>
        </div>
      </div>

      <h3 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 700, color: T.text }}>Customer ratings</h3>
      <div style={css.card}>
        <SortableTable
          data={raterUsers}
          emptyMsg="No ratings yet — share your store to get started."
          columns={[
            { key: "user", label: "Customer name", render: u => u?.name || "—" },
            { key: "user", label: "Email", sortable: false, render: u => u?.email || "—" },
            { key: "rating", label: "Rating", render: v => (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Stars value={v} size={14} />
                <span style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{v}</span>
              </div>
            )},
            { key: "updatedAt", label: "Date" },
          ]}
        />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── AUTH PAGES ───────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

function LoginPage({ onLogin, onRegister }) {
  const { users, showToast } = useApp();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  function login() {
    const user = users.find(u => u.email === form.email && u.password === form.password);
    if (!user) { setError("Invalid email or password"); return; }
    onLogin(user);
  }

  return (
    <div style={{
      minHeight: "100vh", background: T.bg, display: "flex",
      alignItems: "center", justifyContent: "center", padding: 16,
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 32, marginBottom: 6 }}>⭐</div>
          <h1 style={{ margin: "0 0 6px", fontSize: 26, fontWeight: 900, color: T.text, letterSpacing: "-0.03em" }}>RateStore</h1>
          <p style={{ margin: 0, fontSize: 14, color: T.textSecondary }}>Store Rating Platform</p>
        </div>

        <div style={css.card}>
          <h2 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 700, color: T.text }}>Sign in</h2>
          <Input label="Email" type="email" value={form.email}
            onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setError(""); }}
            placeholder="name@example.com" />
          <Input label="Password" type="password" value={form.password}
            onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setError(""); }}
            placeholder="Your password" />
          {error && <div style={{ ...css.error, marginBottom: 14, fontSize: 13 }}>{error}</div>}
          <button style={{ ...css.btn("primary"), width: "100%", padding: "11px 18px" }} onClick={login}>
            Sign in
          </button>
          <p style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: T.textSecondary }}>
            New to the platform?{" "}
            <button style={{ background: "none", border: "none", color: T.primary, cursor: "pointer", fontWeight: 600, fontSize: 13, padding: 0, fontFamily: "inherit" }}
              onClick={onRegister}>Create an account</button>
          </p>
        </div>

        <div style={{ ...css.card, marginTop: 14, padding: "14px 16px" }}>
          <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 700, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.05em" }}>Demo accounts</p>
          <div style={{ display: "grid", gap: 6 }}>
            {[
              ["Admin", "admin@platform.com", "Admin@123"],
              ["User", "alice@example.com", "Alice@123"],
              ["Owner", "carol@bestbeans.com", "Carol@123"],
            ].map(([role, email, pw]) => (
              <button key={role} style={{ ...css.btn("ghost", true), textAlign: "left", fontSize: 12, padding: "6px 8px" }}
                onClick={() => { setForm({ email, password: pw }); setError(""); }}>
                <Badge role={role.toLowerCase()} /> <span style={{ marginLeft: 6, color: T.textSecondary }}>{email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function RegisterPage({ onBack, onSuccess }) {
  const { users, setUsers, showToast } = useApp();
  const [form, setForm] = useState({ name: "", email: "", password: "", address: "" });
  const [errors, setErrors] = useState({});

  function register() {
    const e = {};
    ["name","email","password","address"].forEach(f => {
      const err = validateField(f, form[f]);
      if (err) e[f] = err;
    });
    if (Object.keys(e).length) { setErrors(e); return; }
    if (users.find(u => u.email === form.email)) { setErrors(ev => ({ ...ev, email: "Email already registered" })); return; }
    const newUser = { ...form, role: "user", id: Date.now(), createdAt: new Date().toISOString().slice(0,10) };
    setUsers(us => [...us, newUser]);
    showToast("Account created! Please sign in.");
    onSuccess();
  }

  return (
    <div style={{
      minHeight: "100vh", background: T.bg, display: "flex",
      alignItems: "center", justifyContent: "center", padding: 16,
      fontFamily: "'Inter', system-ui, sans-serif",
    }}>
      <div style={{ width: "100%", maxWidth: 460 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 28, marginBottom: 6 }}>⭐</div>
          <h1 style={{ margin: "0 0 4px", fontSize: 24, fontWeight: 900, color: T.text, letterSpacing: "-0.03em" }}>Create account</h1>
          <p style={{ margin: 0, fontSize: 13, color: T.textSecondary }}>Join the RateStore platform</p>
        </div>
        <div style={css.card}>
          <Input label="Full name" value={form.name} error={errors.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Minimum 20 characters" />
          <Input label="Email" type="email" value={form.email} error={errors.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          <Input label="Password" type="password" value={form.password} error={errors.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="8–16 chars, uppercase + special" />
          <Textarea label="Address" value={form.address} error={errors.address}
            onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
          <button style={{ ...css.btn("primary"), width: "100%", padding: "11px 18px", marginBottom: 12 }} onClick={register}>
            Create account
          </button>
          <button style={{ ...css.btn("ghost"), width: "100%", textAlign: "center" }} onClick={onBack}>
            Back to sign in
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── ROOT APP ─────────────────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════

function App() {
  const [users, setUsers] = useState(SEED_USERS);
  const [stores, setStores] = useState(SEED_STORES);
  const [ratings, setRatings] = useState(SEED_RATINGS);
  const [currentUser, setCurrentUser] = useState(null);
  const [view, setView] = useState("login"); // login | register | app
  const [page, setPage] = useState("dashboard");
  const [showChangePw, setShowChangePw] = useState(false);
  const [toast, setToast] = useState(null);

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  }

  function login(user) { setCurrentUser(user); setView("app"); setPage("dashboard"); }
  function logout() { setCurrentUser(null); setView("login"); setPage("dashboard"); }

  const ctx = { users, setUsers, stores, setStores, ratings, setRatings, currentUser, logout, page, setPage, showChangePw, setShowChangePw, showToast };

  const adminNav = [
    { key: "dashboard", label: "📊 Dashboard" },
    { key: "users", label: "👥 Users" },
    { key: "stores", label: "🏪 Stores" },
  ];
  const userNav = [{ key: "dashboard", label: "🏪 Browse stores" }];
  const ownerNav = [{ key: "dashboard", label: "📊 My store" }];

  function renderPage() {
    if (currentUser.role === "admin") {
      if (page === "dashboard") return <AdminDashboard />;
      if (page === "users") return <AdminUsers />;
      if (page === "stores") return <AdminStores />;
    }
    if (currentUser.role === "user") return <UserStores />;
    if (currentUser.role === "owner") return <OwnerDashboard />;
    return null;
  }

  function getNav() {
    if (!currentUser) return [];
    if (currentUser.role === "admin") return adminNav;
    if (currentUser.role === "user") return userNav;
    return ownerNav;
  }

  return (
    <AppCtx.Provider value={ctx}>
      {toast && <Toast msg={toast.msg} type={toast.type} />}
      {view === "login" && <LoginPage onLogin={login} onRegister={() => setView("register")} />}
      {view === "register" && <RegisterPage onBack={() => setView("login")} onSuccess={() => setView("login")} />}
      {view === "app" && currentUser && (
        <Shell nav={getNav()}>
          {renderPage()}
        </Shell>
      )}
    </AppCtx.Provider>
  );
}

// Expose the App component to the browser environment
window.StoreRating = App;
