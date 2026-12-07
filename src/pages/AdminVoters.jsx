import { useState, useMemo, useRef } from "react";
import { getVoters, addVotersBatch, deleteVoter } from "../utils/storage";

export default function AdminVoters() {
  const [voters, setVoters] = useState(getVoters());
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [showAdd, setShowAdd] = useState(false);
  const [showCSV, setShowCSV] = useState(false);
  const [form, setForm] = useState({ name: "", admissionNo: "", dob: "", className: "Form 1A" });
  const [csvText, setCsvText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const fileRef = useRef(null);
  const PER_PAGE = 20;

  const classes = useMemo(() => ["All", ...new Set(voters.map(v => v.className))].sort(), [voters]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return voters.filter(v => {
      if (classFilter !== "All" && v.className !== classFilter) return false;
      if (statusFilter === "Voted" && !v.hasVoted) return false;
      if (statusFilter === "Not Voted" && v.hasVoted) return false;
      if (!q) return true;
      return v.name.toLowerCase().includes(q) || v.admissionNo.toLowerCase().includes(q) || v.className.toLowerCase().includes(q);
    });
  }, [voters, search, classFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageData = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const votedCount = voters.filter(v => v.hasVoted).length;
  const reload = () => setVoters(getVoters());

  const handleAdd = () => {
    if (!form.name || !form.admissionNo || !form.dob) return alert("Fill Name, Admission No, DOB");
    const r = addVotersBatch([form]);
    if (r.added === 0) return alert("This Admission No already exists!");
    reload(); setShowAdd(false); setForm({ name: "", admissionNo: "", dob: "", className: "Form 1A" }); alert("Voter added ✅");
  };

  const handleCSV = async () => {
    if (!csvText.trim()) return alert("Paste CSV or upload file first");
    setUploading(true); setProgress("Reading...");
    // Parse: Name,AdmissionNo,DOB,Class  OR  Name,AdmissionNo,DOB
    const lines = csvText.trim().split("\n").filter(l => l.trim());
    const start = lines[0].toLowerCase().includes("name") ? 1 : 0;
    const parsed = [];
    for (let i = start; i < lines.length; i++) {
      const parts = lines[i].split(",").map(s => s.trim());
      if (parts.length < 3) continue;
      parsed.push({ name: parts[0], admissionNo: parts[1], dob: parts[2], className: parts[3] || "Form 1A" });
      if (i % 200 === 0) { setProgress(`Parsing ${i}/${lines.length}...`); await new Promise(r => setTimeout(r, 10)); }
    }
    setProgress(`Saving ${parsed.length} voters...`);
    // Batch in chunks of 300 to avoid freeze
    let addedTotal = 0;
    for (let i = 0; i < parsed.length; i += 300) {
      const chunk = parsed.slice(i, i + 300);
      const r = addVotersBatch(chunk);
      addedTotal += r.added;
      setProgress(`Saved ${Math.min(i + 300, parsed.length)} / ${parsed.length}...`);
      await new Promise(r => setTimeout(r, 20));
    }
    reload(); setUploading(false); setShowCSV(false); setCsvText("");
    alert(`Done ✅ Added ${addedTotal} voters. Total now: ${getVoters().length}`);
  };

  const handleFile = (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCsvText(ev.target.result);
    reader.readAsText(file);
  };

  const downloadTemplate = () => {
    const blob = new Blob(["Name,AdmissionNo,DOB,Class\nJuma Baraka,SB/2024/001,2008-09-03,Form 3A\nAmani Mwenda,SB/2024/002,2008-05-12,Form 3A"], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "voters_template_900.csv"; a.click();
  };

  return (
    <div className="p-4 lg:p-6 max-w-6xl mx-auto">
      {/* Stats for 900 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-blue-900 text-white rounded-2xl p-4"><p className="text-2xl lg:text-3xl font-black">{voters.length}</p><p className="text-[11px] text-blue-200 font-bold">TOTAL VOTERS</p><p className="text-[10px] text-blue-300">Capacity: 900+ ✓</p></div>
        <div className="bg-green-600 text-white rounded-2xl p-4"><p className="text-2xl lg:text-3xl font-black">{votedCount}</p><p className="text-[11px] font-bold">HAVE VOTED</p></div>
        <div className="bg-yellow-400 rounded-2xl p-4"><p className="text-2xl lg:text-3xl font-black">{voters.length - votedCount}</p><p className="text-[11px] font-bold">NOT YET VOTED</p></div>
        <div className="bg-white rounded-2xl p-4 shadow"><p className="text-2xl lg:text-3xl font-black">{voters.length ? Math.round((votedCount / voters.length) * 100) : 0}%</p><p className="text-[11px] text-slate-500 font-bold">TURNOUT</p></div>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-2xl shadow p-4 mt-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="🔍 Search by Name or Admission No... (e.g. Juma or SB/2024/001)" className="flex-1 border rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-900" />
          <button onClick={() => setShowAdd(!showAdd)} className="bg-blue-900 text-white px-5 py-3 rounded-xl font-bold text-sm whitespace-nowrap">+ Add 1 Voter</button>
          <button onClick={() => setShowCSV(!showCSV)} className="bg-green-600 text-white px-5 py-3 rounded-xl font-bold text-sm whitespace-nowrap">📤 Bulk Upload 900 (CSV)</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={classFilter} onChange={e => { setClassFilter(e.target.value); setPage(1); }} className="border rounded-lg px-3 py-2 text-sm font-bold"><option value="All">All Classes ({voters.length})</option>{classes.filter(c => c !== "All").map(c => <option key={c} value={c}>{c} ({voters.filter(v => v.className === c).length})</option>)}</select>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="border rounded-lg px-3 py-2 text-sm font-bold"><option value="All">All Status</option><option value="Voted">✅ Voted</option><option value="Not Voted">⏳ Not Voted</option></select>
          <button onClick={downloadTemplate} className="bg-slate-100 px-3 py-2 rounded-lg text-xs font-bold">⬇️ Download CSV Template</button>
          <span className="ml-auto text-xs text-slate-500 self-center">Showing {pageData.length} of {filtered.length} • Page {currentPage}/{totalPages}</span>
        </div>

        {showAdd && (
          <div className="bg-slate-50 rounded-xl p-4 grid sm:grid-cols-4 gap-2">
            <input placeholder="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="border rounded-lg px-3 py-2.5 text-sm" />
            <input placeholder="Admission No e.g SB/2024/001" value={form.admissionNo} onChange={e => setForm({...form, admissionNo: e.target.value})} className="border rounded-lg px-3 py-2.5 text-sm" />
            <input type="date" value={form.dob} onChange={e => setForm({...form, dob: e.target.value})} className="border rounded-lg px-3 py-2.5 text-sm" />
            <div className="flex gap-2"><input placeholder="Class e.g Form 3A" value={form.className} onChange={e => setForm({...form, className: e.target.value})} className="border rounded-lg px-3 py-2.5 text-sm flex-1" /><button onClick={handleAdd} className="bg-green-600 text-white px-4 rounded-lg font-bold text-sm">Add</button></div>
          </div>
        )}

        {showCSV && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="font-black text-sm">Bulk Upload for 900 Students</p>
            <p className="text-xs text-slate-600 mt-1">Format: <code className="bg-white px-1.5 py-0.5 rounded">Name,AdmissionNo,DOB,Class</code> • Example: <code className="bg-white px-1.5 py-0.5 rounded">Juma Baraka,SB/2024/001,2008-09-03,Form 3A</code></p>
            <div className="flex gap-2 mt-3"><button onClick={() => fileRef.current?.click()} className="bg-blue-900 text-white px-4 py-2.5 rounded-lg text-sm font-bold">Choose CSV File</button><input ref={fileRef} type="file" accept=".csv,.txt" onChange={handleFile} className="hidden" /><span className="text-xs self-center text-slate-500">{csvText ? `${csvText.split("\n").length} lines loaded ✓` : "Or paste below"}</span></div>
            <textarea value={csvText} onChange={e => setCsvText(e.target.value)} placeholder={"Name,AdmissionNo,DOB,Class\nJuma Baraka,SB/2024/001,2008-09-03,Form 3A\n... paste 900 lines here ..."} className="w-full h-28 border rounded-lg p-3 text-xs mt-3 font-mono" />
            <button disabled={uploading} onClick={handleCSV} className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold text-sm mt-2 w-full sm:w-auto">{uploading ? `Uploading... ${progress}` : `Upload ${csvText ? csvText.trim().split("\n").length : 0} Voters →`}</button>
            {uploading && <div className="bg-white h-2.5 rounded-full mt-3 overflow-hidden"><div className="bg-green-600 h-full animate-pulse w-full"></div></div>}
          </div>
        )}
      </div>

      {/* Table - PC vs Cards - Phone */}
      <div className="hidden md:block bg-white rounded-2xl shadow overflow-hidden mt-4">
        <table className="w-full text-sm"><thead className="bg-slate-50"><tr className="text-left text-xs text-slate-500"><th className="px-4 py-3">#</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Admission</th><th className="px-4 py-3">Class</th><th className="px-4 py-3">DOB</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"></th></tr></thead><tbody>{pageData.map((v, i) => (<tr key={v.id} className="border-t"><td className="px-4 py-3 text-slate-400">{(currentPage - 1) * PER_PAGE + i + 1}</td><td className="px-4 py-3 font-bold">{v.name}</td><td className="px-4 py-3">{v.admissionNo}</td><td className="px-4 py-3"><span className="bg-blue-50 text-blue-900 px-2 py-1 rounded-full text-xs font-bold">{v.className}</span></td><td className="px-4 py-3 text-xs">{v.dob}</td><td className="px-4 py-3">{v.hasVoted ? <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-black">✅ VOTED</span> : <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-black">⏳ NOT VOTED</span>}</td><td className="px-4 py-3 text-right"><button onClick={() => { if (confirm(`Delete ${v.name}?`)) { deleteVoter(v.id); reload(); } }} className="text-red-500 text-xs font-bold">Delete</button></td></tr>))}</tbody></table>
        {pageData.length === 0 && <p className="p-8 text-center text-slate-500">No voters found. Try another search or class.</p>}
      </div>

      <div className="md:hidden space-y-2 mt-4">{pageData.map((v) => (<div key={v.id} className="bg-white rounded-2xl shadow p-4 flex items-center gap-3"><div className="w-10 h-10 bg-blue-900 text-white rounded-full flex items-center justify-center font-black shrink-0">{v.name[0]}</div><div className="flex-1 min-w-0"><p className="font-bold truncate">{v.name}</p><p className="text-xs text-slate-500">{v.admissionNo} • {v.className}</p></div>{v.hasVoted ? <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-[10px] font-black shrink-0">✅ VOTED</span> : <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-[10px] font-black shrink-0">⏳ PENDING</span>}</div>))}</div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
        <button disabled={currentPage === 1} onClick={() => setPage(1)} className="bg-white shadow px-3 py-2 rounded-lg text-xs font-bold disabled:opacity-40">⏮ First</button>
        <button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="bg-white shadow px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-40">← Prev</button>
        <span className="bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-black">Page {currentPage} / {totalPages}</span>
        <button disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)} className="bg-white shadow px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-40">Next →</button>
        <button disabled={currentPage >= totalPages} onClick={() => setPage(totalPages)} className="bg-white shadow px-3 py-2 rounded-lg text-xs font-bold disabled:opacity-40">Last ⏭</button>
      </div>
      <p className="text-center text-[11px] text-slate-400 mt-3">Optimized for 900+ voters • Search is instant • Upload in batches of 300</p>
    </div>
  );
}
