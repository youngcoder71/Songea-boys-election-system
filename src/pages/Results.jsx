import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getResults, isElectionClosed, getSession } from "../utils/storage";
import LineGraph from "../components/LineGraph";

export default function Results() {
  const [data, setData] = useState(null);
  const [closed, setClosed] = useState(false);
  const [showConfetti, setShowConfetti] = useState(true);
  const [showWinner, setShowWinner] = useState(false);
  const [animate, setAnimate] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const load = () => { try { setData(getResults()); setClosed(isElectionClosed()); } catch(e){} };
    load();
    const i = setInterval(load, 3000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    if (!closed) { setShowWinner(false); setAnimate(false); return; }
    const t = setTimeout(() => { setShowWinner(true); setAnimate(true); }, 400);
    return () => clearTimeout(t);
  }, [closed]);

  if (!data) return <div className="min-h-screen flex items-center justify-center p-10"><div className="text-center"><p className="text-4xl">🗳️</p><p className="font-bold mt-2">Loading results...</p></div></div>;

  const sorted = [...(data.results || [])].sort((a,b)=>b.votes-a.votes);
  const leader = sorted[0];
  const second = sorted[1];
  const third = sorted[2];
  const locked = !closed;
  const session = getSession();
  const isAdmin = session?.isAdmin;
  const confettiColors = ["#FACC15","#1E40AF","#22C55E","#EF4444","#F97316","#FFFFFF"];
  const confetti = Array.from({length: 40}, (_, i) => ({ left: (i*37)%100, delay: (i%8)*0.3, dur: 2.5 + (i%5)*0.5, color: confettiColors[i%confettiColors.length], size: 6+(i%4)*3, round: i%3===0 }));

  return (
    <div className="min-h-screen bg-slate-100">
      <style>{`@keyframes fall { to { transform: translateY(110vh) rotate(720deg); } } @keyframes popIn { from { opacity:0; transform: scale(0.9) translateY(20px);} to { opacity:1; transform: scale(1) translateY(0);} } .pop-in { animation: popIn 0.6s ease both; }`}</style>
      {/* Confetti ONLY when closed */}
      {closed && showConfetti && leader && leader.votes>0 && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
          {confetti.map((c,i)=>(<div key={i} style={{ left: `${c.left}%`, width: c.size, height: c.round ? c.size : c.size*1.6, background: c.color, borderRadius: c.round?"50%":"2px", animation: `fall ${c.dur}s linear ${c.delay}s infinite` }} className="absolute top-[-20px]" />))}
        </div>
      )}

      <div className="bg-blue-900 text-white sticky top-0 z-10 shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="bg-white/20 px-3 py-1.5 rounded-lg text-xs font-bold shrink-0">← Back</button>
          <div className="flex-1 min-w-0"><h1 className="font-black text-lg lg:text-2xl leading-tight truncate">{closed ? "FINAL ELECTION RESULTS" : "ELECTION RESULTS"}</h1><p className="text-[11px] text-blue-200 truncate">Songea Boys' • Head Prefect 2026 • {closed ? "Election Closed - Final" : "Polls Open - Results Locked"}</p></div>
          {closed ? <span className="bg-yellow-400 text-blue-900 text-[10px] font-black px-2.5 py-1 rounded-full shrink-0">✓ FINAL</span> : <span className="bg-yellow-400 text-blue-900 text-[10px] font-black px-2.5 py-1 rounded-full shrink-0">🔒 LOCKED</span>}
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4">
        {/* LOCK MESSAGE - Same layout, just a banner on top when open */}
        {locked && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4 flex items-center gap-3">
            <span className="text-3xl">🔒</span>
            <div className="flex-1"><p className="font-black text-amber-900 text-sm">Results Locked - Voting in Progress</p><p className="text-xs text-amber-700 mt-0.5">Statistics below are hidden to keep the election fair. They will unlock automatically when the Election Officer closes the polls.</p></div>
            {isAdmin && <button onClick={() => navigate("/admin")} className="bg-blue-900 text-white px-3 py-2 rounded-lg text-xs font-bold shrink-0">Close Polls →</button>}
          </div>
        )}

        {/* WINNER CARD - SAME DESIGN, LOCKED WHEN OPEN */}
        <div className={showWinner || locked ? "pop-in" : "opacity-0"}>
          <div className={`text-white rounded-[24px] shadow-2xl overflow-hidden ${locked ? "bg-slate-700" : "bg-blue-900"}`}>
            <div className="p-6 lg:p-8 text-center">
              <span className={`inline-block text-[11px] font-black px-3 py-1.5 rounded-full tracking-widest ${locked ? "bg-white/20 text-white" : "bg-yellow-400 text-blue-900 animate-bounce"}`}>{locked ? "🔒 WINNER HIDDEN UNTIL POLLS CLOSE" : "🏆 OFFICIAL WINNER • ELECTION 2026"}</span>
              <p className="text-blue-200 text-xs mt-4 tracking-[0.3em]">{locked ? "AND THE NEW HEAD PREFECT IS..." : "AND THE NEW HEAD PREFECT IS..."}</p>
              <div className="w-24 h-24 lg:w-28 lg:h-28 mx-auto bg-white rounded-full flex items-center justify-center text-6xl shadow-2xl border-4 border-yellow-400 overflow-hidden mt-4">
                {locked ? <span>🔒</span> : (leader?.image ? <img src={leader.image} className="w-full h-full object-cover" /> : <span>👤</span>)}
              </div>
              <h2 className="font-black text-3xl lg:text-5xl leading-tight mt-4">{locked ? "???" : leader?.name}</h2>
              <p className="text-yellow-300 font-bold mt-1">{locked ? "— • —" : `${leader?.form} • Ballot No. ${String(leader?.number || 1).padStart(2,"0")}`}</p>
              <p className="text-blue-100 text-sm italic mt-2">{locked ? '"Speech hidden until results are announced"' : `"${leader?.speech}"`}</p>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto mt-6">
                <div className="bg-white/10 rounded-2xl p-3"><p className="text-2xl font-black">{locked ? "—" : leader?.votes}</p><p className="text-[10px] text-blue-200 font-bold">VOTES</p></div>
                <div className="bg-yellow-400 text-blue-900 rounded-2xl p-3"><p className="text-2xl font-black">{locked ? "—%" : `${leader?.percentage}%`}</p><p className="text-[10px] font-bold">OF VOTES</p></div>
                <div className="bg-white/10 rounded-2xl p-3"><p className="text-2xl font-black">{locked ? "—" : data.totalVotes}</p><p className="text-[10px] text-blue-200 font-bold">TOTAL CAST</p></div>
              </div>
            </div>
          </div>
          {closed && <div className="flex justify-center mt-3"><button onClick={()=>setShowConfetti(!showConfetti)} className="text-xs font-bold text-slate-500 bg-white px-4 py-2 rounded-full shadow">{showConfetti ? "🎉 Stop Confetti" : "🎉 Show Confetti Again"}</button></div>}

          {/* PODIUM - SAME DESIGN, LOCKED WHEN OPEN */}
          <div className="bg-white rounded-[24px] shadow p-5 mt-4 relative overflow-hidden">
            {locked && <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex items-center justify-center"><p className="font-black text-slate-500 bg-white px-4 py-2 rounded-full shadow text-sm">🔒 Podium Locked</p></div>}
            <h3 className="font-black text-center text-blue-900">🏆 FINAL PODIUM</h3>
            <div className="flex items-end justify-center gap-3 lg:gap-6 mt-6 max-w-lg mx-auto">
              <div className="flex-1 text-center"><span className="text-4xl">{locked ? "🔒" : "🥈"}</span><p className="font-bold text-sm truncate mt-1">{locked ? "???" : second?.name?.split(" ")[0]}</p><p className="text-xs text-slate-500">{locked ? "— votes" : `${second?.votes} votes`}</p><div className="bg-slate-300 rounded-t-2xl h-[90px] flex flex-col items-center justify-center mt-2"><span className="text-2xl font-black text-slate-600">2</span><span className="text-[10px] font-bold">SILVER</span></div></div>
              <div className="flex-1 text-center"><span className="text-4xl">👑</span><div className="text-5xl mt-1">{locked ? "🔒" : "🥇"}</div><p className="font-black truncate mt-1">{locked ? "???" : leader?.name?.split(" ")[0]}</p><p className="text-xs text-slate-500">{locked ? "— votes • —%" : `${leader?.votes} votes • ${leader?.percentage}%`}</p><div className="bg-yellow-400 rounded-t-2xl h-[140px] flex flex-col items-center justify-center mt-2 shadow-lg"><span className="text-3xl font-black text-blue-900">1</span><span className="text-[10px] font-black">GOLD • WINNER</span></div></div>
              <div className="flex-1 text-center"><span className="text-4xl">{locked ? "🔒" : "🥉"}</span><p className="font-bold text-sm truncate mt-1">{locked ? "???" : third?.name?.split(" ")[0]}</p><p className="text-xs text-slate-500">{locked ? "— votes" : `${third?.votes} votes`}</p><div className="bg-amber-700/70 text-white rounded-t-2xl h-[70px] flex flex-col items-center justify-center mt-2"><span className="text-2xl font-black">3</span><span className="text-[10px] font-bold">BRONZE</span></div></div>
            </div>
          </div>
        </div>

        {/* CURRENT LEADER BANNER - Only when closed, hidden when locked (to avoid leak) */}
        {/* LINE GRAPH - SAME DESIGN, LOCKED WHEN OPEN */}
        <div className="mt-4"><LineGraph results={data.results} totalVotes={data.totalVotes} locked={locked} /></div>

        {/* STATS - SAME DESIGN, 0 / — WHEN LOCKED */}
        <div className="grid grid-cols-3 lg:grid-cols-4 gap-3 mt-4">
          <div className="bg-white rounded-2xl p-4 text-center shadow"><p className="text-xl lg:text-3xl font-black">{locked ? 0 : data.totalVotes}</p><p className="text-[11px] text-slate-500 font-bold">VOTES CAST</p></div>
          <div className="bg-white rounded-2xl p-4 text-center shadow"><p className="text-xl lg:text-3xl font-black">{locked ? "0%" : `${data.turnout}%`}</p><p className="text-[11px] text-slate-500 font-bold">TURNOUT</p></div>
          <div className="bg-white rounded-2xl p-4 text-center shadow"><p className="text-xl lg:text-3xl font-black">{sorted.length}</p><p className="text-[11px] text-slate-500 font-bold">CANDIDATES</p></div>
          <div className={`rounded-2xl p-4 text-center shadow col-span-3 lg:col-span-1 ${closed ? "bg-green-600 text-white" : "bg-yellow-400"}`}><p className="text-lg font-black truncate">{closed ? "✅ Election Closed" : "🔒 Results Locked"}</p><p className="text-[11px] font-bold">{closed ? "FINAL RESULT" : "POLLS OPEN"}</p></div>
        </div>

        {/* STANDINGS - SAME DESIGN, LOCKED VALUES WHEN OPEN */}
        <div className="grid lg:grid-cols-3 gap-4 mt-4 items-start">
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-black text-blue-900 px-1">{closed ? "Final Standings" : "Standings (Locked)"}</h3>
            {sorted.map((c,i)=>(
              <div key={c.id} className="bg-white rounded-2xl p-4 shadow">
                <div className="flex items-center gap-3">
                  <span className="font-black text-xl w-7 shrink-0 text-center">{locked ? `#${i+1}` : (i===0 ? "👑" : `#${i+1}`)}</span>
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center border">{c.image ? <img src={c.image} className="w-full h-full object-cover" /> : <span>👤</span>}</div>
                  <div className="flex-1 min-w-0"><p className="font-black truncate">{c.name}</p><p className="text-xs text-slate-500 truncate">{c.form} • Ballot No. {String(c.number || i+1).padStart(2,"0")}</p></div>
                  <div className="text-right shrink-0"><p className="font-black">{locked ? "— votes" : `${c.votes} votes`}</p><p className="text-xs font-bold text-blue-700">{locked ? "—%" : `${c.percentage}%`}</p></div>
                </div>
                <div className="bg-slate-100 h-3.5 rounded-full mt-3 overflow-hidden relative">
                  <div className={`h-full rounded-full transition-all duration-1000 ${i===0 ? "bg-yellow-400" : "bg-blue-900"}`} style={{width: animate && closed ? `${c.percentage}%` : "0%"}}></div>
                  {locked && <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-400 tracking-widest">🔒 LOCKED</span>}
                </div>
                {closed && i===0 && <p className="text-[11px] font-black text-green-700 mt-2">✓ DECLARED WINNER</p>}
                {locked && i===0 && <p className="text-[11px] font-bold text-amber-700 mt-2">🔒 Leading candidate hidden until polls close</p>}
              </div>
            ))}
            {sorted.length===0 && <div className="bg-white rounded-2xl p-8 text-center text-slate-500">No candidates on ballot yet.</div>}
          </div>
          <div className="space-y-3">
            <div className="bg-white rounded-2xl p-4 shadow text-xs leading-relaxed text-slate-600"><b className="text-blue-900">{closed ? "✅ Election Officially Closed" : "🔒 Results Locked"}</b><br/>{closed ? "Results are final and cannot be changed." : "Results are locked while voting is in progress. Admin will unlock them by closing the polls."}</div>
            <div className="bg-blue-900 text-white rounded-2xl p-4 shadow text-xs leading-relaxed"><b>🔒 Secret Ballot</b><br/>No one can see who you voted for. Only total counts are shown after polls close.</div>
          </div>
        </div>
        <p className="text-center text-[11px] text-slate-400 mt-6">Official Results • Songea Boys' Election Committee • {closed ? "Final" : "Locked - Polls Open"}</p>
      </div>
    </div>
  );
}
