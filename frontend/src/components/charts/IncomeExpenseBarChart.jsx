import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts'
import { formatCurrency, monthLabel } from '../../utils/formatters'

export default function IncomeExpenseBarChart({ data }) {
  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-48 text-gray-500 text-sm">No data yet</div>
  }
  const display = data.slice(-6).map((d) => ({ ...d, label: monthLabel(d.month).split(' ')[0] }))
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={display} barCategoryGap="30%">
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(v) => `$${v}`} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} width={60} />
        <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: '#1f2937', border: 'none', borderRadius: 8 }} />
        <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12, color: '#9ca3af' }} />
        <Bar dataKey="income" name="Income" fill="#6366f1" radius={[4, 4, 0, 0]} />
        <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
