import { formatCurrency } from '../../utils/formatters'

export default function BudgetCard({ budget, spent, onEdit, onDelete }) {
  const pct = budget.limit > 0 ? Math.min(100, (spent / budget.limit) * 100) : 0
  const barColor = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-green-500'
  const textColor = pct >= 90 ? 'text-red-400' : pct >= 70 ? 'text-amber-400' : 'text-green-400'

  return (
    <div className="bg-gray-900 rounded-2xl p-5 shadow">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-white">{budget.category}</h3>
          <p className="text-xs text-gray-400 mt-0.5">Limit: {formatCurrency(budget.limit)}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => onEdit(budget)} className="text-gray-500 hover:text-indigo-400 text-sm transition-colors">✏️</button>
          <button onClick={() => onDelete(budget)} className="text-gray-500 hover:text-red-400 text-sm transition-colors">🗑️</button>
        </div>
      </div>

      <div className="h-2 bg-gray-800 rounded-full overflow-hidden mb-2">
        <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
      </div>

      <div className="flex justify-between text-xs">
        <span className={`font-medium ${textColor}`}>{formatCurrency(spent)} spent</span>
        <span className="text-gray-400">{formatCurrency(Math.max(0, budget.limit - spent))} left · {pct.toFixed(0)}%</span>
      </div>
    </div>
  )
}
