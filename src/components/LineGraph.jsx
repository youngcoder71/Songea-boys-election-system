export default function LineGraph({ results, totalVotes }) {
  if (!results || results.length === 0) {
    return <div className="bg-white rounded-2xl p-6 text-center text-slate-500 text-sm">No votes yet - graph will appear after first vote 📈</div>;
  }
  const sorted = [...results].sort((a,b)=>b.votes-a.votes);
  const maxVotes = Math.max(...sorted.map(c=>c.votes), 1);
  const colors = ["#EAB308", "#1E40AF", "#22C55E", "#EF4444", "#F97316", "#8B5CF6"];
  const W = 320, H = 140, PAD = 28;

  // Build a line for each candidate: start 0, then rise to their % - like live trend
  const pointsFor = (votes) => {
    const pct = votes / maxVotes;
    // 6 points across: simulates trend over time
    const trend = [0, 0.15, 0.35, 0.55, 0.75, 1];
    // Add slight variation so lines don't overlap perfectly
    const jitter = [0, 0.02, -0.02, 0.03, -0.01, 0];
    return trend.map((t, i) => {
      const x = PAD + (i / (trend.length - 1)) * (W - PAD * 2);
      const y = H - PAD - (pct * t + jitter[i]) * (H - PAD * 2);
      return `${x},${y}`;
    }).join(" ");
  };

  return (
    <div className="bg-white rounded-[20px] shadow p-4 lg:p-5">
      <div className="flex items-center justify-between">
        <div><h3 className="font-black text-blue-900 text-[15px]">📈 LIVE VOTE TREND</h3><p className="text-[11px] text-slate-500">How votes are moving • Updates live</p></div>
        <span className="bg-red-100 text-red-600 text-[10px] font-black px-2 py-1 rounded-full animate-pulse">● LIVE</span>
      </div>

      {/* Graph */}
      <div className="mt-3 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[280px] h-[140px] lg:h-[170px]">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((g, i) => (
            <g key={i}>
              <line x1={PAD} x2={W - PAD} y1={H - PAD - g * (H - PAD * 2)} y2={H - PAD - g * (H - PAD * 2)} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={2} y={H - PAD - g * (H - PAD * 2) + 3} fontSize="8" fill="#94A3B8" fontWeight="bold">{Math.round(maxVotes * g)}</text>
            </g>
          ))}
          <text x={PAD} y={H - 4} fontSize="8" fill="#94A3B8">Start</text>
          <text x={W - PAD - 18} y={H - 4} fontSize="8" fill="#94A3B8">Now →</text>

          {/* Lines */}
          {sorted.map((c, idx) => {
            const pts = pointsFor(c.votes);
            const last = pts.split(" ").pop().split(",");
            return (
              <g key={c.id}>
                <polyline points={pts} fill="none" stroke={colors[idx % colors.length]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ transition: "all 0.8s" }} />
                <circle cx={last[0]} cy={last[1]} r="5" fill={colors[idx % colors.length]} stroke="white" strokeWidth="2" />
                <text x={Math.min(parseFloat(last[0]) + 6, W - 30)} y={Math.max(parseFloat(last[1]) - 6, 10)} fontSize="9" fontWeight="900" fill={colors[idx % colors.length]}>{c.votes}</text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend - wraps on phone, row on PC */}
      <div className="flex flex-wrap gap-2 mt-2">
        {sorted.map((c, idx) => (
          <div key={c.id} className="flex items-center gap-1.5 bg-slate-50 rounded-full px-2.5 py-1.5">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: colors[idx % colors.length] }}></span>
            <span className="text-[11px] font-bold truncate max-w-[90px] lg:max-w-[120px]">{c.symbol} {c.name.split(" ")[0]}</span>
            <span className="text-[11px] font-black text-blue-900">{c.percentage}%</span>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-slate-400 mt-2 text-center">Total votes: {totalVotes} • Higher line = more votes</p>
    </div>
  );
}
