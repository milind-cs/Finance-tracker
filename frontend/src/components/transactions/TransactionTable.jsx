import { useState } from 'react'
import { formatCurrency, formatDate } from '../../utils/formatters'

const PAGE_SIZE = 20

export default function TransactionTable({ transactions, onEdit, onDelete }) {
  const [sort, setSort] = useState({ key: 'date', dir: -1 })
  const [page, setPage] = useState(0)

  const sorted = [...transactions].sort((a, b) => {
    const av = a[sort.key], bv = b[sort.key]
    if (av < bv) return -sort.dir
    if (av > bv) return sort.dir
    return 0
  })
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const visible = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

  const toggle = (key) => setSort((s) => ({ key, dir: s.key === key ? -s.dir : -1 }))
  const arrow = (key) => sort.key === key ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''

  if (transactions.length === 0) {
    return <p className="text-gray-500 text-sm text-center py-12">No transactions yet. Add one!</p>
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-gray-800">
        <table className="w-full text-sm">
          <thead className="bg-gray-900 text-gray-400 text-xs uppercase">
            <tr>
              {['date','name','type','category','amount','notes'].map((k) => (
                <th key={k} onClick={() => toggle(k)} className="px-4 py-3 text-left cursor-pointer hover:text-white select-none">
                  {k.charAt(0).toUpperCase() + k.slice(1)}{arrow(k)}
                </th>
              ))}
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {visible.map((t) => (
              <tr key={t.id} className="hover:bg-gray-900/50 transition-colors">
                <td className="px-4 py-3 text-gray-300 whitespace-nowrap">{formatDate(t.date)}</td>
                <td className="px-4 py-3 text-white font-medium max-w-[160px] truncate">{t.name || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${t.type === 'income' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {t.type}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-300">{t.category}</td>
                <td className={`px-4 py-3 font-medium tabular-nums ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </td>
                <td className="px-4 py-3 text-gray-400 max-w-xs truncate">{t.notes || '—'}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button onClick={() => onEdit(t)} className="text-gray-400 hover:text-indigo-400 mr-3 text-base transition-colors">✏️</button>
                  <button onClick={() => onDelete(t)} className="text-gray-400 hover:text-red-400 text-base transition-colors">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-400">
          <span>{transactions.length} transactions</span>
          <div className="flex gap-2">
            <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className="px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-40">Prev</button>
            <span className="px-3 py-1">{page + 1} / {pages}</span>
            <button onClick={() => setPage((p) => Math.min(pages - 1, p + 1))} disabled={page >= pages - 1} className="px-3 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </div>
  )
}
