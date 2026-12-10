import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getSession, getCandidates, castVote, hasVoted, logout, isElectionClosed } from "../utils/storage";

export default function Vote() {
  const [session, setSession] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [voted, setVoted] = useState(false);
  const [votedFor, setVotedFor] = useState(null);
  const [showSpeech, setShowSpeech] = useState(null);
  const [closed, setClosed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const s = getSession();
    if (!s || s.isAdmin) { navigate("/"); return; }
    setSession(s);
    setCandidates(getCandidates());
    setClosed(isElectionClosed());
    if (hasVoted(s.admissionNo)) {
      setVoted(true);
      const v = getCandidates().find(c => c.id === s.votedFor) || null;
      setVotedFor(v);
    }
  }, []);

  const handleVoteClick = () => {
    if (!selected) return;
    if (closed) return;
    setShowConfirm(true);
  };

  const confirmVote = () => {
    const c = candidates.find(x => x.id === selected);
    castVote(session.admissionNo, selected);
    setVotedFor(c);
    setVoted(true);
    setShowConfirm(false);
  };

  if (!session) return <div className="p-10 text-center">Loading...</div>;

  // --- AFTER VOTING: ONLY MESSAGE, NO RESULTS ---
  if (voted) {
    return (
      <div className="min-h-screen bg-blue-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full mx-auto flex items-center justify-center text-4xl">✅</div>
          <h1 className="font-black text-2xl text-blue-900 mt-4">Your Vote is Recorded!</h1>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">Thank you, <b>{session.name}</b>.<br />Your vote has been counted securely.<br />One student, one vote.</p>
          {votedFor && (
            <div className="bg-slate-50 rounded-2xl p-4 mt-4 flex items-center gap-3 text-left">
              {votedFor.image ? <img src={votedFor.image} className="w-12 h-12 rounded-full object-cover" /> : <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-xl">👤</div>}
              <div><p className="text-[10px] font-bold text-slate-400 tracking-widest">YOU VOTED FOR</p><p className="font-black text-sm">{votedFor.name}</p><p className="text-xs text-slate-500">{votedFor.form} • Ballot No. {String(votedFor.number || 1).padStart(2,"0")}</p></div>
            </div>
          )}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mt-4 text-xs text-amber-800 leading-relaxed">
            🔒 <b>Results are secret</b> until the Election Officer closes the polls.<br />Please wait for the official announcement.
          </div>
          <p className="text-[11px] text-slate-400 mt-4">Songea Boys' Secondary School • Head Prefect Election 2026<br />Your vote is anonymous. No one can see who you voted for.</p>
          <button onClick={() => { logout(); navigate("/"); }} className="w-full bg-blue-900 text-white py-3.5 rounded-xl font-bold mt-5">Logout →</button>
        </div>
      </div>
    );
  }

  // --- ELECTION CLOSED BEFORE VOTING ---
  if (closed) {
    return (
      <div className="min-h-screen bg-blue-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 w-full max-w-md text-center shadow-2xl">
          <div className="text-5xl">🔒</div>
          <h1 className="font-black text-xl text-blue-900 mt-3">Polls Are Closed</h1>
          <p className="text-sm text-slate-500 mt-2">Hello {session.name}, voting has ended.<br />Results will be announced by the Election Officer.</p>
          <button onClick={() => { logout(); navigate("/"); }} className="w-full bg-blue-900 text-white py-3 rounded-xl font-bold mt-5">Logout</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header - NO Results link */}
      <header className="bg-blue-900 text-white sticky top-0 z-10 shadow">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center text-xl">🗳️</div>
          <div className="flex-1 min-w-0"><h1 className="font-black leading-tight truncate">Head Prefect Election 2026</h1><p className="text-[11px] text-blue-200 truncate">Hello, {session.name} • {session.form || session.className} • {session.admissionNo}</p></div>
          <button onClick={() => { logout(); navigate("/"); }} className="bg-white/10 px-3 py-2 rounded-lg text-xs font-bold">Logout</button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto p-4 pb-28">
        <div className="bg-white rounded-2xl p-4 shadow border flex items-start gap-3">
          <span className="text-2xl">📢</span>
          <div><p className="font-black text-sm text-blue-900">Choose ONE candidate</p><p className="text-xs text-slate-500 mt-0.5">Tap a candidate to read their speech. Your vote is secret and cannot be changed.</p></div>
        </div>

        {candidates.length === 0 && (
          <div className="bg-white rounded-2xl p-8 text-center mt-4 shadow border"><p className="text-4xl">⏳</p><p className="font-black mt-2">Ballot Not Ready Yet</p><p className="text-xs text-slate-500 mt-1">Election Officer is still setting candidates. Please check back later.</p></div>
        )}

        <div className="space-y-3 mt-4">
          {candidates.map((c, idx) => {
            const isSel = selected === c.id;
            return (
              <div key={c.id} onClick={() => setSelected(c.id)} className={`bg-white rounded-2xl p-4 shadow border-2 cursor-pointer transition ${isSel ? "border-blue-900 ring-2 ring-blue-100" : "border-transparent"}`}>
                <div className="flex gap-3">
                  <div className="relative shrink-0">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center">{c.image ? <img src={c.image} className="w-full h-full object-cover" /> : <span className="text-3xl">👤</span>}</div>
                    <span className="absolute -top-2 -left-2 bg-blue-900 text-white text-[10px] font-black px-2 py-0.5 rounded-full border-2 border-white">No. {String(c.number || idx+1).padStart(2,"0")}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2"><div><p className="font-black text-base leading-tight">{c.name}</p><p className="text-xs text-slate-500">{c.form} • Head Prefect Candidate</p></div><div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${isSel ? "bg-blue-900 border-blue-900 text-white" : "border-slate-300"}`}>{isSel && <span className="text-xs">✓</span>}</div></div>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-1.5 italic">"{c.speech}"</p>
                    <button onClick={(e) => { e.stopPropagation(); setShowSpeech(c); }} className="text-blue-700 text-xs font-bold mt-1.5 underline">Read Full Speech →</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Vote Bar - No Results */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-[0_-4px_20px_rgba(0,0,0,0.08)] p-4 z-20">
        <div className="max-w-3xl mx-auto">
          <button onClick={handleVoteClick} disabled={!selected} className={`w-full py-4 rounded-2xl font-black text-base ${selected ? "bg-blue-900 text-white shadow-lg" : "bg-slate-200 text-slate-400"}`}>{selected ? `Vote for ${candidates.find(c=>c.id===selected)?.name} →` : "Select a Candidate to Vote"}</button>
          <p className="text-center text-[11px] text-slate-400 mt-2">🔒 Secret ballot • One vote • Cannot be changed</p>
        </div>
      </div>

      {/* Confirm Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowConfirm(false)}></div>
          <div className="relative bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6">
            <h3 className="font-black text-lg text-center">Confirm Your Vote?</h3>
            <p className="text-xs text-slate-500 text-center mt-1">This cannot be changed after you submit.</p>
            {candidates.find(c=>c.id===selected) && (
              <div className="flex items-center gap-3 bg-slate-50 rounded-2xl p-3 mt-4">
                <img src={candidates.find(c=>c.id===selected).image} className="w-14 h-14 rounded-xl object-cover bg-slate-200" />
                <div><p className="font-black">{candidates.find(c=>c.id===selected).name}</p><p className="text-xs text-slate-500">{candidates.find(c=>c.id===selected).form} • Ballot No. {String(candidates.find(c=>c.id===selected).number || 1).padStart(2,"0")}</p></div>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 mt-5"><button onClick={() => setShowConfirm(false)} className="bg-slate-100 py-3.5 rounded-xl font-bold">Cancel</button><button onClick={confirmVote} className="bg-green-600 text-white py-3.5 rounded-xl font-black">✅ Yes, Submit Vote</button></div>
          </div>
        </div>
      )}

      {/* Speech Modal */}
      {showSpeech && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setShowSpeech(null)}>
          <div className="absolute inset-0 bg-black/60"></div>
          <div className="relative bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {showSpeech.image && <img src={showSpeech.image} className="w-full h-64 object-cover" />}
            <div className="p-5"><div className="flex justify-between items-start"><div><span className="bg-blue-900 text-white text-xs font-black px-2.5 py-1 rounded-full">BALLOT No. {String(showSpeech.number || 1).padStart(2,"0")}</span><h3 className="font-black text-xl mt-2">{showSpeech.name}</h3><p className="text-xs text-slate-500">{showSpeech.form} • Head Prefect Candidate</p></div><button onClick={() => setShowSpeech(null)} className="w-8 h-8 bg-slate-100 rounded-full font-bold">✕</button></div><p className="text-xs font-bold text-slate-500 mt-4">🗣️ SPEECH</p><p className="text-sm text-slate-700 leading-relaxed mt-1 bg-slate-50 p-3 rounded-xl italic">"{showSpeech.speech}"</p><button onClick={() => { setSelected(showSpeech.id); setShowSpeech(null); }} className="w-full bg-blue-900 text-white py-3.5 rounded-xl font-bold mt-4">Select {showSpeech.name} →</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
