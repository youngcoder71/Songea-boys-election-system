import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getCandidates, getSession, castVote, logout, isElectionClosed, getVotes, getResults } from "../utils/storage";
import LineGraph from "../components/LineGraph";

export default function Vote() {
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [voter, setVoter] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [closed, setClosed] = useState(false);
  const [liveData, setLiveData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const s = getSession();
    if (!s) { navigate("/"); return; }
    setVoter(s); setCandidates(getCandidates()); setClosed(isElectionClosed());
    setLiveData(getResults());
    if (s.hasVoted) { const votes = getVotes(); const my = votes.find(v => v.voterId === s.admissionNo); if (my) setReceipt({ code: my.receiptCode, time: new Date(my.timestamp).toLocaleString() }); }
    const i = setInterval(() => { try { setLiveData(getResults()); setCandidates(getCandidates()); } catch(e){} }, 3000);
    return () => clearInterval(i);
  }, []);

  const handleVote = () => { if (!selected) return; const res = castVote(voter.admissionNo, selected); if (res.success) setReceipt({ code: res.receiptCode, time: new Date().toLocaleString() }); else alert(res.msg); };

  if (!voter) return <div className="p-10 text-center">Loading ballot...</div>;

  if (receipt) {
    return (
      <div className="min-h-screen bg-slate-100 p-4 flex items-center justify-center">
        <div className="bg-white w-full max-w-[560px] rounded-[24px] overflow-hidden shadow-2xl">
          <div className="bg-green-700 text-white p-6 text-center"><span className="text-5xl">✅</span><h1 className="font-black text-xl mt-2">VOTE CAST SUCCESSFULLY</h1><p className="text-green-200 text-xs mt-1">Thank you for participating in democracy</p></div>
          <div className="p-6">
            <div className="text-center border-b border-dashed pb-4"><p className="text-[10px] tracking-widest font-black text-slate-400">OFFICIAL VOTING RECEIPT</p><p className="font-black text-blue-900 mt-1">SONGEA BOYS' SECONDARY SCHOOL</p><p className="text-[11px] text-slate-500">Head Prefect Election • 2026</p></div>
            <div className="space-y-2 text-sm mt-4"><div className="flex justify-between"><span className="text-slate-500">Voter:</span><b>{voter.name}</b></div><div className="flex justify-between"><span className="text-slate-500">Admission:</span><b>{voter.admissionNo}</b></div><div className="flex justify-between"><span className="text-slate-500">Time:</span><b className="text-xs">{receipt.time}</b></div><div className="flex justify-between"><span className="text-slate-500">Status:</span><span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-black">COUNTED ✓</span></div></div>
            <div className="bg-slate-100 rounded-2xl p-4 text-center mt-4"><p className="text-[10px] tracking-widest text-slate-500 font-bold">RECEIPT CODE</p><p className="font-black text-2xl tracking-widest text-blue-900 mt-1">{receipt.code}</p><p className="text-[11px] text-slate-500 mt-1">Keep this code. It proves you voted, without revealing who you voted for.</p></div>
            {liveData && <div className="mt-4"><LineGraph results={liveData.results} totalVotes={liveData.totalVotes} /></div>}
            <div className="grid sm:grid-cols-2 gap-2 mt-4"><button onClick={() => { logout(); navigate("/"); }} className="bg-blue-900 text-white py-3.5 rounded-xl font-bold">Done - Logout</button><button onClick={() => navigate("/results")} className="bg-white border py-3.5 rounded-xl font-bold text-sm">View Full Results →</button></div>
          </div>
        </div>
      </div>
    );
  }

  if (closed) return <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4"><div className="bg-white p-8 rounded-3xl text-center max-w-sm"><span className="text-5xl">🔒</span><h1 className="font-black text-xl mt-3">Election Closed</h1><p className="text-slate-500 text-sm mt-2">Voting has ended. Results are final.</p><button onClick={() => navigate("/results")} className="bg-blue-900 text-white px-6 py-3 rounded-xl font-bold mt-4">View Results</button></div></div>;

  const selCand = candidates.find(c => c.id === selected);

  return (
    <div className="min-h-screen bg-slate-200 pb-28 lg:pb-10">
      <div className="bg-blue-900 text-white sticky top-0 z-20 shadow">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-11 h-11 bg-yellow-400 rounded-full flex items-center justify-center text-blue-900 font-black text-lg shrink-0">{voter.name[0]}</div>
          <div className="flex-1 min-w-0"><p className="font-bold truncate">{voter.name}</p><p className="text-[11px] text-blue-200 truncate">{voter.admissionNo} • {voter.className || "Student"} • Polling: Main Hall</p></div>
          <span className="hidden md:inline bg-white/20 px-3 py-1.5 rounded-full text-xs font-bold">🗳️ SECRET</span>
          <button onClick={() => { logout(); navigate("/"); }} className="bg-white/20 px-3 py-1.5 rounded-lg text-xs font-bold shrink-0">Logout</button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4 grid lg:grid-cols-3 gap-4 items-start">
        {/* LEFT - Ballot + Graph */}
        <div className="lg:col-span-2 space-y-4">
          {/* Line Graph - Visible while voting */}
          {liveData && <LineGraph results={liveData.results} totalVotes={liveData.totalVotes} />}

          <div className="bg-white rounded-[20px] shadow overflow-hidden">
            <div className="text-center pt-5 px-4"><p className="text-[10px] tracking-[0.3em] font-black text-slate-400">OFFICIAL BALLOT PAPER</p><h1 className="font-black text-xl lg:text-2xl text-blue-900 mt-1">HEAD PREFECT ELECTION 2026</h1><p className="text-xs text-slate-500">Songea Boys' Secondary School • Mark ONE candidate only</p></div>
            <div className="flex justify-center gap-4 mt-3 text-[11px] font-bold text-slate-600 border-y py-2 bg-slate-50"><span>🗳️ SECRET</span><span>•</span><span>1 VOTE ONLY</span><span>•</span><span>{candidates.length} CANDIDATES</span></div>
            <div className="p-4 grid sm:grid-cols-2 gap-3">
              {candidates.map((c, idx) => {
                const isSel = selected === c.id;
                return (
                  <button key={c.id} onClick={() => setSelected(c.id)} className={`text-left rounded-2xl border-2 p-3 flex items-center gap-3 transition ${isSel ? "border-blue-900 bg-blue-50 shadow-md scale-[1.01]" : "border-slate-200 bg-white hover:border-blue-300"}`}>
                    <div className="text-center shrink-0"><p className="text-[10px] font-black text-slate-400">No. {idx+1}</p><div className={`w-7 h-7 mx-auto mt-1 rounded-full border-2 flex items-center justify-center font-black text-sm ${isSel ? "bg-blue-900 border-blue-900 text-white" : "border-slate-300 text-transparent"}`}>✓</div></div>
                    <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl bg-slate-100 flex items-center justify-center text-2xl lg:text-3xl shrink-0 overflow-hidden">{c.photo ? <img src={c.photo} className="w-full h-full object-cover" /> : c.symbol}</div>
                    <div className="flex-1 min-w-0"><p className="font-black text-[14px] leading-tight truncate">{c.name}</p><p className="text-xs text-slate-500 truncate">{c.party} • {c.className || ""}</p><p className="text-[11px] text-blue-700 font-bold mt-0.5 truncate">"{c.slogan || "Vote for Change"}"</p></div>
                  </button>
                );
              })}
            </div>
            <div className="p-4 pt-0 lg:hidden"><button disabled={!selected} onClick={() => setShowConfirm(true)} className={`w-full py-4 rounded-2xl font-black text-white ${selected ? "bg-green-600 shadow-lg" : "bg-slate-300"}`}>{selected ? `CAST VOTE FOR ${selCand?.name?.toUpperCase()} →` : "SELECT A CANDIDATE ABOVE"}</button></div>
          </div>
        </div>

        {/* RIGHT - Sticky Summary */}
        <div className="lg:sticky lg:top-[76px] space-y-3">
          <div className="bg-white rounded-[20px] shadow p-5">
            <h2 className="font-black text-blue-900">Your Selection</h2>
            {selCand ? <div className="flex items-center gap-3 mt-3"><span className="text-4xl">{selCand.symbol}</span><div className="min-w-0"><p className="font-black leading-tight truncate">{selCand.name}</p><p className="text-xs text-slate-500">{selCand.party} • {selCand.slogan}</p></div></div> : <p className="text-sm text-slate-500 mt-3">No candidate selected yet. Tap a candidate on the ballot to select.</p>}
            <button disabled={!selected} onClick={() => setShowConfirm(true)} className={`w-full py-4 rounded-2xl font-black text-white mt-4 hidden lg:block ${selected ? "bg-green-600 shadow-lg" : "bg-slate-300"}`}>{selected ? "CAST VOTE →" : "SELECT A CANDIDATE"}</button>
            <p className="text-center text-[11px] text-slate-400 mt-2 hidden lg:block">Once cast, your vote cannot be changed.</p>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex gap-2 text-xs text-slate-600"><span>ℹ️</span><span><b>How to vote:</b> Tap a candidate. Circle turns blue with ✓. Then tap Cast Vote and confirm.</span></div>
          <div className="hidden lg:block bg-blue-900 text-white rounded-2xl p-4 text-xs leading-relaxed"><b>🔒 Your vote is secret.</b><br/>No one - not even admin - can see who you voted for.</div>
        </div>
      </div>

      {/* Phone Sticky Bottom */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t shadow-[0_-4px_20px_rgba(0,0,0,0.1)] p-3 z-20">
        <div className="flex items-center gap-3 max-w-2xl mx-auto"><div className="flex-1 min-w-0"><p className="text-[11px] text-slate-500 font-bold">SELECTED:</p><p className="font-black truncate text-sm">{selCand ? `${selCand.symbol} ${selCand.name}` : "None yet"}</p></div><button disabled={!selected} onClick={() => setShowConfirm(true)} className={`px-6 py-3.5 rounded-xl font-black text-white whitespace-nowrap ${selected ? "bg-green-600" : "bg-slate-300"}`}>CAST VOTE →</button></div>
      </div>

      {showConfirm && selCand && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[24px] p-6 shadow-2xl">
            <div className="text-center"><span className="text-5xl">{selCand.symbol}</span><h2 className="font-black text-xl mt-2">Confirm Your Vote?</h2><p className="text-sm text-slate-500 mt-1">You are voting for:</p><p className="font-black text-lg text-blue-900 mt-1">{selCand.name}</p><p className="text-xs text-slate-500">{selCand.party} • {selCand.slogan}</p></div>
            <div className="bg-red-50 text-red-700 text-xs font-bold p-3 rounded-xl mt-4 text-center">⚠️ This action is FINAL. You cannot change or vote again.</div>
            <button onClick={handleVote} className="w-full bg-green-600 text-white py-4 rounded-2xl font-black mt-4">✅ YES, CAST MY VOTE</button>
            <button onClick={() => setShowConfirm(false)} className="w-full bg-slate-100 py-3.5 rounded-2xl font-bold mt-2">Go Back & Change</button>
          </div>
        </div>
      )}
    </div>
  );
}
