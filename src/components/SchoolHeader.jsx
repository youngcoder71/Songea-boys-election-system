export default function SchoolHeader({ subtitle }) {
  return (
    <div className="text-center">
      <div className="flex justify-center items-center gap-3">
        <div className="w-16 h-16 bg-blue-900 rounded-full flex items-center justify-center border-4 border-yellow-400 shadow-lg">
          <span className="text-3xl">🛡️</span>
        </div>
        <div className="text-left">
          <h1 className="font-black text-xl leading-tight text-blue-900">SONGEA BOYS'</h1>
          <h2 className="font-bold text-sm tracking-widest text-blue-900">SECONDARY SCHOOL</h2>
        </div>
      </div>
      <p className="text-[11px] tracking-[0.2em] text-yellow-600 font-bold mt-1">ELIMU NI UFUNGUO • EST. 1962 • RUVUMA</p>
      <div className="h-1 bg-yellow-400 w-full mt-2 rounded-full"></div>
      {subtitle && <p className="text-xs text-slate-500 mt-2 font-bold uppercase tracking-wider">{subtitle}</p>}
    </div>
  );
}
