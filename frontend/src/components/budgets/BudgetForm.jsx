import { useState, useEffect } from 'react'
import { Dialog } from '@headlessui/react'

const EXPENSE_CATEGORIES = ['Groceries', 'Dining', 'Utilities', 'Rent/Mortgage', 'Transport', 'Healthcare', 'Entertainment', 'Shopping', 'Travel', 'Education', 'Other']

const blank = { category: '', limit: '', month: '' }

export default function BudgetForm({ open, onClose, onSave, initial, defaultMonth }) {
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...initial, limit: String(initial.limit) } : { ...blank, month: defaultMonth || '' })
      setErrors({})
    }
  }, [open, initial, defaultMonth])

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.category.trim()) e.category = 'Required'
    if (!form.limit || isNaN(+form.limit) || +form.limit <= 0) e.limit = 'Enter a positive limit'
    if (!form.month) e.month = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      await onSave({ ...form, limit: parseFloat(form.limit) })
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
        <Dialog.Panel className="bg-gray-900 rounded-2xl p-6 w-full max-w-sm shadow-xl">
          <Dialog.Title className="text-lg font-semibold text-white mb-5">
            {initial ? 'Edit Budget' : 'Add Budget'}
          </Dialog.Title>
          <form onSubmit={submit} className="flex flex-col gap-4">
            {errors._ && <p className="text-red-400 text-sm">{errors._}</p>}

            <div>
              <label className="text-xs text-gray-400 block mb-1">Category</label>
              <input list="budget-categories" value={form.category} onChange={(e) => set('category', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Select or type" />
              <datalist id="budget-categories">
                {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c} />)}
              </datalist>
              {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1">Monthly Limit ($)</label>
              <input type="number" step="0.01" min="0.01" value={form.limit} onChange={(e) => set('limit', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="0.00" />
              {errors.limit && <p className="text-red-400 text-xs mt-1">{errors.limit}</p>}
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1">Month</label>
              <input type="month" value={form.month} onChange={(e) => set('month', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              {errors.month && <p className="text-red-400 text-xs mt-1">{errors.month}</p>}
            </div>

            <div className="flex gap-3 justify-end mt-1">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl text-sm bg-gray-800 hover:bg-gray-700 text-gray-200">Cancel</button>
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
