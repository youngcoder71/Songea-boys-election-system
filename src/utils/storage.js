// Songea Boys - storage.js - Real: Candidate = Photo + Name + Class + Speech
const VOTERS_KEY = "sb_voters";
const CANDIDATES_KEY = "sb_candidates";
const VOTES_KEY = "sb_votes";
const CLOSED_KEY = "sb_closed";
const SESSION_KEY = "sb_session";

const load = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) { alert("⚠️ Photo too big! Use a smaller photo."); } };

const DEFAULT_VOTERS = [
  { name: "Test Student", admissionNo: "SB/2024/001", dob: "2008-09-03", className: "Form 4A", form: "Form 4A", hasVoted: false },
  { name: "Demo Voter", admissionNo: "SB/2024/002", dob: "2009-01-15", className: "Form 4B", form: "Form 4B", hasVoted: false },
];

export function initData() {
  if (localStorage.getItem(CANDIDATES_KEY) === null) save(CANDIDATES_KEY, []);
  if (!localStorage.getItem(VOTERS_KEY)) save(VOTERS_KEY, DEFAULT_VOTERS);
  if (!localStorage.getItem(VOTES_KEY)) save(VOTES_KEY, []);
  if (localStorage.getItem(CLOSED_KEY) === null) localStorage.setItem(CLOSED_KEY, "false");
}
export function getVoters() { return load(VOTERS_KEY, []); }
export function getCandidates() { return load(CANDIDATES_KEY, []); }
export function getVotes() { return load(VOTES_KEY, []); }
export function getSession() {
  try {
    const s = localStorage.getItem(SESSION_KEY);
    if (s) return JSON.parse(s);
    if (localStorage.getItem("sb_admin") === "true" || localStorage.getItem("isAdmin") === "true") return { isAdmin: true, name: "Admin", admissionNo: "ADMIN001" };
  } catch {}
  return null;
}
export function setSession(s) { save(SESSION_KEY, s); }
export function logout() { localStorage.removeItem(SESSION_KEY); localStorage.removeItem("sb_admin"); localStorage.removeItem("isAdmin"); }
export function loginVoter(admissionNo, dob) {
  const v = getVoters().find(x => x.admissionNo.toUpperCase() === admissionNo.trim().toUpperCase() && x.dob === dob);
  if (!v) return null;
  const s = { ...v, isAdmin: false };
  setSession(s); return s;
}
export function getVoterByAdmission(admissionNo) {
  return getVoters().find(v => v.admissionNo.toUpperCase() === (admissionNo||"").trim().toUpperCase()) || null;
}
export function addVoter({ name, admissionNo, dob, className, form }) {
  const voters = getVoters();
  const adm = admissionNo.trim().toUpperCase();
  if (voters.some(v => v.admissionNo.toUpperCase() === adm)) return { success: false, msg: `❌ ${adm} already exists!` };
  voters.push({ name, admissionNo: adm, dob, className: className || form || "Form 4A", form: form || className || "Form 4A", hasVoted: false });
  save(VOTERS_KEY, voters);
  return { success: true };
}
export function bulkAddVoters(rows) {
  const voters = getVoters(); let added = 0, skipped = 0;
  for (const r of rows) {
    const adm = (r.admissionNo || "").trim().toUpperCase();
    if (!adm || voters.some(v => v.admissionNo.toUpperCase() === adm)) { skipped++; continue; }
    voters.push({ name: r.name, admissionNo: adm, dob: r.dob, className: r.className || r.form || "Form 4A", form: r.form || r.className || "Form 4A", hasVoted: false });
    added++;
  }
  save(VOTERS_KEY, voters);
  return { added, skipped };
}
export function deleteVoter(admissionNo) {
  const id = String(admissionNo);
  save(VOTERS_KEY, getVoters().filter(v => v.admissionNo !== id && v.id !== id));
}
export function getResults() {
  const voters = getVoters(); const candidates = getCandidates(); const votes = getVotes();
  const totalVotes = votes.length;
  const results = candidates.map(c => {
    const count = votes.filter(v => v.candidateId === c.id || v.candidateId === c.name).length;
    return { ...c, votes: count, percentage: totalVotes ? Math.round((count / totalVotes) * 100) : 0 };
  });
  const votedCount = voters.filter(v => v.hasVoted).length;
  const turnout = voters.length ? Math.round((votedCount / voters.length) * 100) : 0;
  return { totalVotes, turnout, results, voters, candidates, votes };
}
export function isElectionClosed() { return localStorage.getItem(CLOSED_KEY) === "true"; }
export function closeElection() { localStorage.setItem(CLOSED_KEY, "true"); }
export function openElection() { localStorage.setItem(CLOSED_KEY, "false"); }
export function resetElection() {
  save(VOTES_KEY, []);
  save(VOTERS_KEY, getVoters().map(v => ({ ...v, hasVoted: false })));
  localStorage.setItem(CLOSED_KEY, "false");
}
export function castVote(voterAdmissionNo, candidateId) {
  const votes = getVotes();
  votes.push({ voterId: voterAdmissionNo, voterAdmissionNo, candidateId, at: new Date().toISOString() });
  save(VOTES_KEY, votes);
  save(VOTERS_KEY, getVoters().map(v => v.admissionNo === voterAdmissionNo ? { ...v, hasVoted: true } : v));
  return { success: true };
}
// --- CANDIDATES: Photo + Name + Class + Speech ONLY ---
export function addCandidate({ name, form, className, speech, image, photo }) {
  const list = getCandidates();
  const nc = {
    id: Date.now().toString(),
    number: list.length + 1,
    name: (name||"").trim(),
    form: form || className || "Form 4A",
    className: className || form || "Form 4A",
    speech: speech || "",
    image: image || photo || "",
    photo: photo || image || "",
    createdAt: new Date().toISOString(),
    status: "Approved",
  };
  list.push(nc); save(CANDIDATES_KEY, list); return { success: true, candidate: nc };
}
export function deleteCandidate(id) { save(CANDIDATES_KEY, getCandidates().filter(c => c.id !== id)); }
export function saveVoters(v) { save(VOTERS_KEY, v); }
export function saveCandidates(c) { save(CANDIDATES_KEY, c); }
export function saveVotes(v) { save(VOTES_KEY, v); }
export function hasVoted(admissionNo) { const v = getVoterByAdmission(admissionNo); return !!v?.hasVoted; }
