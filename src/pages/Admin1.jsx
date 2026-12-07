import { useState, useEffect, useMemo } from "react";

const VOTER_KEYS = ["sb_voters", "voters", "sb_election_voters"];
const CAND_KEYS = ["sb_candidates", "candidates", "sb_election_candidates"];
const VOTE_KEYS = ["sb_votes", "votes", "sb_results", "results", "sb_election_votes"];
function load(keys){ for(const k of keys){ try{ const v=localStorage.getItem(k); if(v){ const p=JSON.parse(v); if(Array.isArray(p)) return p; } }catch{} } return []; }
function save(keys,data){ keys.forEach(k=>{ try{ localStorage.setItem(k,JSON.stringify(data)); }catch{} }); }

export default function Admin(){
  const [voters,setVoters]=useState([]);
  const [candidates,setCandidates]=useState([]);
  const [votes,setVotes]=useState([]);
  const [tab,setTab]=useState("dashboard");
  const [search,setSearch]=useState("");
  const [filterPos,setFilterPos]=useState("All");
  const [showAddVoter,setShowAddVoter]=useState(false);
  const [showBulk,setShowBulk]=useState(false);
  const [showAddCand,setShowAddCand]=useState(false);
  const [msg,setMsg]=useState("");
  // Hamburger - only for mobile, sidebar is always visible on PC
  const [mobileOpen,setMobileOpen]=useState(false);

  const [vForm,setVForm]=useState({name:"",admissionNo:"",dob:"",form:"Form 1",gender:"Male"});
  const [bulkText,setBulkText]=useState("");
  const [cForm,setCForm]=useState({name:"",position:"Head Prefect",form:"Form 3",motto:""});

  useEffect(()=>{ setVoters(load(VOTER_KEYS)); setCandidates(load(CAND_KEYS)); setVotes(load(VOTE_KEYS)); },[]);
  const refresh=()=>{ setVoters(load(VOTER_KEYS)); setCandidates(load(CAND_KEYS)); setVotes(load(VOTE_KEYS)); };
  const getVotesFor=(c)=>votes.filter(v=>v.candidateId===c.id||v.candidateId===c.name||v.choice===c.id).length;
  const positions=useMemo(()=>["All",...new Set(candidates.map(c=>c.position).filter(Boolean))],[candidates]);
  const allPositions=useMemo(()=>{ const s=[...new Set(candidates.map(c=>c.position).filter(Boolean))]; return s.length?s:["Head Prefect","Deputy Head Prefect","Academic Prefect","Discipline Prefect","Sports Prefect","Entertainment Prefect"]; },[candidates]);
  const votedIds=useMemo(()=>new Set(votes.map(v=>v.voterId||v.admissionNo||v.voterAdmissionNo).filter(Boolean)),[votes]);
  const turnout=voters.length?Math.round((votedIds.size/voters.length)*100):0;
  const filteredVoters=useMemo(()=>voters.filter(v=>`${v.name} ${v.admissionNo} ${v.form||""}`.toLowerCase().includes(search.toLowerCase())),[voters,search]);
  const filteredCands=useMemo(()=>candidates.filter(c=>filterPos==="All"||c.position===filterPos),[candidates,filterPos]);
  const maxVotes=Math.max(1,...candidates.map(c=>getVotesFor(c)));
  const flash=(t)=>{ setMsg(t); setTimeout(()=>setMsg(""),3000); };
  const go=(t)=>{ setTab(t); setShowAddVoter(false); setShowBulk(false); setShowAddCand(false); setMobileOpen(false); };

  const addVoter=(e)=>{ e.preventDefault(); if(!vForm.name.trim()||!vForm.admissionNo.trim()||!vForm.dob) return flash("⚠️ Fill Name, Admission & DOB"); if(voters.some(v=>v.admissionNo.toLowerCase()===vForm.admissionNo.trim().toLowerCase())) return flash("❌ Admission already exists!"); const nv={id:Date.now().toString(),name:vForm.name.trim(),admissionNo:vForm.admissionNo.trim(),dob:vForm.dob,form:vForm.form,gender:vForm.gender,hasVoted:false}; const next=[...voters,nv]; setVoters(next); save(VOTER_KEYS,next); setVForm({name:"",admissionNo:"",dob:"",form:"Form 1",gender:"Male"}); setShowAddVoter(false); flash(`✅ ${nv.name} added`); };
  const addBulk=()=>{ if(!bulkText.trim()) return flash("⚠️ Paste voters first"); const lines=bulkText.split("\n").map(l=>l.trim()).filter(Boolean); let added=0,skipped=0; const next=[...voters]; for(const line of lines){ const p=line.split(",").map(s=>s.trim()); if(p.length<3){skipped++;continue;} const [name,admissionNo,dob,form]=p; if(!name||!admissionNo||!dob){skipped++;continue;} if(next.some(v=>v.admissionNo.toLowerCase()===admissionNo.toLowerCase())){skipped++;continue;} next.push({id:Date.now().toString()+Math.random(),name,admissionNo,dob,form:form||"Form 1",gender:"Male",hasVoted:false}); added++; } setVoters(next); save(VOTER_KEYS,next); setBulkText(""); setShowBulk(false); flash(`✅ Bulk: ${added} added, ${skipped} skipped`); };
  const handleBulkFile=(e)=>{ const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=(ev)=>setBulkText(ev.target.result); r.readAsText(f); };
  const deleteVoter=(id)=>{ if(!confirm("Delete voter?")) return; const n=voters.filter(v=>v.id!==id); setVoters(n); save(VOTER_KEYS,n); flash("🗑️ Voter deleted"); };
  const clearVotes=()=>{ if(!confirm("Reset ALL votes?")) return; setVotes([]); save(VOTE_KEYS,[]); flash("✅ Votes cleared"); };
  const addCandidate=(e)=>{ e.preventDefault(); if(!cForm.name.trim()) return flash("⚠️ Enter name"); const nc={id:Date.now().toString(),name:cForm.name.trim(),position:cForm.position,form:cForm.form,motto:cForm.motto,photo:""}; const n=[...candidates,nc]; setCandidates(n); save(CAND_KEYS,n); setCForm({name:"",position:"Head Prefect",form:"Form 3",motto:""}); setShowAddCand(false); flash(`✅ ${nc.name} added`); };
  const deleteCandidate=(id)=>{ if(!confirm("Delete candidate?")) return; const n=candidates.filter(c=>c.id!==id); setCandidates(n); save(CAND_KEYS,n); };
  const logout=()=>{ ["sb_session","sb_admin","isAdmin","session"].forEach(k=>localStorage.removeItem(k)); window.location.href="/admin-login"; };

  const inputCls="w-full border rounded-xl px-3 py-2.5 text-[13px] outline-none bg-slate-50 focus:bg-white focus:border-blue-600";

  // Sidebar content - reused for PC + Mobile drawer
  const SidebarContent = (
    <div className="h-full flex flex-col bg-[#0f172a] text-white">
      <div className="p-4 flex items-center gap-3 border-b border-white/10">
        <div className="w-10 h-10 shrink-0 bg-blue-600 rounded-xl flex items-center justify-center font-black text-lg">S</div>
        <div className="min-w-0"><p className="font-black text-[15px] leading-none truncate">Songea Boys</p><p className="text-[11px] text-slate-400 mt-1">Admin Panel</p></div>
        <button onClick={()=>setMobileOpen(false)} className="lg:hidden ml-auto w-8 h-8 bg-white/10 rounded-lg">✕</button>
      </div>

      <div className="flex-1 p-3 space-y-1 overflow-y-auto">
        <p className="px-3 pt-1 pb-1 text-[10px] font-black tracking-widest text-slate-500">MENU</p>
        {[
          {k:"dashboard",icon:"🏠",label:"Dashboard"},
          {k:"results",icon:"📊",label:"Results"},
          {k:"voters",icon:"👥",label:"Voters"},
          {k:"candidates",icon:"🏆",label:"Candidates"},
        ].map(n=>(
          <button key={n.k} onClick={()=>go(n.k)} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[14px] font-bold text-left transition ${tab===n.k?"bg-white text-slate-900 shadow":"text-slate-300 hover:bg-white/10 hover:text-white"}`}>
            <span className="text-[18px]">{n.icon}</span>{n.label}
            {tab===n.k && <span className="ml-auto w-2 h-2 bg-blue-600 rounded-full" />}
          </button>
        ))}

        <p className="px-3 pt-5 pb-1 text-[10px] font-black tracking-widest text-slate-500">QUICK ACTIONS</p>
        <button onClick={()=>{setTab("voters"); setShowAddVoter(true); setShowBulk(false); setMobileOpen(false);}} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[14px] font-bold text-left text-emerald-300 hover:bg-emerald-500/20"><span className="text-[18px]">➕</span>Add Voter</button>
        <button onClick={()=>{setTab("voters"); setShowBulk(true); setShowAddVoter(false); setMobileOpen(false);}} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[14px] font-bold text-left text-amber-300 hover:bg-amber-500/20"><span className="text-[18px]">📥</span>Bulk Upload</button>
        <button onClick={()=>{setTab("candidates"); setShowAddCand(true); setMobileOpen(false);}} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[14px] font-bold text-left text-purple-300 hover:bg-purple-500/20"><span className="text-[18px]">🏆</span>Add Candidate</button>
      </div>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="bg-white/10 rounded-xl p-3"><p className="text-[11px] text-slate-300">Voter Turnout</p><p className="font-black text-xl leading-none mt-1">{turnout}% <span className="text-[11px] font-bold text-slate-400">• {votedIds.size}/{voters.length}</span></p><div className="h-2 bg-white/20 rounded-full mt-2 overflow-hidden"><div className="h-full bg-emerald-400 rounded-full" style={{width:`${turnout}%`}} /></div></div>
        <button onClick={refresh} className="w-full bg-white/10 hover:bg-white/20 py-2.5 rounded-xl text-[13px] font-bold">↻ Refresh</button>
        <button onClick={logout} className="w-full bg-red-600 hover:bg-red-700 py-2.5 rounded-xl text-[13px] font-bold">Logout</button>
      </div>
    </div>
  );return (
    <div className="h-screen w-screen overflow-hidden bg-[#f0f4ff] font-sans flex text-slate-800">
      {/* ===== PC / LARGE SCREEN SIDEBAR - Always visible ===== */}
      <aside className="hidden lg:block w-[260px] shrink-0 h-full overflow-hidden">{SidebarContent}</aside>

      {/* ===== MOBILE DRAWER - Hamburger opens this ===== */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={()=>setMobileOpen(false)} />
          <aside className="relative w-[280px] max-w-[85vw] h-full shadow-2xl animate-[slideIn_0.2s_ease-out]">{SidebarContent}</aside>
        </div>
      )}

      {/* ===== MAIN - No page scroll ===== */}
      <main className="flex-1 min-w-0 h-full overflow-hidden flex flex-col">
        {/* Top bar with Hamburger - ONLY on mobile */}
        <div className="shrink-0 bg-white border-b px-3 sm:px-4 py-3 flex items-center gap-3">
          <button onClick={()=>setMobileOpen(true)} className="lg:hidden w-10 h-10 shrink-0 bg-slate-900 text-white rounded-xl text-[18px] font-black">☰</button>
          <div className="min-w-0 flex-1">
            <h1 className="font-black text-[16px] sm:text-[18px] leading-none truncate capitalize">{tab} {tab==="dashboard" && "Overview"}</h1>
            <p className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">Songea Boys Election • {new Date().toLocaleDateString()}</p>
          </div>
          <span className="hidden sm:flex items-center gap-1.5 bg-emerald-100 text-emerald-700 text-[11px] font-bold px-2.5 py-2 rounded-lg shrink-0"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> LIVE</span>
          {tab==="voters" && <><button onClick={()=>{setShowAddVoter(!showAddVoter); setShowBulk(false);}} className="bg-slate-900 text-white px-3 py-2 rounded-lg text-[12px] font-bold shrink-0">+ Voter</button><button onClick={()=>{setShowBulk(!showBulk); setShowAddVoter(false);}} className="bg-blue-600 text-white px-3 py-2 rounded-lg text-[12px] font-bold shrink-0 hidden sm:block">📥 Bulk</button></>}
          {tab==="candidates" && <button onClick={()=>setShowAddCand(!showAddCand)} className="bg-slate-900 text-white px-3 py-2 rounded-lg text-[12px] font-bold shrink-0">+ Candidate</button>}
        </div>

        {msg && <div className="mx-3 sm:mx-4 mt-2 shrink-0 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-3 py-2 text-[12px] font-bold text-center truncate">{msg}</div>}

        <div className="flex-1 min-h-0 px-3 sm:px-4 py-3 flex flex-col gap-3 overflow-hidden">
          {/* STATS */}
          <div className="shrink-0 grid grid-cols-4 gap-2 sm:gap-3">
            {[
              {label:"Voters",value:voters.length,icon:"👥",sub:`${votedIds.size} voted`,cls:"text-blue-700",bg:"bg-blue-50"},
              {label:"Votes",value:votes.length,icon:"🗳️",sub:`${turnout}% turnout`,cls:"text-emerald-700",bg:"bg-emerald-50"},
              {label:"Candidates",value:candidates.length,icon:"🏆",sub:`${allPositions.length} positions`,cls:"text-amber-700",bg:"bg-amber-50"},
              {label:"Not Voted",value:voters.length-votedIds.size,icon:"⏳",sub:"Pending",cls:"text-rose-700",bg:"bg-rose-50"},
            ].map(s=>(
              <div key={s.label} className="bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-3 shadow-sm border border-slate-100 overflow-hidden">
                <div className={`w-7 h-7 sm:w-8 sm:h-8 ${s.bg} rounded-lg flex items-center justify-center text-[15px] mb-1.5`}>{s.icon}</div>
                <p className={`text-[18px] sm:text-[22px] font-black ${s.cls} leading-none truncate`}>{s.value}</p>
                <p className="text-[11px] sm:text-[12px] font-bold truncate">{s.label}</p><p className="text-[10px] text-slate-400 truncate">{s.sub}</p>
              </div>
            ))}
          </div>

          {/* FORMS */}
          {(showAddVoter && tab==="voters") && (
            <form onSubmit={addVoter} className="shrink-0 bg-blue-50 border border-blue-100 rounded-xl p-3 grid grid-cols-2 md:grid-cols-6 gap-2 items-end">
              <input value={vForm.name} onChange={e=>setVForm({...vForm,name:e.target.value})} placeholder="Full Name *" className={inputCls} />
              <input value={vForm.admissionNo} onChange={e=>setVForm({...vForm,admissionNo:e.target.value})} placeholder="Admission *" className={inputCls} />
              <input type="date" value={vForm.dob} onChange={e=>setVForm({...vForm,dob:e.target.value})} className={inputCls} />
              <select value={vForm.form} onChange={e=>setVForm({...vForm,form:e.target.value})} className={inputCls}><option>Form 1</option><option>Form 2</option><option>Form 3</option><option>Form 4</option></select>
              <select value={vForm.gender} onChange={e=>setVForm({...vForm,gender:e.target.value})} className={inputCls}><option>Male</option><option>Female</option></select>
              <div className="flex gap-2"><button className="flex-1 bg-emerald-600 text-white py-2.5 rounded-lg font-bold text-[12px]">Save</button><button type="button" onClick={()=>setShowAddVoter(false)} className="px-3 py-2.5 bg-white border rounded-lg text-[12px] font-bold">✕</button></div>
            </form>
          )}
          {(showBulk && tab==="voters") && (
            <div className="shrink-0 bg-amber-50 border border-amber-200 rounded-xl p-3 flex flex-col sm:flex-row gap-2">
              <div className="flex-1 min-w-0"><p className="text-[12px] font-black">📥 Bulk: Name, Admission, DOB, Form per line</p><textarea value={bulkText} onChange={e=>setBulkText(e.target.value)} rows={2} placeholder="John Doe, SB/2024/001, 2008-09-03, Form 2" className="w-full border rounded-lg p-2 text-[12px] mt-1 bg-white outline-none font-mono" /></div>
              <div className="flex sm:flex-col gap-2 shrink-0"><label className="bg-white border px-3 py-2 rounded-lg text-[12px] font-bold cursor-pointer text-center">📄 Upload CSV<input type="file" accept=".csv,.txt" onChange={handleBulkFile} className="hidden" /></label><button onClick={addBulk} className="bg-amber-500 text-white px-4 py-2 rounded-lg text-[12px] font-black">Add All</button><button onClick={()=>setShowBulk(false)} className="px-3 py-2 bg-white border rounded-lg text-[12px] font-bold">✕</button></div>
            </div>
          )}
          {(showAddCand && tab==="candidates") && (
            <form onSubmit={addCandidate} className="shrink-0 bg-purple-50 border border-purple-100 rounded-xl p-3 grid grid-cols-2 md:grid-cols-5 gap-2 items-end">
              <input value={cForm.name} onChange={e=>setCForm({...cForm,name:e.target.value})} placeholder="Candidate Name *" className={inputCls} />
              <select value={cForm.position} onChange={e=>setCForm({...cForm,position:e.target.value})} className={inputCls}>{allPositions.map(p=><option key={p}>{p}</option>)}</select>
              <select value={cForm.form} onChange={e=>setCForm({...cForm,form:e.target.value})} className={inputCls}><option>Form 1</option><option>Form 2</option><option>Form 3</option><option>Form 4</option></select>
              <input value={cForm.motto} onChange={e=>setCForm({...cForm,motto:e.target.value})} placeholder="Motto" className={inputCls} />
              <div className="flex gap-2"><button className="flex-1 bg-purple-600 text-white py-2.5 rounded-lg font-bold text-[12px]">Save</button><button type="button" onClick={()=>setShowAddCand(false)} className="px-3 py-2.5 bg-white border rounded-lg text-[12px] font-bold">✕</button></div>
            </form>
          )}
{/* MAIN GRID - fits screen */}
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-5 gap-3 overflow-hidden">
            <div className="lg:col-span-3 min-h-0 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
              <div className="shrink-0 px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 border-b">
                <h2 className="font-black text-[13px] sm:text-[14px] truncate">{tab==="voters"?"👥 Voters":tab==="candidates"?"🏆 Candidates":tab==="results"?"📊 Results":"📊 Live Results + Voters"}</h2>
                {(tab==="dashboard"||tab==="results") && <select value={filterPos} onChange={e=>setFilterPos(e.target.value)} className="border rounded-lg px-2 py-1.5 text-[11px] font-bold outline-none bg-slate-50 shrink-0">{positions.map(p=><option key={p}>{p}</option>)}</select>}
                {tab==="voters" && <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search..." className="w-[140px] sm:w-[180px] border rounded-lg px-2.5 py-1.5 text-[12px] outline-none bg-slate-50" />}
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-2.5">
                {(tab==="dashboard"||tab==="results") && (
                  <>
                    {filteredCands.length===0 && <p className="text-[13px] text-slate-400 text-center py-6">No candidates yet. Go to Candidates → Add Candidate.</p>}
                    {filteredCands.map(c=>{ const count=getVotesFor(c); const pct=maxVotes?Math.round((count/maxVotes)*100):0; const peers=candidates.filter(x=>x.position===c.position); const leading=count>0&&count===Math.max(...peers.map(x=>getVotesFor(x))); return (
                      <div key={c.id} className="flex items-center gap-2.5">
                        <div className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-black text-[13px] overflow-hidden">{c.photo?<img src={c.photo} className="w-full h-full object-cover" alt="" />:c.name?.[0]}</div>
                        <div className="flex-1 min-w-0"><div className="flex justify-between gap-2"><p className="font-bold text-[13px] truncate">{c.name} {leading && <span className="text-[9px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full ml-1">LEADING 👑</span>}</p><p className="font-black text-[13px] shrink-0">{count}</p></div><p className="text-[11px] text-slate-400 truncate">{c.position} {c.form?`• ${c.form}`:""} {c.motto?`• "${c.motto}"`:""}</p><div className="h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden"><div className="h-full bg-blue-600 rounded-full" style={{width:`${pct}%`}} /></div></div>
                      </div> ); })}
                    {tab==="dashboard" && <div className="pt-2 border-t"><p className="text-[11px] font-black text-slate-500 mb-2">RECENT VOTERS • {filteredVoters.length}</p>{filteredVoters.slice(0,5).map((v,i)=>{ const voted=votedIds.has(v.id)||votedIds.has(v.admissionNo); return <div key={v.id||i} className="flex justify-between py-1.5 border-b border-slate-50 text-[12px]"><span className="font-bold truncate">{v.name} <span className="text-slate-400 font-normal">• {v.admissionNo}</span></span><span className={voted?"text-emerald-600 font-bold":"text-slate-400"}>{voted?"✅ Voted":"⏳ Pending"}</span></div>; })}</div>}
                  </>
                )}
                {tab==="voters" && (
                  <>
                    {filteredVoters.length===0 && <p className="text-[13px] text-slate-400 text-center py-6">No voters. Click + Voter or Bulk Upload.</p>}
                    {filteredVoters.map((v,i)=>{ const voted=votedIds.has(v.id)||votedIds.has(v.admissionNo); return <div key={v.id||i} className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3 py-2"><div className="min-w-0"><p className="font-bold text-[13px] truncate">{v.name}</p><p className="text-[11px] text-slate-500 truncate">{v.admissionNo} • {v.dob} • {v.form}</p></div><div className="flex items-center gap-2 shrink-0"><span className={`text-[11px] font-bold px-2 py-1 rounded-full ${voted?"bg-emerald-100 text-emerald-700":"bg-white text-slate-400"}`}>{voted?"✅ Voted":"⏳ Pending"}</span><button onClick={()=>deleteVoter(v.id)} className="text-rose-600 text-[11px] font-bold px-2 py-1 hover:bg-rose-50 rounded-lg">🗑️</button></div></div>; })}
                  </>
                )}
                {tab==="candidates" && (
                  <>
                    {candidates.length===0 && <p className="text-[13px] text-slate-400 text-center py-6">No candidates. Click + Candidate.</p>}
                    {candidates.map(c=>(<div key={c.id} className="flex items-center gap-2.5 border rounded-xl p-2.5"><div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-black overflow-hidden">{c.photo?<img src={c.photo} className="w-full h-full object-cover" alt="" />:c.name?.[0]}</div><div className="flex-1 min-w-0"><p className="font-bold text-[13px] truncate">{c.name}</p><p className="text-[11px] text-slate-400 truncate">{c.position} • {c.form} {c.motto?`• "${c.motto}"`:""}</p></div><span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full text-[11px] font-black shrink-0">{getVotesFor(c)} votes</span><button onClick={()=>deleteCandidate(c.id)} className="text-rose-600 text-[11px] font-bold shrink-0">🗑️</button></div>))}
                  </>
                )}
              </div>
            </div>

            <div className="hidden lg:flex lg:col-span-2 min-h-0 bg-slate-900 text-white rounded-2xl flex-col overflow-hidden">
              <div className="shrink-0 px-4 py-3 border-b border-white/10 flex justify-between items-center"><h2 className="font-black text-[14px]">🏆 Current Winners</h2><button onClick={clearVotes} className="bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg text-[11px] font-bold">Reset Votes</button></div>
              <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
                {allPositions.map(pos=>{ const list=candidates.filter(c=>c.position===pos); if(!list.length) return null; const winner=[...list].sort((a,b)=>getVotesFor(b)-getVotesFor(a))[0]; return <div key={pos} className="flex items-center gap-2.5 bg-white/10 rounded-xl p-2.5"><div className="w-9 h-9 shrink-0 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center font-black text-[13px]">{winner.name?.[0]}</div><div className="flex-1 min-w-0"><p className="text-[10px] text-slate-400 font-bold uppercase truncate">{pos}</p><p className="font-bold text-[13px] truncate">{winner.name}</p></div><span className="bg-amber-400 text-slate-900 text-[11px] font-black px-2 py-1 rounded-full shrink-0">{getVotesFor(winner)}</span></div>; })}
                {candidates.length===0 && <p className="text-[12px] text-slate-400 text-center py-6">No winners yet.</p>}
              </div>
              <div className="shrink-0 p-3 border-t border-white/10 flex gap-2">
                <button onClick={()=>{ const t=candidates.map(c=>`${c.position} - ${c.name}: ${getVotesFor(c)} votes`).join("\n"); navigator.clipboard?.writeText(t); flash("📋 Copied!"); }} className="flex-1 bg-white text-slate-900 py-2 rounded-xl font-black text-[12px]">📋 Copy Results</button>
                <button onClick={()=>window.print()} className="flex-1 bg-white/10 hover:bg-white/20 py-2 rounded-xl font-bold text-[12px]">🖨️ Print</button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
