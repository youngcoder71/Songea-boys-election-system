import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getSession, getCandidates, castVote, logout, isElectionClosed } from "../utils/storage";

export default function Vote() {
  const [voter, setVoter] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate("/"); return; }
    if (s.isAdmin) { navigate("/admin"); return; }
    setVoter(s);
    setCandidates(getCandidates());
    const last = localStorage.getItem("songea_last_receipt_V2");
    if (last) {
      try { const r = JSON.parse(last); if (r.admissionNo === s.admissionNo) setReceipt(r); } catch(e){}
    }
  }, []);

  if (!voter) return <div className="p-10 text-center">Loading...</div>;

  if (receipt) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow p-6 max-w-md w-full text-center">
          <div className="text-5xl">✅</div>
          <h1 className="text-xl font-bold mt-2">Vote Cast Successfully!</h1>
          <p className="text-slate-500 text-sm mt-1">Thank you, {voter.name}. Your vote is secret.</p>
          <div className="bg-slate-100 rounded-xl p-4 mt-4 text-left text-sm space-y-1">
            <p><b>Receipt:</b> {receipt.id}</p>
            <p><b>Voter:</b> {receipt.voterName} ({receipt.admissionNo})</p>
            <p><b>Voted For:</b> {receipt.candidateName} - {receipt.position}</p>
            <p><b>Time:</b> {receipt.time}</p>
          </div>
          <p className="text-xs text-slate-400 mt-3">Screenshot this receipt as proof. We do NOT show who you voted for to anyone else.</p>
          <button onClick={() => navigate("/results")} className="w-full bg-blue-900 text-white py-3 rounded-xl font-bold mt-4">View Results</button>
          <button onClick={() => { logout(); navigate("/"); }} className="w-full bg-white border py-3 rounded-xl font-bold mt-2">Logout</button>
        </div>
      </div>
    );
  }

  if (isElectionClosed()) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-100">
        <div className="bg-white rounded-2xl p-6 text-center max-w-md w-full">
          <h1 className="font-bold text-xl">🔒 Election Closed</h1>
          <p className="text-slate-500 mt-2">Voting has ended. Thank you for participating.</p>
          <button onClick={() => navigate("/results")} className="w-full bg-blue-900 text-white py-3 rounded-xl font-bold mt-4">View Results</button>
        </div>
      </div>
    );
  }

  const presidents = candidates.filter(c => c.position === "President");
  const vps = candidates.filter(c => c.position === "Vice President");

  const handleVote = () => {
    if (!selected) { setMsg("Please select a President first."); return; }
    const res = castVote(voter.admissionNo, selected);
    if (!res.success) { setMsg(res.msg); return; }
    setReceipt(res.receipt);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-blue-900 text-white rounded-2xl p-5">
          <h1 className="font-bold text-lg">Welcome, {voter.name} 👋</h1>
          <p className="text-blue-200 text-sm">{voter.admissionNo} • {voter.className}</p>
          <p className="text-xs mt-2">Vote for President. One person, one vote. Secret ballot.</p>
        </div>

        {msg && <div className="bg-red-100 text-red-700 p-3 rounded-xl mt-3 text-sm font-bold">{msg}</div>}

        <h2 className="font-bold mt-5 mb-2">🧑‍💼 President - Choose 1</h2>
        <div className="space-y-3">
          {presidents.map(c => (
            <div key={c.id} onClick={() => setSelected(c.id)} className={`bg-white p-4 rounded-2xl shadow cursor-pointer border-4 ${selected === c.id ? "border-blue-900" : "border-transparent"}`}>
              <div className="flex justify-between items-center">
                <div className="flex gap-3 items-center"><span className="text-4xl">{c.symbol}</span><div><p className="font-bold text-lg">{c.name}</p><p className="text-sm text-slate-500">{c.party} • {c.className}</p><p className="text-sm mt-1">{c.manifesto}</p></div></div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${selected === c.id ? "bg-blue-900 border-blue-900 text-white" : "border-slate-300"}`}>{selected === c.id ? "✓" : ""}</div>
              </div>
            </div>
          ))}
        </div>

        <h2 className="font-bold mt-5 mb-2">Vice President (Info Only)</h2>
        <div className="space-y-2">
          {vps.map(c => (
            <div key={c.id} className="bg-white p-3 rounded-xl flex justify-between text-sm shadow"><span>{c.symbol} {c.name} - {c.party}</span><span className="text-slate-500">{c.className}</span></div>
          ))}
        </div>

        <button onClick={handleVote} className="w-full bg-blue-900 text-white py-4 rounded-2xl font-bold mt-5 text-lg">CAST MY VOTE 🗳️</button>
        <div className="flex gap-2 mt-2">
          <button onClick={() => navigate("/results")} className="flex-1 bg-white py-3 rounded-xl font-bold">Results</button>
          <button onClick={() => { logout(); navigate("/"); }} className="flex-1 bg-white py-3 rounded-xl font-bold">Logout</button>
        </div>
      </div>
    </div>
  );
}
