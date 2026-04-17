import { useState, useCallback } from 'react'
import client from '../api/client'

export function useTransactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchTransactions = useCallback(async (filters = {}) => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await client.get('/transactions', { params: filters })
      setTransactions(data)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load transactions')
    } finally {
      setLoading(false)
    }
  }, [])

  const createTransaction = useCallback(async (body) => {
    const { data } = await client.post('/transactions', body)
    return data
  }, [])

  const updateTransaction = useCallback(async (id, body) => {
    const { data } = await client.put(`/transactions/${id}`, body)
    return data
  }, [])

  const deleteTransaction = useCallback(async (id) => {
    await client.delete(`/transactions/${id}`)
  }, [])

  const importCSV = useCallback(async (file) => {
    const form = new FormData()
    form.append('file', file)
    const { data } = await client.post('/transactions/import', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  }, [])

  const exportCSV = useCallback(async () => {
    const response = await client.get('/transactions/export', { responseType: 'blob' })
    const url = URL.createObjectURL(response.data)
    const a = document.createElement('a')
    a.href = url
    a.download = `transactions_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }, [])

  return { transactions, loading, error, fetchTransactions, createTransaction, updateTransaction, deleteTransaction, importCSV, exportCSV }
}
