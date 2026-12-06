import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getResults, isElectionClosed, getSession, logout } from "../utils/storage";

export default function Results() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const res = getResults();
    setData(res);
  }, []);

  if (!data) return <div className="p-10 text-center">Loading results...</div>;

  const { results, totalVotes, totalVoters, votedCount, turnout } = data;
  const sorted = [...results].sort((a, b) => b.votes - a.votes);
  const winner = sorted[0];
  const closed = isElectionClosed();

  return (
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-blue-900 text-white rounded-2xl p-5 text-center">
          <h1 className="font-bold text-xl">SONGEA BOYS' ELECTION 2026</h1>
          <p className="text-blue-200 text-sm">Official Live Results</p>
          <p className="mt-2 text-xs bg-blue-800 inline-block px-3 py-1 rounded-full">{closed ? "🔒 ELECTION CLOSED - FINAL RESULTS" : "🟢 LIVE - VOTING IN PROGRESS"}</p>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-white rounded-xl p-3 text-center shadow"><p className="text-2xl font-bold">{totalVotes}</p><p className="text-xs text-slate-500">Total Votes</p></div>
          <div className="bg-white rounded-xl p-3 text-center shadow"><p className="text-2xl font-bold">{votedCount}/{totalVoters}</p><p className="text-xs text-slate-500">Voted</p></div>
          <div className="bg-white rounded-xl p-3 text-center shadow"><p className="text-2xl font-bold">{turnout}%</p><p className="text-xs text-slate-500">Turnout</p></div>
        </div>

        {closed && winner && totalVotes > 0 && (
          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-4 mt-4 text-center">
            <p className="text-sm">🏆 WINNER</p>
            <p className="text-xl font-bold">{winner.symbol} {winner.name}</p>
            <p className="text-sm text-slate-600">{winner.party} - {winner.votes} votes ({winner.percentage}%)</p>
          </div>
        )}

        <div className="space-y-3 mt-4">
          {sorted.map((c) => (
            <div key={c.id} className="bg-white rounded-xl p-4 shadow">
              <div className="flex justify-between items-center">
                <div className="flex gap-3 items-center"><span className="text-3xl">{c.symbol}</span><div><p className="font-bold">{c.name}</p><p className="text-xs text-slate-500">{c.party} • {c.position} • {c.className}</p></div></div>
                <div className="text-right"><p className="font-bold text-lg">{c.votes} votes</p><p className="text-sm text-blue-700 font-bold">{c.percentage}%</p></div>
              </div>
              <div className="bg-slate-100 h-3 rounded-full mt-3 overflow-hidden"><div className="bg-blue-900 h-full transition-all" style={{ width: `${c.percentage}%` }}></div></div>
            </div>
          ))}
        </div>

        {totalVotes === 0 && <p className="text-center text-slate-500 mt-6">No votes yet. Be the first to vote!</p>}

        <div className="flex gap-2 mt-5">
          <button onClick={() => navigate("/vote")} className="flex-1 bg-blue-900 text-white py-3 rounded-xl font-bold">Back to Vote</button>
          <button onClick={() => navigate("/")} className="flex-1 bg-white py-3 rounded-xl font-bold">Logout</button>
        </div>
      </div>
    </div>
  );
}
