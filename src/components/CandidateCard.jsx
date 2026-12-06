export default function CandidateCard({ candidate, selected, onSelect }) {
  return (
    <div
      onClick={onSelect}
      className={`bg-white p-4 rounded-2xl shadow cursor-pointer border-4 ${selected ? "border-blue-600" : "border-transparent"}`}
    >
      <img
        src={candidate.photo}
        alt={candidate.name}
        className="w-full h-48 object-cover rounded-xl bg-slate-200"
        onError={(e) => { e.target.src = "https://via.placeholder.com/400x300?text=" + candidate.name; }}
      />
      <h2 className="text-xl font-bold mt-3">{candidate.name}</h2>
      <p className="text-sm text-slate-500">{candidate.className}</p>
      <p className="text-sm mt-2">{candidate.manifesto}</p>

      <div className={`mt-3 p-2 text-center rounded-xl font-bold ${selected ? "bg-blue-600 text-white" : "bg-slate-100"}`}>
        {selected ? "✓ SELECTED" : "Click to Select"}
      </div>
    </div>
  );
}