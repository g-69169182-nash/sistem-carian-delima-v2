import React, { useEffect, useState } from "react";

// =============================================================
//  Sistem Carian ID Delima — Sekolah Kebangsaan Sungai Balai
//  Versi Online (Real-Time Google Sheet Integration)
// =============================================================

// URL Google Apps Script (cikgu punya link)
const SHEET_URL =
  "https://script.google.com/macros/s/AKfycbxk66j-2O0XA7sQP8bo32YcnoyTJ2nWQbSiI65tV5kba7O2NQvckDly1OuLI2yGERHAfQ/exec";

const LOCAL_PASSWORD_KEY = "delima_admin_pwd";

export default function SistemCarianIDDelima() {
  // ========== PUBLIC STATE ==========
  const [data, setData] = useState([]);
  const [kpInput, setKpInput] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searchMsg, setSearchMsg] = useState("");

  // ========== ADMIN STATE ==========
  const [isAdminView, setIsAdminView] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [pwdInput, setPwdInput] = useState("");
  const [adminMsg, setAdminMsg] = useState("");
  const [form, setForm] = useState({ Nama: "", KP: "", ID: "" });
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  // =============================================================
  // AMBIL DATA DARI GOOGLE SHEET (REAL-TIME)
  // =============================================================
  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(SHEET_URL);
        const result = await response.json();
        if (result.status === "success" && Array.isArray(result.data)) {
          setData(result.data);
          console.log("✅ Data berjaya dimuat dari Google Sheet:", result.data);
        } else {
          console.error("⚠️ Format data tidak dijangka:", result);
        }
      } catch (err) {
        console.error("❌ Gagal ambil data daripada Google Sheet:", err);
      }
    }
    fetchData();
  }, []);

  // =============================================================
  //  UTILITI
  // =============================================================
  const normalize = (s) => String(s || "").replace(/\s+/g, "").toLowerCase();

  // =============================================================
  //  PUBLIC: FUNGSI CARIAN KP
  // =============================================================
  function handleSearch() {
    const key = normalize(kpInput);
    if (!key) {
      setSearchMsg("⚠️ Sila masukkan nombor KP");
      setSearchResult(null);
      return;
    }
    const found = data.find((r) => normalize(r.KP) === key);
    if (found) {
      setSearchResult(found);
      setSearchMsg("");
    } else {
      setSearchResult(null);
      setSearchMsg("❌ Rekod tidak dijumpai. Sila semak semula.");
    }
  }

  // =============================================================
  //  ADMIN: LOGIN, LOGOUT, PASSWORD
  // =============================================================
  function openAdmin() {
    setIsAdminView(true);
  }

  function closeAdmin() {
    setIsAdminView(false);
    setIsLoggedIn(false);
    setPwdInput("");
    setAdminMsg("");
  }

  function handleLogin(e) {
    e && e.preventDefault();
    const stored = localStorage.getItem(LOCAL_PASSWORD_KEY) || "12345";
    if (pwdInput === stored) {
      setIsLoggedIn(true);
      setAdminMsg("");
    } else setAdminMsg("❌ Kata laluan salah.");
  }

  function handleLogout() {
    setIsLoggedIn(false);
    setAdminMsg("Anda telah log keluar.");
  }

  function handleChangePassword(e) {
    e && e.preventDefault();
    if (!newPwd) return setAdminMsg("⚠️ Masukkan kata laluan baru.");
    if (newPwd !== confirmPwd)
      return setAdminMsg("❌ Kata laluan pengesahan tidak sepadan.");
    localStorage.setItem(LOCAL_PASSWORD_KEY, newPwd);
    setNewPwd("");
    setConfirmPwd("");
    setAdminMsg("✅ Kata laluan berjaya dikemaskini.");
  }

  // =============================================================
  //  ADMIN: TAMBAH, EDIT, PADAM
  // =============================================================
  function handleAddOrUpdate(e) {
    e && e.preventDefault();
    if (!form.Nama || !form.KP || !form.ID)
      return setAdminMsg("⚠️ Sila isi semua medan.");

    const item = {
      Nama: form.Nama.trim(),
      KP: String(form.KP).trim(),
      ID: form.ID.trim(),
    };

    const idx = data.findIndex((r) => normalize(r.KP) === normalize(item.KP));
    if (idx === -1) {
      setData((prev) => [...prev, item]);
      setAdminMsg("✅ Rekod baru ditambah.");
    } else {
      setData((prev) => {
        const copy = [...prev];
        copy[idx] = item;
        return copy;
      });
      setAdminMsg("✅ Rekod dikemaskini.");
    }
    setForm({ Nama: "", KP: "", ID: "" });
  }

  function handleEditStart(kp) {
    const rec = data.find((r) => normalize(r.KP) === normalize(kp));
    if (rec) setForm({ ...rec });
  }

  function handleDeleteOne(kp) {
    if (!window.confirm("Padam rekod ini?")) return;
    setData((prev) => prev.filter((r) => normalize(r.KP) !== normalize(kp)));
    setAdminMsg("🗑️ Rekod telah dipadam.");
  }

  function handleDeleteAll() {
    if (!window.confirm("Padam semua data?")) return;
    setData([]);
    setAdminMsg("🗑️ Semua data dipadam.");
  }

  // =============================================================
  //  PAPARAN: ADMIN DASHBOARD
  // =============================================================
  if (isAdminView) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-blue-700">
                Admin Dashboard — Sistem Carian ID Delima
              </h1>
              <p className="text-sm text-gray-500">
                Sekolah Kebangsaan Sungai Balai — Mod Online
              </p>
            </div>
            <div className="flex gap-2">
              {isLoggedIn ? (
                <>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-2 border rounded-md"
                  >
                    Log Keluar
                  </button>
                </>
              ) : null}
              <button
                onClick={closeAdmin}
                className="px-3 py-2 bg-gray-100 border rounded-md"
              >
                Kembali
              </button>
            </div>
          </div>

          {/* LOGIN FORM */}
          {!isLoggedIn ? (
            <form onSubmit={handleLogin} className="max-w-sm">
              <label className="block text-sm font-medium mb-2">
                Kata Laluan Admin
              </label>
              <input
                type="password"
                value={pwdInput}
                onChange={(e) => setPwdInput(e.target.value)}
                className="w-full border rounded-md p-2 mb-3"
                placeholder="Masukkan kata laluan (12345)"
              />
              {adminMsg && (
                <p className="text-sm text-red-600 mb-2">{adminMsg}</p>
              )}
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md"
              >
                Log Masuk
              </button>
            </form>
          ) : (
            <>
              {/* ADD / EDIT */}
              <div className="mb-4 p-4 border rounded-md bg-slate-50">
                <h2 className="font-semibold mb-2">Tambah / Kemaskini Rekod</h2>
                <form onSubmit={handleAddOrUpdate} className="space-y-2">
                  <input
                    type="text"
                    placeholder="Nama"
                    value={form.Nama}
                    onChange={(e) =>
                      setForm({ ...form, Nama: e.target.value })
                    }
                    className="w-full border p-2 rounded-md"
                  />
                  <input
                    type="text"
                    placeholder="KP"
                    value={form.KP}
                    onChange={(e) => setForm({ ...form, KP: e.target.value })}
                    className="w-full border p-2 rounded-md"
                  />
                  <input
                    type="text"
                    placeholder="ID Delima"
                    value={form.ID}
                    onChange={(e) => setForm({ ...form, ID: e.target.value })}
                    className="w-full border p-2 rounded-md"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-emerald-600 text-white rounded-md"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ Nama: "", KP: "", ID: "" })}
                      className="px-4 py-2 border rounded-md"
                    >
                      Kosongkan
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteAll}
                      className="px-4 py-2 bg-red-600 text-white rounded-md"
                    >
                      Padam Semua
                    </button>
                  </div>
                </form>
              </div>

              {/* SENARAI REKOD */}
              <div className="mb-4 p-4 border rounded-md bg-slate-50 max-h-96 overflow-auto">
                <h2 className="font-semibold mb-2">
                  Senarai Rekod ({data.length})
                </h2>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left border-b">
                      <th>Nama</th>
                      <th>KP</th>
                      <th>ID</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((r, i) => (
                      <tr key={i} className="border-b">
                        <td>{r.Nama}</td>
                        <td>{r.KP}</td>
                        <td>{r.ID}</td>
                        <td className="text-right">
                          <button
                            onClick={() => handleEditStart(r.KP)}
                            className="text-blue-600 text-xs mr-2 underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteOne(r.KP)}
                            className="text-red-600 text-xs underline"
                          >
                            Padam
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* TUKAR PASSWORD */}
              <div className="p-4 border rounded-md bg-slate-50">
                <h2 className="font-semibold mb-2">Tukar Kata Laluan Admin</h2>
                <form onSubmit={handleChangePassword} className="space-y-2">
                  <input
                    type="password"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="Kata laluan baru"
                    className="w-full border p-2 rounded-md"
                  />
                  <input
                    type="password"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Ulang kata laluan"
                    className="w-full border p-2 rounded-md"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md"
                  >
                    Simpan
                  </button>
                </form>
              </div>

              {adminMsg && (
                <p className="mt-3 text-sm text-gray-700">{adminMsg}</p>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // =============================================================
  //  PAPARAN: PUBLIC CARIAN KP
  // =============================================================
  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-2xl shadow-md mt-10">
      <h1 className="text-2xl font-semibold text-blue-700 text-center mb-1">
        Sistem Carian ID Delima
      </h1>
      <p className="text-sm text-gray-600 text-center mb-6">
        Sekolah Kebangsaan Sungai Balai
      </p>

      <label className="block text-sm font-medium mb-2">
        Kad Pengenalan (KP)
      </label>
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={kpInput}
          onChange={(e) => setKpInput(e.target.value)}
          placeholder="Masukkan KP tanpa ruang"
          className="flex-1 border rounded-md p-2 focus:outline-none"
        />
        <button
          onClick={handleSearch}
          className="px-4 py-2 rounded-md border bg-slate-100 hover:bg-slate-200"
        >
          Carian
        </button>
        <button
          onClick={() => {
            setKpInput("");
            setSearchResult(null);
            setSearchMsg("");
          }}
          className="px-4 py-2 rounded-md border bg-white hover:bg-gray-50"
        >
          Reset
        </button>
      </div>

      <div className="min-h-[6rem] p-4 border rounded-md bg-gray-50">
        {searchMsg && <p className="text-sm text-red-600">{searchMsg}</p>}
        {searchResult && (
          <div>
            <p className="text-sm">
              <span className="font-medium">Nama:</span> {searchResult.Nama}
            </p>
            <p className="text-sm">
              <span className="font-medium">KP:</span> {searchResult.KP}
            </p>
            <p className="text-sm">
              <span className="font-medium">ID Delima:</span> {searchResult.ID}
            </p>
          </div>
        )}
        {!searchMsg && !searchResult && (
          <p className="text-sm text-gray-500">
            Masukkan KP dan tekan butang Carian untuk lihat maklumat murid.
          </p>
        )}
      </div>

      <p className="mt-4 text-xs text-gray-500 text-center">
        Versi Online Penuh — Data Real-Time Google Sheet
      </p>

      <div className="text-center mt-4">
        <button
          onClick={openAdmin}
          className="px-4 py-2 bg-blue-600 text-white rounded-md"
        >
          Admin
        </button>
      </div>
    </div>
  );
}
