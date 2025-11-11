import React, { useEffect, useState } from "react";

const LOCAL_PASSWORD_KEY = "delima_admin_pwd";
const LOCAL_DATA_KEY = "delima_data";

function parseCSV(text) {
  const rows = [];
  let cur = "";
  let row = [];
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const nxt = text[i + 1];
    if (ch === '"') {
      if (inQuotes && nxt === '"') {
        cur += '"';
        i++;
      } else inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      row.push(cur);
      cur = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (cur !== "" || row.length > 0) {
        row.push(cur);
        rows.push(row);
        row = [];
        cur = "";
      }
      if (ch === "\r" && nxt === "\n") i++;
    } else cur += ch;
  }
  if (cur !== "" || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

function downloadCSV(filename, rows) {
  const header = ["Nama", "KP", "ID"];
  const lines = [header.join(",")];
  rows.forEach((r) => {
    const escape = (v) => {
      if (v == null) return "";
      const s = String(v);
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return '"' + s.replace(/"/g, '""') + '"';
      }
      return s;
    };
    lines.push([escape(r.Nama), escape(r.KP), escape(r.ID)].join(","));
  });
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  URL.revokeObjectURL(url);
  a.remove();
}

export default function SistemCarianIDDelima() {
  const [data, setData] = useState([]);
  const [kpInput, setKpInput] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searchMsg, setSearchMsg] = useState("");

  const [isAdminView, setIsAdminView] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [pwdInput, setPwdInput] = useState("");
  const [adminMsg, setAdminMsg] = useState("");

  const [uploadPreview, setUploadPreview] = useState([]);
  const [form, setForm] = useState({ Nama: "", KP: "", ID: "" });
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");

  useEffect(() => {
    const storedPwd = localStorage.getItem(LOCAL_PASSWORD_KEY);
    if (!storedPwd) localStorage.setItem(LOCAL_PASSWORD_KEY, "12345");
    const saved = localStorage.getItem(LOCAL_DATA_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed parse saved data", e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(data));
  }, [data]);

  const normalize = (s) => String(s || "").replace(/\s+/g, "").toLowerCase();

  function handleSearch() {
    const key = normalize(kpInput);
    if (!key) {
      setSearchMsg("Sila masukkan nombor KP");
      setSearchResult(null);
      return;
    }
    const found = data.find((r) => normalize(r.KP) === key);
    if (found) {
      setSearchResult(found);
      setSearchMsg("");
    } else {
      setSearchResult(null);
      setSearchMsg("Rekod tidak dijumpai");
    }
  }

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
    e.preventDefault();
    const stored = localStorage.getItem(LOCAL_PASSWORD_KEY) || "12345";
    if (pwdInput === stored) {
      setIsLoggedIn(true);
      setAdminMsg("");
    } else setAdminMsg("Kata laluan salah");
  }

  function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const rows = parseCSV(evt.target.result);
      const header = rows[0];
      const list = rows.slice(1).map((r) => ({
        Nama: r[0],
        KP: r[1],
        ID: r[2],
      }));
      setUploadPreview(list.slice(0, 10));
      setData(list);
      setAdminMsg("CSV dimuat naik dengan berjaya");
    };
    reader.readAsText(file);
  }

  function handleAddOrUpdate(e) {
    e.preventDefault();
    if (!form.Nama || !form.KP || !form.ID) {
      setAdminMsg("Sila isi semua medan");
      return;
    }
    setData((prev) => [...prev, form]);
    setForm({ Nama: "", KP: "", ID: "" });
    setAdminMsg("Rekod baru ditambah");
  }

  function handleDeleteOne(kp) {
    if (!confirm("Padam rekod ini?")) return;
    setData((prev) => prev.filter((r) => normalize(r.KP) !== normalize(kp)));
  }

  function handleDeleteAll() {
    if (!confirm("Padam semua data?")) return;
    setData([]);
  }

  function handleChangePassword(e) {
    e.preventDefault();
    if (!newPwd) {
      setAdminMsg("Sila masukkan kata laluan baru");
      return;
    }
    if (newPwd !== confirmPwd) {
      setAdminMsg("Kata laluan tidak sepadan");
      return;
    }
    localStorage.setItem(LOCAL_PASSWORD_KEY, newPwd);
    setNewPwd("");
    setConfirmPwd("");
    setAdminMsg("Kata laluan dikemaskini");
  }

  if (isAdminView) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-semibold">
              Admin — Sistem Carian ID Delima
            </h1>
            <button
              onClick={closeAdmin}
              className="px-3 py-2 border rounded-md text-sm"
            >
              Kembali
            </button>
          </div>
          {!isLoggedIn ? (
            <form onSubmit={handleLogin}>
              <label className="block text-sm mb-2">Kata Laluan</label>
              <input
                type="password"
                value={pwdInput}
                onChange={(e) => setPwdInput(e.target.value)}
                className="border p-2 rounded-md w-full mb-2"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md"
              >
                Log Masuk
              </button>
              {adminMsg && <p className="text-red-600 mt-2">{adminMsg}</p>}
            </form>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="font-medium mb-2">Muat Naik CSV</h2>
                <input type="file" accept=".csv" onChange={handleFileUpload} />
                <button
                  onClick={() => downloadCSV("data_delima.csv", data)}
                  className="ml-2 px-3 py-2 border rounded-md"
                >
                  Eksport CSV
                </button>
              </div>

              <div>
                <h2 className="font-medium mb-2">Tambah Rekod</h2>
                <form
                  onSubmit={handleAddOrUpdate}
                  className="grid grid-cols-3 gap-2"
                >
                  <input
                    type="text"
                    placeholder="Nama"
                    value={form.Nama}
                    onChange={(e) =>
                      setForm({ ...form, Nama: e.target.value })
                    }
                    className="border p-2 rounded-md"
                  />
                  <input
                    type="text"
                    placeholder="KP"
                    value={form.KP}
                    onChange={(e) => setForm({ ...form, KP: e.target.value })}
                    className="border p-2 rounded-md"
                  />
                  <input
                    type="text"
                    placeholder="ID"
                    value={form.ID}
                    onChange={(e) => setForm({ ...form, ID: e.target.value })}
                    className="border p-2 rounded-md"
                  />
                  <button
                    type="submit"
                    className="col-span-3 bg-emerald-600 text-white px-4 py-2 rounded-md"
                  >
                    Simpan
                  </button>
                </form>
              </div>

              <div>
                <h2 className="font-medium mb-2">
                  Senarai Rekod ({data.length})
                </h2>
                <table className="w-full text-sm border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th>Nama</th>
                      <th>KP</th>
                      <th>ID</th>
                      <th>Tindakan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((r, i) => (
                      <tr key={i} className="border-t">
                        <td>{r.Nama}</td>
                        <td>{r.KP}</td>
                        <td>{r.ID}</td>
                        <td>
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
                <button
                  onClick={handleDeleteAll}
                  className="mt-3 px-3 py-2 bg-red-600 text-white rounded-md"
                >
                  Padam Semua
                </button>
              </div>

              <div>
                <h2 className="font-medium mb-2">Tukar Kata Laluan</h2>
                <form onSubmit={handleChangePassword} className="space-y-2">
                  <input
                    type="password"
                    placeholder="Kata laluan baru"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    className="border p-2 rounded-md w-full"
                  />
                  <input
                    type="password"
                    placeholder="Ulang kata laluan"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    className="border p-2 rounded-md w-full"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 text-white rounded-md"
                  >
                    Simpan
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // === PUBLIC VIEW ===
  return (
    <div className="max-w-xl mx-auto mt-20 bg-white rounded-2xl shadow p-6">
      <div className="flex justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold">Sistem Carian ID Delima</h1>
          <p className="text-sm text-gray-600">
            Sekolah Kebangsaan Sungai Balai
          </p>
        </div>
        <button
          onClick={openAdmin}
          className="px-3 py-2 bg-blue-600 text-white rounded-md"
        >
          Admin
        </button>
      </div>

      <label className="block text-sm font-medium mb-2">
        Kad Pengenalan (KP)
      </label>
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={kpInput}
          onChange={(e) => setKpInput(e.target.value)}
          placeholder="Masukkan KP tanpa ruang"
          className="flex-1 border rounded-md p-2"
        />
        <button
          onClick={handleSearch}
          className="px-4 py-2 border rounded-md bg-gray-100"
        >
          Carian
        </button>
        <button
          onClick={() => {
            setKpInput("");
            setSearchResult(null);
            setSearchMsg("");
          }}
          className="px-4 py-2 border rounded-md"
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
      </div>
    </div>
  );
}
