import { useEffect, useState, useCallback } from 'react'
import { useBudgets } from '../hooks/useBudgets'
import client from '../api/client'
import BudgetCard from '../components/budgets/BudgetCard'
import BudgetForm from '../components/budgets/BudgetForm'
import ConfirmDialog from '../components/shared/ConfirmDialog'
import MonthPicker from '../components/shared/MonthPicker'
import TopBar from '../components/layout/TopBar'
import { currentMonth } from '../utils/formatters'

export default function Budgets() {
  const [month, setMonth] = useState(currentMonth())
  const [summary, setSummary] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const { budgets, loading, fetchBudgets, createBudget, updateBudget, deleteBudget } = useBudgets()

  const reload = useCallback(async () => {
    await fetchBudgets(month)
    const { data } = await client.get('/summary', { params: { month } })
    setSummary(data)
  }, [month, fetchBudgets])

  useEffect(() => { reload() }, [reload])

  const spentFor = (category) => {
    if (!summary) return 0
    const found = summary.by_category.find((b) => b.category.toLowerCase() === category.toLowerCase())
    return found ? found.total : 0
  }

  const openAdd = () => { setEditTarget(null); setFormOpen(true) }
  const openEdit = (b) => { setEditTarget(b); setFormOpen(true) }

  const handleSave = async (body) => {
    if (editTarget) await updateBudget(editTarget.id, body)
    else await createBudget(body)
    await reload()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteBudget(deleteTarget.id)
    setDeleteTarget(null)
    await reload()
  }

  const unbudgetedCategories = summary?.by_category
    .filter((c) => !budgets.some((b) => b.category.toLowerCase() === c.category.toLowerCase()))
    .map((c) => c.category) || []

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Budgets">
        <MonthPicker value={month} onChange={setMonth} />
        <button onClick={openAdd} className="px-4 py-2 rounded-xl text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-medium">
          + Add Budget
        </button>
      </TopBar>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3].map((i) => <div key={i} className="h-32 bg-gray-900 rounded-2xl animate-pulse" />)}
          </div>
        ) : budgets.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-12">No budgets set for this month. Click "Add Budget" to get started.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {budgets.map((b) => (
              <BudgetCard key={b.id} budget={b} spent={spentFor(b.category)} onEdit={openEdit} onDelete={setDeleteTarget} />
            ))}
          </div>
        )}

        {unbudgetedCategories.length > 0 && (
          <div className="bg-amber-900/20 border border-amber-700/40 rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-amber-400 mb-2">Unbudgeted Categories</h3>
            <p className="text-xs text-gray-400 mb-3">You have spending in these categories with no budget set:</p>
            <div className="flex flex-wrap gap-2">
              {unbudgetedCategories.map((c) => (
                <span key={c} className="px-2.5 py-1 rounded-lg bg-amber-900/40 text-amber-300 text-xs">{c}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      <BudgetForm open={formOpen} onClose={() => setFormOpen(false)} onSave={handleSave} initial={editTarget} defaultMonth={month} />
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Budget"
        message="Remove this budget? Your transactions won't be affected."
      />
    </div>
  )
}
