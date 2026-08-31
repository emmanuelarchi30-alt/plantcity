import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useFetch } from '../hooks/useFetch'

describe('useFetch', () => {
  it('returns data when fetch succeeds', async () => {
    const mockData = [{ id: '1', name: 'Test' }]
    const fetchFn = vi.fn().mockResolvedValue(mockData)

    const { result } = renderHook(() => useFetch(fetchFn, []))

    expect(result.current.isLoading).toBe(true)
    expect(result.current.data).toBeNull()

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.data).toEqual(mockData)
    expect(result.current.error).toBeNull()
  })

  it('returns error when fetch fails with network error', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('Network error'))

    const { result } = renderHook(() => useFetch(fetchFn, []))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.data).toBeNull()
    expect(result.current.error).toBe('Error de red. Verifica tu conexión.')
  })

  it('returns error for 400 status', async () => {
    const fetchFn = vi.fn().mockRejectedValue({
      response: { status: 400, data: { message: 'Datos inválidos' } },
    })

    const { result } = renderHook(() => useFetch(fetchFn, []))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.error).toBe('Datos inválidos')
  })

  it('returns error for 401 status', async () => {
    const fetchFn = vi.fn().mockRejectedValue({
      response: { status: 401, data: { message: 'No autorizado' } },
    })

    const { result } = renderHook(() => useFetch(fetchFn, []))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.error).toBe('No autorizado. Inicia sesión nuevamente.')
  })

  it('returns error for 403 status', async () => {
    const fetchFn = vi.fn().mockRejectedValue({
      response: { status: 403, data: { message: 'Prohibido' } },
    })

    const { result } = renderHook(() => useFetch(fetchFn, []))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.error).toBe('No tienes permisos para realizar esta acción')
  })

  it('returns error for 404 status', async () => {
    const fetchFn = vi.fn().mockRejectedValue({
      response: { status: 404, data: { message: 'No encontrado' } },
    })

    const { result } = renderHook(() => useFetch(fetchFn, []))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.error).toBe('No encontrado')
  })

  it('returns error for 409 status', async () => {
    const fetchFn = vi.fn().mockRejectedValue({
      response: { status: 409, data: { message: 'Conflicto' } },
    })

    const { result } = renderHook(() => useFetch(fetchFn, []))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.error).toBe('Conflicto')
  })

  it('calls refetch when requested', async () => {
    const mockData = [{ id: '1' }]
    const fetchFn = vi.fn().mockResolvedValue(mockData)

    const { result } = renderHook(() => useFetch(fetchFn, []))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(fetchFn).toHaveBeenCalledTimes(1)

    act(() => {
      result.current.refetch()
    })

    await waitFor(() => {
      expect(fetchFn).toHaveBeenCalledTimes(2)
    })
  })

  it('does not loop when fetchFn is recreated on each render', async () => {
    const fetchFn = vi.fn().mockResolvedValue([{ id: '1', name: 'Test' }])

    const { rerender } = renderHook(
      ({ value }) => useFetch(() => fetchFn(value), []),
      { initialProps: { value: 1 } }
    )

    await waitFor(() => {
      expect(fetchFn).toHaveBeenCalledTimes(1)
    })

    rerender({ value: 2 })

    await waitFor(() => {
      expect(fetchFn).toHaveBeenCalledTimes(1)
    })
  })
})