import { useEffect, useState, useCallback } from 'react'
import { useTransactions } from '../hooks/useTransactions'
import TransactionTable from '../components/transactions/TransactionTable'
import TransactionForm from '../components/transactions/TransactionForm'
import ConfirmDialog from '../components/shared/ConfirmDialog'
import CSVImportButton from '../components/transactions/CSVImportButton'
import MonthPicker from '../components/shared/MonthPicker'
import TopBar from '../components/layout/TopBar'
import { currentMonth } from '../utils/formatters'

export default function Transactions() {
  const [month, setMonth] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const { transactions, loading, fetchTransactions, createTransaction, updateTransaction, deleteTransaction, importCSV, exportCSV } = useTransactions()

  const reload = useCallback(() => fetchTransactions(month ? { month } : {}), [month, fetchTransactions])

  useEffect(() => { reload() }, [reload])

  const openAdd = () => { setEditTarget(null); setFormOpen(true) }
  const openEdit = (t) => { setEditTarget(t); setFormOpen(true) }

  const handleSave = async (body) => {
    if (editTarget) await updateTransaction(editTarget.id, body)
    else await createTransaction(body)
    await reload()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteTransaction(deleteTarget.id)
    setDeleteTarget(null)
    await reload()
  }

  const handleImport = async (file) => {
    const res = await importCSV(file)
    await reload()
    return res
  }

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Transactions">
        <MonthPicker value={month} onChange={setMonth} />
        <CSVImportButton onImport={handleImport} />
        <button onClick={exportCSV} className="px-4 py-2 rounded-xl text-sm bg-gray-800 hover:bg-gray-700 text-gray-200 font-medium">
          📤 Export CSV
        </button>
        <button onClick={openAdd} className="px-4 py-2 rounded-xl text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-medium">
          + Add
        </button>
      </TopBar>

      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-gray-900 rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <TransactionTable transactions={transactions} onEdit={openEdit} onDelete={setDeleteTarget} />
        )}
      </div>

      <TransactionForm open={formOpen} onClose={() => setFormOpen(false)} onSave={handleSave} initial={editTarget} />
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Transaction"
        message={`Delete this transaction? This cannot be undone.`}
      />
    </div>
  )
}
