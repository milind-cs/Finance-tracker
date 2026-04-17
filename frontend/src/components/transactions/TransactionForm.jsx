import { useState, useEffect } from 'react'
import { Dialog } from '@headlessui/react'

const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Other Income'],
  expense: ['Groceries', 'Dining', 'Utilities', 'Rent/Mortgage', 'Transport', 'Healthcare', 'Entertainment', 'Shopping', 'Travel', 'Education', 'Other'],
}

const blank = { name: '', amount: '', type: 'expense', category: '', date: '', notes: '' }

export default function TransactionForm({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...initial, amount: String(initial.amount) } : { ...blank, date: new Date().toISOString().slice(0, 10) })
      setErrors({})
    }
  }, [open, initial])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.amount || isNaN(+form.amount) || +form.amount <= 0) e.amount = 'Enter a positive amount'
    if (!form.date) e.date = 'Required'
    if (!form.category.trim()) e.category = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      await onSave({ ...form, amount: parseFloat(form.amount) })
      onClose()
    } catch (err) {
      setErrors({ _: err.response?.data?.error || 'Save failed' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/60" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="bg-gray-900 rounded-2xl p-6 w-full max-w-md shadow-xl">
          <Dialog.Title className="text-lg font-semibold text-white mb-5">
            {initial ? 'Edit Transaction' : 'Add Transaction'}
          </Dialog.Title>
          <form onSubmit={submit} className="flex flex-col gap-4">
            {errors._ && <p className="text-red-400 text-sm">{errors._}</p>}

            <div>
              <label className="text-xs text-gray-400 block mb-1">Name</label>
              <input type="text" value={form.name} onChange={(e) => set('name', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Netflix, Whole Foods run" />
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
            </div>

            <div className="flex gap-4">
              <label className={`flex-1 flex items-center gap-2 cursor-pointer px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-colors ${form.type === 'income' ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                <input type="radio" className="sr-only" value="income" checked={form.type === 'income'} onChange={() => { set('type', 'income'); set('category', '') }} />
                ↑ Income
              </label>
              <label className={`flex-1 flex items-center gap-2 cursor-pointer px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-colors ${form.type === 'expense' ? 'border-red-500 bg-red-500/10 text-red-400' : 'border-gray-700 text-gray-400 hover:border-gray-600'}`}>
                <input type="radio" className="sr-only" value="expense" checked={form.type === 'expense'} onChange={() => { set('type', 'expense'); set('category', '') }} />
                ↓ Expense
              </label>
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1">Amount</label>
              <input type="number" step="0.01" min="0.01" value={form.amount} onChange={(e) => set('amount', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="0.00" />
              {errors.amount && <p className="text-red-400 text-xs mt-1">{errors.amount}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1">Category</label>
              <input list="categories" value={form.category} onChange={(e) => set('category', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Select or type category" />
              <datalist id="categories">
                {(CATEGORIES[form.type] || []).map((c) => <option key={c} value={c} />)}
              </datalist>
              {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1">Date</label>
              <input type="date" value={form.date} onChange={(e) => set('date', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1">Notes (optional)</label>
              <textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={2}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
            </div>

            <div className="flex gap-3 justify-end mt-1">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-sm bg-gray-800 hover:bg-gray-700 text-gray-200">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-medium disabled:opacity-50">
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  )
}
