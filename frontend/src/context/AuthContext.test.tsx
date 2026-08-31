import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AuthProvider, useAuth } from '../context/AuthContext'
import { authService } from '../api/authService'
import { tokenStorage } from '../utils/tokenStorage'

vi.mock('../api/authService')
vi.mock('../utils/tokenStorage')

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('provides login function that sets token and user', async () => {
    const mockUser = { id: '1', name: 'Test', email: 'test@test.com', role: 'user', createdAt: '', updatedAt: '' }
    const mockToken = 'fake-token'

    ;(authService.login as Mock).mockResolvedValue({ accessToken: mockToken, user: mockUser })
    ;(tokenStorage.set as Mock).mockImplementation(() => {})

    function TestComponent() {
      const { login, user } = useAuth()
      return (
        <div>
          <span data-testid="user">{user ? 'logged' : 'guest'}</span>
          <button onClick={() => login('test@test.com', 'password')}>Login</button>
        </div>
      )
    }

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    expect(screen.getByTestId('user').textContent).toBe('guest')

    fireEvent.click(screen.getByText('Login'))

    await waitFor(() => {
      expect(screen.getByTestId('user').textContent).toBe('logged')
    })

    expect(authService.login).toHaveBeenCalledWith({ email: 'test@test.com', password: 'password' })
    expect(tokenStorage.set).toHaveBeenCalledWith(mockToken)
  })

  it('provides logout function that clears token and user', async () => {
    const mockUser = { id: '1', name: 'Test', email: 'test@test.com', role: 'user', createdAt: '', updatedAt: '' }
    const mockToken = 'fake-token'

    ;(authService.login as Mock).mockResolvedValue({ accessToken: mockToken, user: mockUser })
    ;(authService.logout as Mock).mockResolvedValue(undefined)
    ;(tokenStorage.set as Mock).mockImplementation(() => {})
    ;(tokenStorage.remove as Mock).mockImplementation(() => {})

    function TestComponent() {
      const { login, logout, user } = useAuth()
      return (
        <div>
          <span data-testid="user">{user ? 'logged' : 'guest'}</span>
          <button onClick={() => login('test@test.com', 'password')}>Login</button>
          <button onClick={logout}>Logout</button>
        </div>
      )
    }

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    fireEvent.click(screen.getByText('Login'))
    await waitFor(() => {
      expect(screen.getByTestId('user').textContent).toBe('logged')
    })

    fireEvent.click(screen.getByText('Logout'))
    await waitFor(() => {
      expect(screen.getByTestId('user').textContent).toBe('guest')
    })

    expect(authService.logout).toHaveBeenCalled()
    expect(tokenStorage.remove).toHaveBeenCalled()
  })

  it('isAdmin returns true for admin role', async () => {
    const mockUser = { id: '1', name: 'Admin', email: 'admin@test.com', role: 'admin', createdAt: '', updatedAt: '' }
    const mockToken = 'fake-token'

    ;(authService.login as Mock).mockResolvedValue({ accessToken: mockToken, user: mockUser })
    ;(tokenStorage.set as Mock).mockImplementation(() => {})

    function TestComponent() {
      const { login, isAdmin } = useAuth()
      return (
        <div>
          <span data-testid="is-admin">{isAdmin ? 'true' : 'false'}</span>
          <button onClick={() => login('admin@test.com', 'password')}>Login</button>
        </div>
      )
    }

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    )

    expect(screen.getByTestId('is-admin').textContent).toBe('false')

    fireEvent.click(screen.getByText('Login'))

    await waitFor(() => {
      expect(screen.getByTestId('is-admin').textContent).toBe('true')
    })
  })
})