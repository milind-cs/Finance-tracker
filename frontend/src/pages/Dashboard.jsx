import { useEffect, useState } from 'react'
import client from '../api/client'
import SummaryCard from '../components/shared/SummaryCard'
import MonthPicker from '../components/shared/MonthPicker'
import SpendingPieChart from '../components/charts/SpendingPieChart'
import IncomeExpenseBarChart from '../components/charts/IncomeExpenseBarChart'
import NetBalanceLine from '../components/charts/NetBalanceLine'
import TopBar from '../components/layout/TopBar'
import { formatCurrency, currentMonth } from '../utils/formatters'

export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth())
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    client.get('/summary', { params: { month } })
      .then((r) => setSummary(r.data))
      .finally(() => setLoading(false))
  }, [month])

  const netColor = !summary ? 'text-white' : summary.net_balance >= 0 ? 'text-green-400' : 'text-red-400'

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Dashboard">
        <MonthPicker value={month} onChange={setMonth} />
      </TopBar>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {loading ? (
          <div className="grid grid-cols-3 gap-4">
            {[1,2,3].map((i) => <div key={i} className="h-24 bg-gray-900 rounded-2xl animate-pulse" />)}
          </div>
        ) : summary ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SummaryCard title="Total Income" value={formatCurrency(summary.total_income)} color="text-green-400" />
              <SummaryCard title="Total Expenses" value={formatCurrency(summary.total_expenses)} color="text-red-400" />
              <SummaryCard title="Net Balance" value={formatCurrency(summary.net_balance)} color={netColor} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-gray-900 rounded-2xl p-5 shadow">
                <h3 className="text-sm font-semibold text-gray-300 mb-4">Spending by Category</h3>
                <SpendingPieChart data={summary.by_category} />
              </div>
              <div className="bg-gray-900 rounded-2xl p-5 shadow">
                <h3 className="text-sm font-semibold text-gray-300 mb-4">Income vs. Expenses (Last 6 Months)</h3>
                <IncomeExpenseBarChart data={summary.monthly} />
              </div>
            </div>

            <div className="bg-gray-900 rounded-2xl p-5 shadow">
              <h3 className="text-sm font-semibold text-gray-300 mb-4">Net Balance Trend (Last 12 Months)</h3>
              <NetBalanceLine data={summary.monthly} />
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}
