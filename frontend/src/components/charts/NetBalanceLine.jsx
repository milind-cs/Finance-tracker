import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from 'recharts'
import { formatCurrency, monthLabel } from '../../utils/formatters'

export default function NetBalanceLine({ data }) {
  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-48 text-gray-500 text-sm">No data yet</div>
  }
  const display = data.slice(-12).map((d) => ({
    label: monthLabel(d.month).split(' ')[0],
    net: Math.round((d.income - d.expenses) * 100) / 100,
  }))
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={display}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tickFormatter={(v) => `$${v}`} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} width={65} />
        <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: '#1f2937', border: 'none', borderRadius: 8 }} />
        <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="4 4" />
        <Line type="monotone" dataKey="net" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="Net Balance" />
      </LineChart>
    </ResponsiveContainer>
  )
}
