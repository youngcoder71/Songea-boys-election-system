import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setSession } from "../utils/storage";
export default function AdminLogin() {
  const [u, setU] = useState(""); const [p, setP] = useState(""); const [err, setErr] = useState("");
  const navigate = useNavigate();
  const login = (e) => {
    e.preventDefault();
    if (u.trim().toLowerCase() === "admin" && p === "admin123") {
      const s = { isAdmin: true, name: "Admin", admissionNo: "ADMIN001" };
      setSession(s); localStorage.setItem("sb_admin", "true"); localStorage.setItem("isAdmin", "true");
      navigate("/admin");
    } else setErr("❌ Wrong username or password. Try admin / admin123");
  };
  return (
    <div className="min-h-screen bg-blue-900 flex items-center justify-center p-4">
      <form onSubmit={login} className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl">
        <div className="text-center"><div className="w-14 h-14 bg-yellow-400 rounded-2xl mx-auto flex items-center justify-center text-2xl">🛡️</div><h1 className="font-black text-xl text-blue-900 mt-3">Admin Login</h1><p className="text-xs text-slate-500">Songea Boys' Election 2026</p></div>
        {err && <p className="bg-red-50 text-red-600 text-xs font-bold p-3 rounded-xl mt-4">{err}</p>}
        <label className="block text-xs font-bold mt-4">USERNAME</label><input value={u} onChange={e=>setU(e.target.value)} placeholder="admin" className="w-full border rounded-xl p-3 mt-1" />
        <label className="block text-xs font-bold mt-3">PASSWORD</label><input type="password" value={p} onChange={e=>setP(e.target.value)} placeholder="admin123" className="w-full border rounded-xl p-3 mt-1" />
        <button className="w-full bg-blue-900 text-white py-3.5 rounded-xl font-bold mt-5">Login →</button>
        <p className="text-center text-[11px] text-slate-400 mt-3">Demo: admin / admin123</p>
      </form>
    </div>
  );
}
