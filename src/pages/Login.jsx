import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginVoter, initData } from "../utils/storage";
import SchoolHeader from "../components/SchoolHeader";

export default function Login() {
  const [admissionNo, setAdmissionNo] = useState("");
  const [dob, setDob] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = () => {
    initData();
    if (!admissionNo || !dob) { setError("Please fill both fields."); return; }
    const voter = loginVoter(admissionNo, dob);
    if (!voter) { setError("Invalid credentials. Check Admission No. and Date of Birth."); return; }
    if (voter.isAdmin) navigate("/admin");
    else navigate("/vote");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-xl p-6">
        <SchoolHeader subtitle="Student Election Portal 2026" />
        
        <div className="bg-blue-900 text-white rounded-2xl p-4 mt-5 text-center">
          <p className="font-bold">🗳️ SCHOOL PREFECT ELECTION</p>
          <p className="text-blue-200 text-xs mt-1">Official Voting System • One Student, One Vote • Secret Ballot</p>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded-xl mt-4 text-sm font-bold">{error}</div>}

        <label className="block text-xs font-bold text-slate-600 mt-5">ADMISSION NUMBER</label>
        <input value={admissionNo} onChange={e => setAdmissionNo(e.target.value)} placeholder="e.g. SB/2023/001" className="w-full border-2 border-slate-200 rounded-xl p-3 mt-1 font-bold uppercase" />

        <label className="block text-xs font-bold text-slate-600 mt-4">DATE OF BIRTH</label>
        <input type="date" value={dob} onChange={e => setDob(e.target.value)} className="w-full border-2 border-slate-200 rounded-xl p-3 mt-1 font-bold" />

        <button onClick={handleLogin} className="w-full bg-blue-900 text-white py-4 rounded-2xl font-bold mt-5">ENTER VOTING BOOTH →</button>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mt-4 text-[11px] text-slate-600 leading-relaxed">
          <b>Demo Accounts:</b><br/>
          Baraka: SB/2023/001 • 2008-05-12<br/>
          Juma: SB/2023/045 • 2008-09-03<br/>
          Admin: ADMIN001 • 2000-01-01
        </div>

        <p className="text-center text-[10px] text-slate-400 mt-4">© 2026 Songea Boys' Secondary School • Election Committee<br/>Ruvuma Region, Tanzania</p>
      </div>
    </div>
  );
}
