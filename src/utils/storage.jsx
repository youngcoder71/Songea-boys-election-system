import { initialVoters } from "../data/voters";
import { initialCandidates } from "../data/candidates";

const VOTERS_KEY = "songea_voters";
const CANDIDATES_KEY = "songea_candidates";
const ELECTION_KEY = "songea_election_closed";

// Setup first time
export function initData() {
  if (!localStorage.getItem(VOTERS_KEY)) {
    localStorage.setItem(VOTERS_KEY, JSON.stringify(initialVoters));
  }
  if (!localStorage.getItem(CANDIDATES_KEY)) {
    localStorage.setItem(CANDIDATES_KEY, JSON.stringify(initialCandidates));
  }
  if (!localStorage.getItem(ELECTION_KEY)) {
    localStorage.setItem(ELECTION_KEY, "false");
  }
}

// Get all voters
export function getVoters() {
  return JSON.parse(localStorage.getItem(VOTERS_KEY) || "[]");
}

// Get all candidates
export function getCandidates() {
  return JSON.parse(localStorage.getItem(CANDIDATES_KEY) || "[]");
}

// Find voter by Admission No
export function findVoter(admissionNo) {
  const voters = getVoters();
  return voters.find(
    (v) => v.admissionNo.toLowerCase() === admissionNo.trim().toLowerCase()
  );
}

// Vote - Blocks double voting
export function castVote(admissionNo, candidateId) {
  const voters = getVoters();
  const candidates = getCandidates();

  const voter = voters.find(
    (v) => v.admissionNo.toLowerCase() === admissionNo.trim().toLowerCase()
  );

  if (!voter) return { success: false, message: "Admission No not found!" };
  if (voter.hasVoted) return { success: false, message: "You have already voted!" };
  if (isElectionClosed()) return { success: false, message: "Election is closed!" };

  // Mark voter as voted
  voter.hasVoted = true;
  voter.votedFor = candidateId;

  // Add vote to candidate
  const candidate = candidates.find((c) => c.id === candidateId);
  if (candidate) candidate.votes += 1;

  localStorage.setItem(VOTERS_KEY, JSON.stringify(voters));
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify(candidates));

  return { success: true, message: "Vote confirmed! Asante!" };
}

// Results + Winner logic
export function getResults() {
  const candidates = getCandidates();
  const voters = getVoters();
  const totalVoted = voters.filter((v) => v.hasVoted).length;
  const totalVoters = voters.length;

  // Sort by votes
  const sorted = [...candidates].sort((a, b) => b.votes - a.votes);
  const winner = sorted[0];
  const loser = sorted[1];

  return {
    candidates: sorted,
    totalVoted,
    totalVoters,
    winner,
    loser,
    // Only declare when election closed
    headPrefect: isElectionClosed() ? winner : null,
    vicePrefect: isElectionClosed() ? loser : null,
  };
}

export function isElectionClosed() {
  return localStorage.getItem(ELECTION_KEY) === "true";
}

export function closeElection() {
  localStorage.setItem(ELECTION_KEY, "true");
}

export function resetElection() {
  localStorage.setItem(VOTERS_KEY, JSON.stringify(initialVoters));
  localStorage.setItem(CANDIDATES_KEY, JSON.stringify(initialCandidates));
  localStorage.setItem(ELECTION_KEY, "false");
}