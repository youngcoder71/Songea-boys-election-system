import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getResults, getVoters, getCandidates, closeElection, openElection, resetElection, isElectionClosed, getSession, logout, addVoter, bulkAddVoters, deleteVoter, addCandidate, deleteCandidate } from "../utils/storage";

export default function Admin() {
  const [data, setData] = useState(null);
  const [voters, setVoters] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [closed, setClosed] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [msg, setMsg] = useState("");
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [adm, setAdm] = useState("");
  const [dob, setDob] = useState("");
  const [cls, setCls] = useState("Form 4A");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [csvRows, setCsvRows] = useState([]);
  const [csvErrors, setCsvErrors] = useState([]);
  const [csvFileName, setCsvFileName] = useState("");
  const fileRef = useRef(null);

  // Candidate - ONLY: Photo + Name + Class + Speech
  const [cName, setCName] = useState("");
  const [cForm, setCForm] = useState("Form 4A");
  const [cSpeech, setCSpeech] = useState("");
  const [cImage, setCImage] = useState("");
  const [previewCand, setPreviewCand] = useState(null);
  const imgRef = useRef(null);

  const navigate = useNavigate();
  const refresh = () => { setData(getResults()); setVoters(getVoters()); setCandidates(getCandidates()); setClosed(isElectionClosed()); };
  useEffect(() => { const s = getSession(); if (!s || !s.isAdmin) { navigate("/"); return; } refresh(); }, []);

  const handleManual = () => {
    if (!name || !adm || !dob) { setMsg("Fill Name, Admission No. and DOB"); return; }
    const res = addVoter({ name: name.trim(), admissionNo: adm, dob, className: cls });
    if (!res.success) { setMsg(res.msg); return; }
    setMsg(`✅ Added ${name} (${adm})`); setName(""); setAdm(""); setDob(""); refresh();
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setMsg("⚠️ Photo too big - pick a smaller one (under 2MB)"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const max = 400;
        let w = img.width, h = img.height;
        if (w > h && w > max) { h = h * max / w; w = max; }
        if (h >= w && h > max) { w = w * max / h; h = max; }
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        setCImage(canvas.toDataURL("image/jpeg", 0.7));
        setMsg("📸 Photo added");
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleAddCandidate = () => {
    if (!cName.trim()) { setMsg("⚠️ Enter candidate name"); return; }
    if (!cImage) { setMsg("⚠️ Upload candidate photo - voters need to see who they vote for"); return; }
    if (!cSpeech.trim()) { setMsg("⚠️ Write a short speech - what will they do if elected?"); return; }
    const res = addCandidate({ name: cName, form: cForm, className: cForm, speech: cSpeech, image: cImage, photo: cImage });
    if (!res.success) { setMsg("Failed"); return; }
    setMsg(`✅ Candidate ${cName} (${cForm}) - Ballot No. ${candidates.length + 1} added`);
    setCName(""); setCSpeech(""); setCImage("");
    if (imgRef.current) imgRef.current.value = "";
    refresh();
  };

  const downloadTemplate = () => {
    const header = "Full Name,Admission Number,Date of Birth,Class\n";
    const examples = "John Mushi,SB/2023/099,2008-06-01,Form 4A\nMary Ayo,SB/2023/100,2008-07-15,Form 4B\n";
    const blob = new Blob([header + examples], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "songea_voters_template.csv"; a.click();
    URL.revokeObjectURL(url);
    setMsg("📥 Template downloaded");
  };

  const parseCSV = (text) => {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) return { rows: [], errors: ["File is empty"] };
    const rows = []; const errors = [];
    let start = 0;
    if (lines[0].toLowerCase().includes("name") || lines[0].toLowerCase().includes("admission")) start = 1;
    lines.slice(start).forEach((line, idx) => {
      const parts = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g)?.map(p => p.replace(/^"|"$/g, "").trim()) || [];
      const lineNo = idx + start + 1;
      if (parts.length < 3) { errors.push(`Line ${lineNo}: Need Name, Admission, DOB - skipped`); return; }
      const [fullName, admissionNo, dobVal, className] = parts;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dobVal)) { errors.push(`Line ${lineNo} (${fullName}): DOB must be YYYY-MM-DD, got "${dobVal}"`); return; }
      if (!admissionNo) { errors.push(`Line ${lineNo}: Missing Admission No.`); return; }
      rows.push({ name: fullName, admissionNo: admissionNo.toUpperCase(), dob: dobVal, className: className || "Form 4A" });
    });
    return { rows, errors };
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const { rows, errors } = parseCSV(ev.target.result);
      setCsvRows(rows); setCsvErrors(errors);
      if (rows.length === 0) setMsg("❌ No valid voters found in file. Check format.");
      else setMsg(`📄 File loaded: ${rows.length} voters ready to preview.`);
    };
    reader.readAsText(file);
  };

  const handleBulkUpload = () => {
    if (csvRows.length === 0) { setMsg("Upload a CSV file first."); return; }
    const r = bulkAddVoters(csvRows);
    setMsg(`✅ Bulk done: ${r.added} added, ${r.skipped} skipped`);
    setCsvRows([]); setCsvErrors([]); setCsvFileName(""); if (fileRef.current) fileRef.current.value = "";
    refresh();
  };

  if (!data) return <div className="p-10 text-center">Loading admin...</div>;

  const realVoters = voters.filter(v => !v.isAdmin);
  const voted = realVoters.filter(v => v.hasVoted).length;
  const filtered = realVoters.filter(v => v.name.toLowerCase().includes(search.toLowerCase()) || v.admissionNo.toLowerCase().includes(search.toLowerCase()));
  const leader = [...data.results].sort((a,b)=>b.votes-a.votes)[0];

  const menu = [
    { id: "dashboard", label: "Dashboard", icon: "📊", desc: "Overview & Results" },
    { id: "candidates", label: "Candidates", icon: "🏆", desc: `${candidates.length} on ballot` },
    { id: "voters", label: "Voters", icon: "👥", desc: `${realVoters.length} registered` },
    { id: "register", label: "Register Voters", icon: "➕", desc: "Manual & CSV Upload" },
    { id: "results", label: "Results", icon: "📈", desc: "Public view" },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-blue-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center text-2xl shadow">🛡️</div>
          <div><p className="font-black text-white leading-tight">SONGEA BOYS'</p><p className="text-[11px] tracking-widest text-blue-300 font-bold">SECONDARY SCHOOL</p></div>
        </div>
        <div className="mt-3 bg-blue-800/80 rounded-xl p-3">
          <p className="text-[10px] tracking-widest text-blue-300 font-bold">CURRENT ELECTION</p>
          <p className="text-white font-black text-sm mt-0.5">Head Prefect Election 2026</p>
          <p className="text-[11px] text-blue-300">Ballot • 1 Vote per Student • Secret Ballot</p>
        </div>
      </div>
      <div className="p-3 space-y-1 flex-1 overflow-y-auto">
        <p className="text-[10px] font-bold text-blue-400 px-3 py-2 tracking-widest">MENU</p>
        {menu.map(m => (
          <button key={m.id} onClick={() => { if (m.id === "results") navigate("/results"); else setTab(m.id); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition ${tab === m.id ? "bg-white text-blue-900 shadow" : "text-blue-100 hover:bg-blue-800"}`}>
            <span className="text-xl">{m.icon}</span>
            <span className="flex-1"><span className="block font-bold text-sm">{m.label}</span><span className={`block text-[11px] ${tab === m.id ? "text-slate-500" : "text-blue-300"}`}>{m.desc}</span></span>
            {tab === m.id && <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>}
          </button>
        ))}
        <div className="mt-4 mx-3 bg-blue-800 rounded-2xl p-4">
          <p className="text-xs text-blue-200">Election Status</p>
          <p className="font-black text-white text-lg flex items-center gap-2">{closed ? "🔒 CLOSED" : "🟢 OPEN"} <span className="text-[10px] bg-yellow-400 text-blue-900 px-2 py-0.5 rounded-full">{data.turnout}% TURNOUT</span></p>
          <p className="text-[11px] text-blue-300 mt-1">{data.totalVotes} / {realVoters.length} voted</p>
          <button onClick={() => { if (closed) openElection(); else closeElection(); refresh(); }} className="w-full bg-yellow-400 text-blue-900 font-bold py-2 rounded-lg mt-3 text-sm">{closed ? "Re-Open Election" : "Close Election"}</button>
          <button onClick={() => navigate("/results")} className="w-full bg-white text-blue-900 font-bold py-2 rounded-lg mt-2 text-sm">📈 View Public Results →</button>
        </div>
      </div>
      <div className="p-4 border-t border-blue-800">
        <div className="flex items-center gap-3"><div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-black text-blue-900">A</div><div className="flex-1"><p className="text-white font-bold text-sm">Admin</p><p className="text-blue-300 text-xs">Election Officer • ADMIN001</p></div><button onClick={() => { logout(); navigate("/"); }} className="bg-red-500 text-white text-xs font-bold px-3 py-2 rounded-lg">Logout</button></div>
      </div>
    </div>
  );

  const titleMap = { dashboard: "Dashboard", voters: "Voters List", register: "Register Voters", candidates: "Candidates" };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <aside className="hidden lg:block w-[300px] shrink-0 bg-blue-900 fixed inset-y-0 left-0 z-20 shadow-2xl">{SidebarContent}</aside>
      {sidebarOpen && (<div className="fixed inset-0 z-50 lg:hidden"><div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)}></div><aside className="absolute left-0 top-0 bottom-0 w-[85%] max-w-[320px] bg-blue-900 shadow-2xl">{SidebarContent}</aside></div>)}

      <main className="flex-1 lg:ml-[300px] min-w-0 pb-24 lg:pb-6">
        <header className="bg-white sticky top-0 z-10 shadow-sm border-b">
          <div className="flex items-center gap-3 px-4 py-3 max-w-6xl mx-auto">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden w-10 h-10 bg-blue-900 text-white rounded-xl text-lg">☰</button>
            <div className="flex-1 min-w-0"><h1 className="font-black text-lg lg:text-2xl text-blue-900 truncate">{titleMap[tab] || "Dashboard"}</h1><p className="text-xs text-slate-500 truncate">Head Prefect Election 2026 • {realVoters.length} Voters • {data.totalVotes} Votes • {candidates.length} Candidates</p></div>
            <button onClick={() => navigate("/results")} className="hidden sm:block bg-green-600 text-white px-4 py-2 rounded-xl font-bold text-sm">View Results ↗</button>
            <div className={`px-3 py-1.5 rounded-full text-xs font-black ${closed ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>{closed ? "🔒 CLOSED" : "🟢 LIVE"}</div>
          </div>
        </header>

        <div className="p-4 max-w-6xl mx-auto">
          {msg && <div className="bg-green-100 border border-green-200 text-green-800 p-3 rounded-2xl mb-4 text-sm font-bold flex justify-between">{msg}<button onClick={() => setMsg("")}>✕</button></div>}

          {tab === "dashboard" && (
            <>
              {/* Election Info - Realistic */}
              <div className="bg-blue-900 rounded-2xl p-4 sm:p-5 text-white shadow flex flex-col sm:flex-row gap-4 sm:items-center">
                <div className="flex-1"><p className="text-[10px] tracking-[0.2em] text-blue-300 font-bold">SONGEA BOYS' SECONDARY SCHOOL • SONGEA, RUVUMA</p><h2 className="font-black text-xl sm:text-2xl mt-1">Head Prefect Election 2026</h2><p className="text-xs text-blue-200 mt-1">One student, one vote. Secret ballot. Results announced after polls close.</p><div className="flex flex-wrap gap-2 mt-3"><span className="bg-white/10 px-2.5 py-1 rounded-full text-[11px] font-bold">🗳️ Ballot: {candidates.length} Candidates</span><span className="bg-white/10 px-2.5 py-1 rounded-full text-[11px] font-bold">👥 Roll: {realVoters.length} Voters</span><span className="bg-yellow-400 text-blue-900 px-2.5 py-1 rounded-full text-[11px] font-black">{closed ? "🔒 Polls Closed" : "🟢 Polls Open"}</span></div></div>
                <div className="bg-white text-blue-900 rounded-2xl p-4 min-w-[140px] text-center"><p className="text-[10px] font-bold text-slate-500 tracking-widest">TURNOUT</p><p className="text-3xl font-black">{data.turnout}%</p><p className="text-xs font-bold">{data.totalVotes} / {realVoters.length} voted</p></div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
                <div className="bg-white rounded-2xl p-4 shadow border"><p className="text-3xl font-black text-blue-900">{data.totalVotes}</p><p className="text-slate-500 text-xs font-bold">TOTAL VOTES CAST</p><p className="text-[11px] mt-2 text-slate-400">Verified ballots</p></div>
                <div className="bg-white rounded-2xl p-4 shadow border"><p className="text-3xl font-black text-blue-900">{voted}<span className="text-sm text-slate-400">/{realVoters.length}</span></p><p className="text-slate-500 text-xs font-bold">VOTED</p><p className="text-[11px] mt-2 text-green-600 font-bold">✅ {realVoters.length - voted} yet to vote</p></div>
                <div className="bg-white rounded-2xl p-4 shadow border"><p className="text-3xl font-black text-blue-900">{candidates.length}</p><p className="text-slate-500 text-xs font-bold">CANDIDATES</p><p className="text-[11px] mt-2 text-slate-400">On ballot</p></div>
                <div className="bg-yellow-400 rounded-2xl p-4 shadow"><p className="text-base font-black text-blue-900 leading-tight truncate">{leader ? `👑 ${leader.name}` : "No leader yet"}</p><p className="text-blue-900/70 text-xs font-bold mt-1">LEADING • {leader ? `${leader.votes} votes (${leader.percentage}%)` : "—"}</p><p className="text-[11px] mt-2 font-bold">{leader ? `${leader.form} • Ballot No. ${leader.number || "—"}` : "Add candidates to start"}</p></div>
              </div>

              {candidates.length === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mt-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div className="flex-1"><p className="font-black text-amber-900">Ballot is empty!</p><p className="text-xs text-amber-700">Add candidates with photo + speech before opening polls.</p></div>
                  <button onClick={() => setTab("candidates")} className="bg-amber-500 text-white px-4 py-2.5 rounded-xl font-bold text-sm shrink-0">+ Add Candidates →</button>
                </div>
              )}
              <div className="grid lg:grid-cols-5 gap-4 mt-4">
                <div className="lg:col-span-3 bg-white rounded-2xl shadow border p-4">
                  <div className="flex justify-between items-center mb-3"><h2 className="font-black text-blue-900">🏆 Live Count</h2><button onClick={() => navigate("/results")} className="text-blue-700 text-xs font-bold">View Full Results →</button></div>
                  {candidates.length === 0 ? <p className="text-sm text-slate-400 py-6 text-center">No candidates on ballot yet.</p> : (
                  <div className="space-y-4">
                    {[...data.results].sort((a,b)=>b.votes-a.votes).map((c,i) => (
                      <div key={c.id} className="flex items-center gap-3">
                        <div className="relative shrink-0"><div className="w-12 h-12 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center border-2 border-white shadow">{c.image ? <img src={c.image} className="w-full h-full object-cover" /> : <span className="text-lg">👤</span>}</div><span className="absolute -top-1 -left-1 bg-blue-900 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white">{String(c.number || i+1).padStart(2,"0")}</span></div>
                        <div className="flex-1 min-w-0"><div className="flex justify-between text-sm mb-1"><span className="font-bold truncate">{i===0 ? "👑 " : ""}{c.name} <span className="text-slate-400 font-normal">• {c.form}</span></span><b>{c.votes} • {c.percentage}%</b></div><div className="bg-slate-100 h-3 rounded-full overflow-hidden"><div className={`h-full rounded-full ${i===0 ? "bg-yellow-400" : "bg-blue-900"}`} style={{ width: `${c.percentage}%` }}></div></div></div>
                      </div>
                    ))}
                  </div>)}
                  <div className="flex gap-2 mt-5"><button onClick={() => { if (confirm("Reset ALL votes? This clears all ballots.")) { resetElection(); refresh(); } }} className="flex-1 bg-red-50 text-red-600 py-2.5 rounded-xl font-bold text-sm border border-red-100">Reset Election</button><button onClick={() => setTab("candidates")} className="flex-1 bg-blue-900 text-white py-2.5 rounded-xl font-bold text-sm">+ Add Candidate</button></div>
                </div>
                <div className="lg:col-span-2 bg-white rounded-2xl shadow border p-4">
                  <h2 className="font-black text-blue-900 mb-3">⚡ Election Officer Actions</h2>
                  <div className="space-y-2">
                    <button onClick={() => setTab("candidates")} className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 flex items-center gap-3"><span className="w-10 h-10 bg-yellow-400 rounded-xl flex items-center justify-center">🏆</span><span><b className="text-sm block">Manage Ballot</b><span className="text-xs text-slate-500">Photo + Speech</span></span><span className="ml-auto">→</span></button>
                    <button onClick={() => setTab("register")} className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 flex items-center gap-3"><span className="w-10 h-10 bg-blue-900 text-white rounded-xl flex items-center justify-center">➕</span><span><b className="text-sm block">Voter Roll</b><span className="text-xs text-slate-500">Manual or CSV Upload</span></span><span className="ml-auto">→</span></button>
                    <button onClick={() => navigate("/results")} className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-slate-100 flex items-center gap-3"><span className="w-10 h-10 bg-green-600 text-white rounded-xl flex items-center justify-center">📈</span><span><b className="text-sm block">Public Results</b><span className="text-xs text-slate-500">What students / teachers see</span></span><span className="ml-auto">→</span></button>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-3 mt-4 text-xs text-blue-900 leading-relaxed"><b>💡 Official flow:</b> 1. Verify candidates 2. Confirm voter roll 3. Open polls 4. Students vote once 5. Close polls & announce winner.</div>
                </div>
              </div>
            </>
          )}

          {tab === "candidates" && (
            <div className="grid lg:grid-cols-5 gap-4 items-start">
              <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow border">
                <h2 className="font-black text-blue-900 text-lg">🏆 Add Candidate to Ballot</h2><p className="text-xs text-slate-500 mt-1">Only verified students appear on ballot.</p>

                <label className="block text-xs font-bold mt-4">📸 CANDIDATE PHOTO *</label>
                <input ref={imgRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
                <button onClick={() => imgRef.current.click()} className="w-full mt-1 border-2 border-dashed border-slate-300 rounded-2xl overflow-hidden bg-slate-50">
                  {cImage ? <img src={cImage} className="w-full h-44 object-cover" /> : <div className="py-8"><p className="text-3xl">📸</p><p className="font-bold text-sm mt-1">Tap to Upload Photo</p><p className="text-[11px] text-slate-400">Camera / Gallery • Clear face photo</p></div>}
                </button>
                {cImage && <button onClick={() => { setCImage(""); if (imgRef.current) imgRef.current.value=""; }} className="text-red-500 text-xs font-bold mt-1">Remove photo ✕</button>}

                <label className="block text-xs font-bold mt-4">FULL NAME *</label><input value={cName} onChange={e => setCName(e.target.value)} placeholder="e.g. Baraka Mushi" className="w-full border rounded-xl p-3 mt-1" />

                <label className="block text-xs font-bold mt-3">CLASS + STREAM *</label>
                <select value={cForm} onChange={e => setCForm(e.target.value)} className="w-full border rounded-xl p-3 mt-1"><option>Form 1A</option><option>Form 1B</option><option>Form 1C</option><option>Form 2A</option><option>Form 2B</option><option>Form 2C</option><option>Form 3A</option><option>Form 3B</option><option>Form 3C</option><option>Form 4A</option><option>Form 4B</option><option>Form 4C</option><option>Form 5A</option><option>Form 5B</option><option>Form 6A</option><option>Form 6B</option></select>
                <p className="text-[11px] text-slate-400 mt-1">Example: Form 4A, Form 3B - must match school register.</p>

                <label className="block text-xs font-bold mt-3">🗣️ SPEECH - What will you do if elected? *</label>
                <textarea value={cSpeech} onChange={e => setCSpeech(e.target.value)} rows={5} placeholder="Ndugu wanafunzi, mkinichagua nitakuwa Head Prefect... Nitahakikisha nidhamu, usafi, na heshima shuleni. Nitawasikiliza wanafunzi wote..." className="w-full border rounded-xl p-3 mt-1 resize-none" />
                <p className="text-[11px] text-slate-400 text-right">{cSpeech.length}/400 • Keep it short - voters read this before voting</p>

                <button onClick={handleAddCandidate} className="w-full bg-blue-900 text-white py-3.5 rounded-xl font-bold mt-3">Add to Ballot →</button>
                <p className="text-[11px] text-slate-400 mt-2 text-center">Will get Ballot No. {String(candidates.length + 1).padStart(2,"0")} • Shows instantly to voters</p>
              </div>

              <div className="lg:col-span-3 space-y-4">
                <div className="bg-white rounded-2xl shadow border overflow-hidden">
                  <div className="p-4 border-b flex justify-between items-center"><h3 className="font-black text-blue-900">Ballot List ({candidates.length})</h3><span className="text-xs bg-green-50 text-green-700 px-2.5 py-1 rounded-full font-bold">✓ All Approved</span></div>
                  {candidates.length === 0 && <div className="p-8 text-center"><p className="text-4xl">🏆</p><p className="font-bold mt-2">Ballot is empty</p><p className="text-xs text-slate-500 mt-1">Add your first candidate on the left.</p></div>}
                  {candidates.map((c, idx) => {
                    const votes = data.results.find(r => r.id === c.id)?.votes || 0;
                    return (
                      <div key={c.id} className="flex gap-3 p-4 border-b last:border-0">
                        <div className="relative shrink-0"><div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center">{c.image ? <img src={c.image} className="w-full h-full object-cover" /> : <span className="text-2xl">👤</span>}</div><span className="absolute -top-1.5 -left-1.5 bg-blue-900 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full border-2 border-white">No. {String(c.number || idx+1).padStart(2,"0")}</span></div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate flex items-center gap-1.5">{c.name} <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-black">✓ VERIFIED</span></p>
                          <p className="text-xs text-slate-500">{c.form} • Head Prefect Candidate</p>
                          {c.speech && <p className="text-xs text-slate-600 line-clamp-2 mt-1 italic">"{c.speech}"</p>}
                          <div className="flex gap-2 mt-2"><button onClick={() => setPreviewCand(c)} className="text-blue-700 text-xs font-bold bg-blue-50 px-2.5 py-1 rounded-lg">👀 Preview as Voter Sees</button><button onClick={() => { if (confirm(`Remove ${c.name} from ballot?`)) { deleteCandidate(c.id); refresh(); } }} className="text-red-500 text-xs font-bold bg-red-50 px-2.5 py-1 rounded-lg">Remove</button></div>
                        </div>
                        <span className="bg-slate-100 px-2.5 py-1 rounded-full text-xs font-bold shrink-0 h-fit">{votes} votes</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "voters" && (
            <>
              <div className="flex gap-2 mb-3"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search name or admission..." className="flex-1 p-3 rounded-xl border bg-white" /><button onClick={() => setTab("register")} className="bg-blue-900 text-white px-4 rounded-xl font-bold text-sm whitespace-nowrap">+ Add</button></div>
              <div className="bg-white rounded-2xl shadow border overflow-hidden">
                <div className="hidden md:grid grid-cols-12 gap-2 px-4 py-3 bg-slate-50 text-[11px] font-black text-slate-500 tracking-wider"><span className="col-span-4">VOTER</span><span className="col-span-3">ADMISSION / CLASS</span><span className="col-span-2">DOB</span><span className="col-span-2">STATUS</span><span className="col-span-1 text-right">ACTION</span></div>
                {filtered.map(v => (
                  <div key={v.admissionNo} className="grid grid-cols-1 md:grid-cols-12 gap-1 md:gap-2 px-4 py-3 border-t items-center">
                    <div className="md:col-span-4 flex items-center gap-3"><div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-black text-blue-900 shrink-0">{v.name[0]}</div><div className="min-w-0"><p className="font-bold text-sm truncate">{v.name}</p><p className="text-xs text-slate-500 md:hidden">{v.admissionNo} • {v.className}</p></div></div>
                    <div className="hidden md:block md:col-span-3 text-sm"><p className="font-bold">{v.admissionNo}</p><p className="text-xs text-slate-500">{v.className}</p></div>
                    <div className="hidden md:block md:col-span-2 text-sm text-slate-600">{v.dob}</div>
                    <div className="md:col-span-2"><span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${v.hasVoted ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}>{v.hasVoted ? "✅ Voted" : "⏳ Not Voted"}</span></div>
                    <div className="md:col-span-1 md:text-right"><button onClick={() => { if (confirm(`Delete ${v.name}?`)) { deleteVoter(v.admissionNo); refresh(); } }} className="text-red-500 text-xs font-bold bg-red-50 px-3 py-1.5 rounded-lg">Delete</button></div>
                  </div>
                ))}
                {filtered.length === 0 && <p className="p-6 text-center text-slate-500 text-sm">No voters found. Add some!</p>}
              </div>
            </>
          )}

          {tab === "register" && (
            <div className="grid lg:grid-cols-2 gap-4 items-start">
              <div className="bg-white rounded-2xl p-5 shadow border">
                <h2 className="font-black text-blue-900 text-lg">➕ Register One Voter</h2><p className="text-xs text-slate-500 mt-1">Fill and submit. Voter can login instantly.</p>
                <label className="block text-xs font-bold mt-4">FULL NAME</label><input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. John Mushi" className="w-full border rounded-xl p-3 mt-1" />
                <label className="block text-xs font-bold mt-3">ADMISSION NUMBER</label><input value={adm} onChange={e => setAdm(e.target.value)} placeholder="SB/2023/099" className="w-full border rounded-xl p-3 mt-1 uppercase font-bold" />
                <label className="block text-xs font-bold mt-3">DATE OF BIRTH</label><input type="date" value={dob} onChange={e => setDob(e.target.value)} className="w-full border rounded-xl p-3 mt-1" />
                <label className="block text-xs font-bold mt-3">CLASS</label>
                <select value={cls} onChange={e => setCls(e.target.value)} className="w-full border rounded-xl p-3 mt-1"><option>Form 1A</option><option>Form 1B</option><option>Form 2A</option><option>Form 2B</option><option>Form 3A</option><option>Form 3B</option><option>Form 4A</option><option>Form 4B</option><option>Form 5A</option><option>Form 6A</option></select>
                <button onClick={handleManual} className="w-full bg-blue-900 text-white py-3.5 rounded-xl font-bold mt-5">Register Voter →</button>
              </div>
              <div className="bg-white rounded-2xl p-5 shadow border">
                <h2 className="font-black text-blue-900 text-lg">📄 Bulk Register via CSV</h2>
                <p className="text-xs text-slate-500 mt-1">3 steps: Download → Fill offline → Upload</p>
                <div className="space-y-3 mt-4">
                  <div className="flex gap-3 items-start"><span className="w-7 h-7 bg-blue-900 text-white rounded-full flex items-center justify-center font-black text-sm shrink-0">1</span><div className="flex-1"><p className="font-bold text-sm">Download Template</p><p className="text-xs text-slate-500">CSV file with correct columns + 2 example rows.</p><button onClick={downloadTemplate} className="w-full bg-blue-900 text-white py-3 rounded-xl font-bold text-sm mt-2">⬇️ Download CSV Template</button></div></div>
                  <div className="flex gap-3 items-start"><span className="w-7 h-7 bg-blue-900 text-white rounded-full flex items-center justify-center font-black text-sm shrink-0">2</span><div className="flex-1"><p className="font-bold text-sm">Fill Offline</p><p className="text-xs text-slate-500 leading-relaxed">Open in Excel / Google Sheets / WPS. Delete example rows, add your students.</p></div></div>
                  <div className="flex gap-3 items-start"><span className="w-7 h-7 bg-green-600 text-white rounded-full flex items-center justify-center font-black text-sm shrink-0">3</span><div className="flex-1"><p className="font-bold text-sm">Upload Filled CSV</p>
                    <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />
                    <button onClick={() => fileRef.current.click()} className="w-full border-2 border-dashed border-slate-300 py-4 rounded-xl font-bold text-sm mt-2 bg-slate-50">📁 {csvFileName ? csvFileName : "Tap to Choose CSV File"}</button>
                  </div></div>
                </div>
                {csvErrors.length > 0 && (
                  <div className="bg-red-50 border border-red-100 rounded-xl p-3 mt-4 text-xs text-red-700 space-y-1"><b>⚠️ {csvErrors.length} rows had errors:</b>{csvErrors.slice(0,5).map((e,i)=><p key={i}>• {e}</p>)}</div>
                )}
                {csvRows.length > 0 && (
                  <div className="mt-4">
                    <div className="flex justify-between items-center"><h3 className="font-bold text-sm">👀 Preview ({csvRows.length} voters)</h3><button onClick={()=>{setCsvRows([]); setCsvFileName(""); if(fileRef.current) fileRef.current.value="";}} className="text-red-500 text-xs font-bold">Clear</button></div>
                    <div className="border rounded-xl overflow-hidden mt-2 max-h-[220px] overflow-y-auto">
                      <table className="w-full text-xs"><thead className="bg-slate-50 sticky top-0"><tr><th className="text-left p-2">Name</th><th className="text-left p-2">Admission</th><th className="text-left p-2">DOB</th><th className="text-left p-2">Class</th></tr></thead>
                      <tbody>{csvRows.slice(0,50).map((r,i)=><tr key={i} className="border-t"><td className="p-2 font-bold truncate max-w-[120px]">{r.name}</td><td className="p-2">{r.admissionNo}</td><td className="p-2">{r.dob}</td><td className="p-2">{r.className}</td></tr>)}</tbody></table>
                    </div>
                    <button onClick={handleBulkUpload} className="w-full bg-green-600 text-white py-3.5 rounded-xl font-bold mt-3">✅ Confirm & Register All {csvRows.length} Voters</button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {previewCand && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setPreviewCand(null)}>
          <div className="absolute inset-0 bg-black/60"></div>
          <div className="relative bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {previewCand.image ? <img src={previewCand.image} className="w-full h-64 object-cover" /> : <div className="w-full h-48 bg-blue-100 flex items-center justify-center text-6xl">👤</div>}
            <div className="p-5">
              <div className="flex justify-between items-start"><div><div className="flex items-center gap-2"><span className="bg-blue-900 text-white text-xs font-black px-2.5 py-1 rounded-full">BALLOT No. {String(previewCand.number || 1).padStart(2,"0")}</span><span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-1 rounded-full">✓ VERIFIED</span></div><h3 className="font-black text-xl text-blue-900 mt-2">{previewCand.name}</h3><p className="text-xs text-slate-500">{previewCand.form} • Head Prefect Candidate</p></div><button onClick={() => setPreviewCand(null)} className="w-8 h-8 bg-slate-100 rounded-full font-bold">✕</button></div>
              {previewCand.speech && <div className="mt-3"><p className="text-xs font-bold text-slate-500">🗣️ SPEECH</p><p className="text-sm text-slate-700 leading-relaxed mt-1 bg-slate-50 p-3 rounded-xl italic">"{previewCand.speech}"</p></div>}
              <button onClick={() => setPreviewCand(null)} className="w-full bg-blue-900 text-white py-3 rounded-xl font-bold mt-4">Close Preview</button>
            </div>
          </div>
        </div>
      )}  {/* BOTTOM NAV - Mobile - NOW WITH RESULTS */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-20">
        <div className="grid grid-cols-5">
          {[
            {id:"dashboard",icon:"📊",l:"Home"},
            {id:"candidates",icon:"🏆",l:"Candidates"},
            {id:"voters",icon:"👥",l:"Voters"},
            {id:"register",icon:"➕",l:"Add"},
            {id:"results",icon:"📈",l:"Results"},
          ].map(m => {
            const active = tab === m.id;
            const onClick = () => { if (m.id === "results") navigate("/results"); else setTab(m.id); };
            return (
              <button key={m.id} onClick={onClick} className={`py-2.5 flex flex-col items-center gap-0.5 ${active ? "text-blue-900" : "text-slate-400"}`}>
                <span className="text-xl">{m.icon}</span><span className="text-[10px] font-bold">{m.l}</span>{active && <span className="w-6 h-1 bg-yellow-400 rounded-full"></span>}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
