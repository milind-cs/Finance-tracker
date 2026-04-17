export function groupByCategory(transactions) {
  const map = {}
  for (const t of transactions) {
    if (t.type === 'expense') {
      map[t.category] = (map[t.category] || 0) + t.amount
    }
  }
  return Object.entries(map)
    .map(([category, total]) => ({ category, total: Math.round(total * 100) / 100 }))
    .sort((a, b) => b.total - a.total)
}

export function groupByMonth(transactions) {
  const map = {}
  for (const t of transactions) {
    const m = t.date.slice(0, 7)
    if (!map[m]) map[m] = { month: m, income: 0, expenses: 0 }
    if (t.type === 'income') map[m].income += t.amount
    else map[m].expenses += t.amount
  }
  return Object.values(map).sort((a, b) => a.month.localeCompare(b.month))
}
