import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginVoter, initData, getVoters } from "../utils/storage";

export default function Login() {
  const [adm, setAdm] = useState("");
  const [dob, setDob] = useState("");
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  useEffect(() => { initData(); }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    setErr("");
    const a = adm.trim().toUpperCase();
    const d = dob.trim();
    // Debug - check in console what voters exist
    console.log("Trying:", a, d, "Voters:", getVoters());
    if (!a || !d) { setErr("Fill Admission + DOB"); return; }
    const voter = loginVoter(a, d);
    if (!voter) {
      setErr(`❌ Login failed for ${a} / ${d}. Check Admission (SB/2024/001) and DOB (2008-09-03). Voters in system: ${getVoters().length}`);
      return;
    }
    navigate("/vote");
  };

  return (
    <div className="min-h-screen bg-blue-900 flex items-center justify-center p-4">
      <form onSubmit={handleLogin} className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl">
        <div className="text-center"><div className="w-14 h-14 bg-yellow-400 rounded-2xl mx-auto flex items-center justify-center text-2xl">🗳️</div><h1 className="font-black text-xl text-blue-900 mt-3">Songea Boys' Election</h1><p className="text-xs text-slate-500">Voter Login</p></div>
        {err && <p className="bg-red-50 text-red-600 text-xs font-bold p-3 rounded-xl mt-4">{err}</p>}
        <label className="block text-xs font-bold mt-4">ADMISSION NUMBER</label>
        <input value={adm} onChange={e => setAdm(e.target.value)} placeholder="SB/2024/001" className="w-full border rounded-xl p-3 mt-1 uppercase font-bold" />
        <label className="block text-xs font-bold mt-3">DATE OF BIRTH</label>
        <input type="date" value={dob} onChange={e => setDob(e.target.value)} className="w-full border rounded-xl p-3 mt-1" />
        <button className="w-full bg-blue-900 text-white py-3.5 rounded-xl font-bold mt-5">Login to Vote →</button>
        <div className="bg-slate-50 rounded-xl p-3 mt-4 text-[11px] text-slate-600 leading-relaxed">
          <b>Demo:</b><br />SB/2024/001 • 2008-09-03<br />SB/2024/002 • 2009-01-15<br />
          <button type="button" onClick={() => { setAdm("SB/2024/001"); setDob("2008-09-03"); }} className="text-blue-700 font-bold underline mt-1">Tap to fill demo 1</button>
        </div>
        <button type="button" onClick={() => navigate("/admin-login")} className="w-full text-center text-xs text-slate-500 mt-3 underline">Admin Login →</button>
      </form>
    </div>
  );
}
