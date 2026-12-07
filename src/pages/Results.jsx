import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getResults, isElectionClosed } from "../utils/storage";
import LineGraph from "../components/LineGraph";

export default function Results() {
  const [data, setData] = useState(null);
  const [closed, setClosed] = useState(false);
  const [showConfetti, setShowConfetti] = useState(true);
  const [showWinner, setShowWinner] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const load = () => { try { setData(getResults()); setClosed(isElectionClosed()); } catch(e){} };
    load();
    const i = setInterval(load, 3000);
    const t = setTimeout(() => setShowWinner(true), 400);
    return () => { clearInterval(i); clearTimeout(t); };
  }, []);

  if (!data) return <div className="min-h-screen flex items-center justify-center p-10"><div className="text-center"><p className="text-4xl">🗳️</p><p className="font-bold mt-2">Loading results...</p></div></div>;

  const sorted = [...(data.results || [])].sort((a,b)=>b.votes-a.votes);
  const leader = sorted[0];
  const second = sorted[1];
  const third = sorted[2];
  const confettiColors = ["#FACC15","#1E40AF","#22C55E","#EF4444","#F97316","#FFFFFF"];
  const confetti = Array.from({length: 40}, (_, i) => ({ left: (i*37)%100, delay: (i%8)*0.3, dur: 2.5 + (i%5)*0.5, color: confettiColors[i%confettiColors.length], size: 6+(i%4)*3, round: i%3===0 }));

  return (
    <div className="min-h-screen bg-slate-100">
      <style>{`@keyframes fall { to { transform: translateY(110vh) rotate(720deg); } } @keyframes popIn { from { opacity:0; transform: scale(0.9) translateY(20px);} to { opacity:1; transform: scale(1) translateY(0);} } .pop-in { animation: popIn 0.6s ease both; }`}</style>
      {closed && showConfetti && leader && leader.votes>0 && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
          {confetti.map((c,i)=>(<div key={i} style={{ left: `${c.left}%`, width: c.size, height: c.round ? c.size : c.size*1.6, background: c.color, borderRadius: c.round?"50%":"2px", animation: `fall ${c.dur}s linear ${c.delay}s infinite` }} className="absolute top-[-20px]" />))}
        </div>
      )}

      <div className="bg-blue-900 text-white sticky top-0 z-10 shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => navigate("/")} className="bg-white/20 px-3 py-1.5 rounded-lg text-xs font-bold shrink-0">← Back</button>
          <div className="flex-1 min-w-0"><h1 className="font-black text-lg lg:text-2xl leading-tight truncate">{closed ? "FINAL ELECTION RESULTS" : "LIVE ELECTION RESULTS"}</h1><p className="text-[11px] text-blue-200 truncate">Songea Boys' • Head Prefect 2026 • {closed ? "Election Closed - Final" : "Updates every 3s"}</p></div>
          {closed ? <span className="bg-yellow-400 text-blue-900 text-[10px] font-black px-2.5 py-1 rounded-full shrink-0">✓ FINAL</span> : <span className="bg-red-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full animate-pulse shrink-0">● LIVE</span>}
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4">
        {closed && leader && leader.votes>0 && (
          <div className={showWinner ? "pop-in" : "opacity-0"}>
            <div className="bg-blue-900 text-white rounded-[24px] shadow-2xl overflow-hidden"><div className="p-6 lg:p-8 text-center"><span className="inline-block bg-yellow-400 text-blue-900 text-[11px] font-black px-3 py-1.5 rounded-full tracking-widest animate-bounce">🏆 OFFICIAL WINNER • ELECTION 2026</span><p className="text-blue-200 text-xs mt-4 tracking-[0.3em]">AND THE NEW HEAD PREFECT IS...</p><div className="w-24 h-24 lg:w-28 lg:h-28 mx-auto bg-white rounded-full flex items-center justify-center text-6xl shadow-2xl border-4 border-yellow-400 overflow-hidden mt-4">{leader.photo ? <img src={leader.photo} className="w-full h-full object-cover" /> : leader.symbol}</div><h2 className="font-black text-3xl lg:text-5xl leading-tight mt-4">{leader.name}</h2><p className="text-yellow-300 font-bold mt-1">{leader.party} • {leader.className || ""}</p><p className="text-blue-100 text-sm italic mt-2">"{leader.slogan || "Vote for Change"}"</p><div className="grid grid-cols-3 gap-3 max-w-md mx-auto mt-6"><div className="bg-white/10 rounded-2xl p-3"><p className="text-2xl font-black">{leader.votes}</p><p className="text-[10px] text-blue-200 font-bold">VOTES</p></div><div className="bg-yellow-400 text-blue-900 rounded-2xl p-3"><p className="text-2xl font-black">{leader.percentage}%</p><p className="text-[10px] font-bold">OF VOTES</p></div><div className="bg-white/10 rounded-2xl p-3"><p className="text-2xl font-black">{data.totalVotes}</p><p className="text-[10px] text-blue-200 font-bold">TOTAL CAST</p></div></div></div></div>
            <div className="flex justify-center mt-3"><button onClick={()=>setShowConfetti(!showConfetti)} className="text-xs font-bold text-slate-500 bg-white px-4 py-2 rounded-full shadow">{showConfetti ? "🎉 Stop Confetti" : "🎉 Show Confetti Again"}</button></div>
            {(second || third) && (
              <div className="bg-white rounded-[24px] shadow p-5 mt-4"><h3 className="font-black text-center text-blue-900">🏆 FINAL PODIUM</h3><div className="flex items-end justify-center gap-3 lg:gap-6 mt-6 max-w-lg mx-auto"><div className="flex-1 text-center"><span className="text-4xl">{second?.symbol}</span><p className="font-bold text-sm truncate mt-1">{second?.name?.split(" ")[0]}</p><p className="text-xs text-slate-500">{second?.votes} votes</p><div className="bg-slate-300 rounded-t-2xl h-[90px] flex flex-col items-center justify-center mt-2"><span className="text-2xl font-black text-slate-600">2</span><span className="text-[10px] font-bold">SILVER</span></div></div><div className="flex-1 text-center"><span className="text-4xl">👑</span><div className="text-5xl mt-1">{leader.symbol}</div><p className="font-black truncate mt-1">{leader.name.split(" ")[0]}</p><p className="text-xs text-slate-500">{leader.votes} votes • {leader.percentage}%</p><div className="bg-yellow-400 rounded-t-2xl h-[140px] flex flex-col items-center justify-center mt-2 shadow-lg"><span className="text-3xl font-black text-blue-900">1</span><span className="text-[10px] font-black">GOLD • WINNER</span></div></div><div className="flex-1 text-center"><span className="text-4xl">{third?.symbol}</span><p className="font-bold text-sm truncate mt-1">{third?.name?.split(" ")[0]}</p><p className="text-xs text-slate-500">{third?.votes} votes</p><div className="bg-amber-700/70 text-white rounded-t-2xl h-[70px] flex flex-col items-center justify-center mt-2"><span className="text-2xl font-black">3</span><span className="text-[10px] font-bold">BRONZE</span></div></div></div></div>
            )}
          </div>
        )}

        {!closed && leader && leader.votes>0 && (
          <div className="bg-blue-900 text-white rounded-[24px] p-4 lg:p-5 flex items-center gap-4 shadow"><span className="text-5xl shrink-0">{leader.symbol}</span><div className="flex-1 min-w-0"><p className="text-[10px] tracking-widest text-yellow-400 font-black">● CURRENT LEADER</p><p className="font-black text-lg lg:text-2xl truncate">{leader.name}</p><p className="text-blue-200 text-xs">{leader.party} • {leader.votes} votes • {leader.percentage}%</p></div><span className="text-3xl animate-bounce">👑</span></div>
        )}

        {/* LINE GRAPH - Always visible */}
        <div className="mt-4"><LineGraph results={data.results} totalVotes={data.totalVotes} /></div>

        <div className="grid grid-cols-3 lg:grid-cols-4 gap-3 mt-4">
          <div className="bg-white rounded-2xl p-4 text-center shadow"><p className="text-xl lg:text-3xl font-black">{data.totalVotes}</p><p className="text-[11px] text-slate-500 font-bold">VOTES CAST</p></div>
          <div className="bg-white rounded-2xl p-4 text-center shadow"><p className="text-xl lg:text-3xl font-black">{data.turnout}%</p><p className="text-[11px] text-slate-500 font-bold">TURNOUT</p></div>
          <div className="bg-white rounded-2xl p-4 text-center shadow"><p className="text-xl lg:text-3xl font-black">{sorted.length}</p><p className="text-[11px] text-slate-500 font-bold">CANDIDATES</p></div>
          <div className={`rounded-2xl p-4 text-center shadow col-span-3 lg:col-span-1 ${closed ? "bg-green-600 text-white" : "bg-yellow-400"}`}><p className="text-lg font-black truncate">{closed ? "✅ Election Closed" : `👑 ${leader?.name?.split(" ")[0] || "—"}`}</p><p className="text-[11px] font-bold">{closed ? "FINAL RESULT" : "CURRENT LEADER"}</p></div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 mt-4 items-start">
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-black text-blue-900 px-1">{closed ? "Final Standings" : "Live Standings"}</h3>
            {sorted.map((c,i)=>(
              <div key={c.id} className="bg-white rounded-2xl p-4 shadow"><div className="flex items-center gap-3"><span className="font-black text-xl w-7 shrink-0 text-center">{i===0 ? "👑" : `#${i+1}`}</span><span className="text-3xl shrink-0">{c.symbol}</span><div className="flex-1 min-w-0"><p className="font-black truncate">{c.name}</p><p className="text-xs text-slate-500 truncate">{c.party} • {c.slogan}</p></div><div className="text-right shrink-0"><p className="font-black">{c.votes} votes</p><p className="text-xs font-bold text-blue-700">{c.percentage}%</p></div></div><div className="bg-slate-100 h-3.5 rounded-full mt-3 overflow-hidden"><div className={`h-full rounded-full transition-all duration-1000 ${i===0 ? "bg-yellow-400" : "bg-blue-900"}`} style={{width: `${c.percentage}%`}}></div></div>{closed && i===0 && <p className="text-[11px] font-black text-green-700 mt-2">✓ DECLARED WINNER</p>}{!closed && i===0 && c.votes>0 && <p className="text-[11px] font-bold text-blue-700 mt-2">Leading by {c.votes - (sorted[1]?.votes||0)} votes</p>}</div>
            ))}
            {sorted.length===0 && <div className="bg-white rounded-2xl p-8 text-center text-slate-500">No votes yet. Be the first to vote!</div>}
          </div>
          <div className="space-y-3">
            <div className="bg-white rounded-2xl p-4 shadow text-xs leading-relaxed text-slate-600"><b className="text-blue-900">{closed ? "✅ Election Officially Closed" : "ℹ️ About Results"}</b><br/>{closed ? "Results are final and cannot be changed." : "Results update live as votes come in. Final results are announced after Admin closes the election."}</div>
            <div className="bg-blue-900 text-white rounded-2xl p-4 shadow text-xs leading-relaxed"><b>🔒 Secret Ballot</b><br/>No one can see who you voted for. Only total counts are shown.</div>
          </div>
        </div>
        <p className="text-center text-[11px] text-slate-400 mt-6">Official Results • Songea Boys' Election Committee • {closed ? "Final" : "Live"}</p>
      </div>
    </div>
  );
}
