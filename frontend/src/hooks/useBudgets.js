import { useState, useCallback } from 'react'
import client from '../api/client'

export function useBudgets() {
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchBudgets = useCallback(async (month) => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await client.get('/budgets', { params: month ? { month } : {} })
      setBudgets(data)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load budgets')
    } finally {
      setLoading(false)
    }
  }, [])

  const createBudget = useCallback(async (body) => {
    const { data } = await client.post('/budgets', body)
    return data
  }, [])

  const updateBudget = useCallback(async (id, body) => {
    const { data } = await client.put(`/budgets/${id}`, body)
    return data
  }, [])

  const deleteBudget = useCallback(async (id) => {
    await client.delete(`/budgets/${id}`)
  }, [])

  return { budgets, loading, error, fetchBudgets, createBudget, updateBudget, deleteBudget }
}
