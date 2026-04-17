export default function SummaryCard({ title, value, sub, color = 'text-white' }) {
  return (
    <div className="bg-gray-900 rounded-2xl p-5 flex flex-col gap-1 shadow">
      <p className="text-xs text-gray-400 uppercase tracking-wider">{title}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-500">{sub}</p>}
    </div>
  )
}
