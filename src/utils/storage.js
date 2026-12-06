const VOTERS_KEY = 'songea_voters_V2'
const VOTES_KEY = 'songea_votes_V2'
const SESSION_KEY = 'songea_session_V2'
const CAND_KEY = 'songea_candidates_V2'

const demoVoters = [
  { admissionNo: 'SB/2023/001', name: 'Baraka Mushi', dob: '2008-05-12', className: 'Form 4A', hasVoted: false },
  { admissionNo: 'SB/2023/045', name: 'Juma Komba', dob: '2008-09-03', className: 'Form 4B', hasVoted: false },
  { admissionNo: 'SB/2024/112', name: 'Elia Mwalongo', dob: '2009-01-20', className: 'Form 3A', hasVoted: false },
  { admissionNo: 'SB/2024/098', name: 'Neema Mwenda', dob: '2009-04-15', className: 'Form 3C', hasVoted: false },
  { admissionNo: 'ADMIN001', name: 'Election Admin', dob: '2000-01-01', className: 'Staff', hasVoted: false, isAdmin: true },
]

const demoCandidates = [
  { id: 'c1', name: 'Daniel Sanga', position: 'President', className: 'Form 4A', party: 'Unity Party', symbol: '🦁', manifesto: 'Better food, more sports, and clean dorms.', votes: 0 },
  { id: 'c2', name: 'Amina Juma', position: 'President', className: 'Form 4B', party: 'Progress Party', symbol: '🌟', manifesto: 'More library books, WiFi in study hall, and fair rules.', votes: 0 },
  { id: 'c3', name: 'Kelvin Mrema', position: 'Vice President', className: 'Form 3A', party: 'Unity Party', symbol: '🦁', manifesto: 'Help every student be heard.', votes: 0 },
  { id: 'c4', name: 'Grace Lyimo', position: 'Vice President', className: 'Form 3B', party: 'Progress Party', symbol: '🌟', manifesto: 'Discipline with respect.', votes: 0 },
]

export function initData() {
  if (!localStorage.getItem(VOTERS_KEY)) localStorage.setItem(VOTERS_KEY, JSON.stringify(demoVoters))
  if (!localStorage.getItem(CAND_KEY)) localStorage.setItem(CAND_KEY, JSON.stringify(demoCandidates))
  if (!localStorage.getItem(VOTES_KEY)) localStorage.setItem(VOTES_KEY, JSON.stringify([]))
}

export function getVoters() { return JSON.parse(localStorage.getItem(VOTERS_KEY) || '[]') }
export function getCandidates() { return JSON.parse(localStorage.getItem(CAND_KEY) || '[]') }
export function getVotes() { return JSON.parse(localStorage.getItem(VOTES_KEY) || '[]') }

export function loginVoter(admissionNo, dob) {
  const voters = getVoters()
  console.log('Trying login:', admissionNo, dob, 'Voters:', voters)
  const voter = voters.find(v => v.admissionNo.toLowerCase() === admissionNo.toLowerCase().trim() && v.dob === dob.trim())
  if (!voter) return null
  localStorage.setItem(SESSION_KEY, JSON.stringify(voter))
  return voter
}

export function getSession() { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') }
export function logout() { localStorage.removeItem(SESSION_KEY) }

export function castVote(voterAdmissionNo, candidateId) {
  const voters = getVoters()
  const voter = voters.find(v => v.admissionNo === voterAdmissionNo)
  if (!voter) return { success: false, msg: 'Voter not found' }
  if (voter.hasVoted) return { success: false, msg: 'You already voted' }
  voter.hasVoted = true
  localStorage.setItem(VOTERS_KEY, JSON.stringify(voters))
  const candidates = getCandidates()
  const cand = candidates.find(c => c.id === candidateId)
  if (cand) cand.votes += 1
  localStorage.setItem(CAND_KEY, JSON.stringify(candidates))
  const votes = getVotes()
  const receipt = { id: 'VOTE-' + Date.now().toString().slice(-6), voterName: voter.name, admissionNo: voter.admissionNo, candidateName: cand?.name, position: cand?.position, time: new Date().toLocaleString() }
  votes.push(receipt)
  localStorage.setItem(VOTES_KEY, JSON.stringify(votes))
  localStorage.setItem('songea_last_receipt_V2', JSON.stringify(receipt))
  return { success: true, receipt }
}

export function getResults() {
  const candidates = getCandidates()
  const votes = getVotes()
  const voters = getVoters()
  const totalVotes = votes.length
  const totalVoters = voters.filter(v => !v.isAdmin).length
  const votedCount = voters.filter(v => v.hasVoted && !v.isAdmin).length
  const results = candidates.map(c => ({
    ...c,
    percentage: totalVotes > 0 ? Math.round((c.votes / totalVotes) * 100) : 0
  }))
  return { results, totalVotes, totalVoters, votedCount, turnout: totalVoters > 0 ? Math.round((votedCount / totalVoters) * 100) : 0 }
}

export function isElectionClosed() {
  return localStorage.getItem('songea_election_closed_V2') === 'true'
}

export function getElectionStats() {
  return getResults()
}

export function resetElection() {
  localStorage.removeItem(VOTERS_KEY)
  localStorage.removeItem(VOTES_KEY)
  localStorage.removeItem(CAND_KEY)
  localStorage.removeItem(SESSION_KEY)
  localStorage.removeItem('songea_last_receipt_V2')
  initData()
}

export function closeElection() {
  localStorage.setItem('songea_election_closed_V2', 'true')
  return true
}

export function openElection() {
  localStorage.setItem('songea_election_closed_V2', 'false')
  return false
}

// --- VOTER REGISTRATION (Admin) ---
export function addVoter(newVoter) {
  const voters = getVoters();
  if (voters.find(v => v.admissionNo === newVoter.admissionNo.toUpperCase().trim())) {
    return { success: false, msg: "Admission No. already exists!" };
  }
  voters.push({ ...newVoter, admissionNo: newVoter.admissionNo.toUpperCase().trim(), hasVoted: false, isAdmin: false });
  localStorage.setItem(VOTERS_KEY, JSON.stringify(voters));
  return { success: true };
}

export function bulkAddVoters(list) {
  const voters = getVoters();
  let added = 0, skipped = 0;
  list.forEach(v => {
    const adm = v.admissionNo.toUpperCase().trim();
    if (!voters.find(x => x.admissionNo === adm)) {
      voters.push({ ...v, admissionNo: adm, hasVoted: false, isAdmin: false });
      added++;
    } else skipped++;
  });
  localStorage.setItem(VOTERS_KEY, JSON.stringify(voters));
  return { added, skipped };
}

export function deleteVoter(admissionNo) {
  let voters = getVoters();
  voters = voters.filter(v => v.admissionNo !== admissionNo);
  localStorage.setItem(VOTERS_KEY, JSON.stringify(voters));
}
