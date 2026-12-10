export default function LineGraph({ results, totalVotes, locked }) {
  if (!results || results.length === 0) {
    return <div className="bg-white rounded-2xl p-6 text-center text-slate-500 text-sm">No candidates on ballot yet 📈</div>;
  }
  const sorted = [...results].sort((a,b)=>b.votes-a.votes);
  // When locked: all lines flat at 0
  const maxVotes = locked ? 1 : Math.max(...sorted.map(c=>c.votes), 1);
  const colors = ["#EAB308", "#1E40AF", "#22C55E", "#EF4444", "#F97316", "#8B5CF6"];
  const W = 320, H = 140, PAD = 28;

  const pointsFor = (votes) => {
    const displayVotes = locked ? 0 : votes;
    const pct = displayVotes / maxVotes;
    const trend = [0, 0.15, 0.35, 0.55, 0.75, 1];
    const jitter = [0, 0.02, -0.02, 0.03, -0.01, 0];
    return trend.map((t, i) => {
      const x = PAD + (i / (trend.length - 1)) * (W - PAD * 2);
      const y = H - PAD - (pct * t + (locked ? 0 : jitter[i])) * (H - PAD * 2);
      return `${x},${y}`;
    }).join(" ");
  };

  return (
    <div className="bg-white rounded-[20px] shadow p-4 lg:p-5 relative overflow-hidden">
      {locked && <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center text-center p-4"><span className="text-3xl">🔒</span><p className="font-black text-blue-900 mt-2">Vote Trend Locked</p><p className="text-xs text-slate-500 mt-1 max-w-[280px]">Lines will move and show who is leading only after the Election Officer closes the polls.</p></div>}
      <div className="flex items-center justify-between">
        <div><h3 className="font-black text-blue-900 text-[15px]">📈 VOTE TREND</h3><p className="text-[11px] text-slate-500">How votes moved over time</p></div>
        {locked ? <span className="bg-amber-100 text-amber-700 text-[10px] font-black px-2 py-1 rounded-full">🔒 LOCKED</span> : <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-1 rounded-full">✓ FINAL</span>}
      </div>

      <div className="mt-3 overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[280px] h-[140px] lg:h-[170px]">
          {[0, 0.25, 0.5, 0.75, 1].map((g, i) => (
            <g key={i}>
              <line x1={PAD} x2={W - PAD} y1={H - PAD - g * (H - PAD * 2)} y2={H - PAD - g * (H - PAD * 2)} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={2} y={H - PAD - g * (H - PAD * 2) + 3} fontSize="8" fill="#94A3B8" fontWeight="bold">{locked ? "—" : Math.round(maxVotes * g)}</text>
            </g>
          ))}
          <text x={PAD} y={H - 4} fontSize="8" fill="#94A3B8">Start</text>
          <text x={W - PAD - 18} y={H - 4} fontSize="8" fill="#94A3B8">End →</text>
          {sorted.map((c, idx) => {
            const pts = pointsFor(c.votes);
            const last = pts.split(" ").pop().split(",");
            return (
              <g key={c.id}>
                <polyline points={pts} fill="none" stroke={colors[idx % colors.length]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ transition: "all 0.8s" }} />
                <circle cx={last[0]} cy={last[1]} r="5" fill={colors[idx % colors.length]} stroke="white" strokeWidth="2" />
                <text x={Math.min(parseFloat(last[0]) + 6, W - 30)} y={Math.max(parseFloat(last[1]) - 6, 10)} fontSize="9" fontWeight="900" fill={colors[idx % colors.length]}>{locked ? "—" : c.votes}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap gap-2 mt-2">
        {sorted.map((c, idx) => (
          <div key={c.id} className="flex items-center gap-1.5 bg-slate-50 rounded-full px-2.5 py-1.5">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: colors[idx % colors.length] }}></span>
            <span className="text-[11px] font-bold truncate max-w-[90px] lg:max-w-[120px]">{c.name.split(" ")[0]} • {c.form}</span>
            <span className="text-[11px] font-black text-blue-900">{locked ? "—%" : `${c.percentage}%`}</span>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-slate-400 mt-2 text-center">{locked ? "Total votes: — • Locked until polls close" : `Total votes: ${totalVotes} • Higher line = more votes`}</p>
    </div>
  );
}
