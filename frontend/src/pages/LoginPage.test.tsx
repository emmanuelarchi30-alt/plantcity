import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import type { ReactElement } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { LoginPage } from '../pages/LoginPage'
import { AuthProvider } from '../context/AuthContext'
import { authService } from '../api/authService'
import { tokenStorage } from '../utils/tokenStorage'

vi.mock('../api/authService')
vi.mock('../utils/tokenStorage')
vi.mock('../utils/toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  },
}))

const renderWithProviders = (ui: ReactElement) => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        {ui}
      </AuthProvider>
    </BrowserRouter>
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(tokenStorage.get as Mock).mockReturnValue(null)
  })

  it('renders login form with email and password fields', () => {
    renderWithProviders(<LoginPage />)

    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Contraseña')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it('shows validation errors for empty fields', async () => {
    renderWithProviders(<LoginPage />)

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    await waitFor(() => {
      expect(screen.getByText('El email es obligatorio')).toBeInTheDocument()
      expect(screen.getByText('La contraseña es obligatoria')).toBeInTheDocument()
    })
  })

  it('shows error for invalid email format', async () => {
    renderWithProviders(<LoginPage />)

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'invalid-email' } })
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    await waitFor(() => {
      expect(screen.getByText('Email inválido')).toBeInTheDocument()
    })
  })

  it('calls authService.login on valid submit', async () => {
    const mockUser = { id: '1', name: 'Test', email: 'test@test.com', role: 'user', createdAt: '', updatedAt: '' }
    const mockToken = 'fake-token'

    ;(authService.login as Mock).mockResolvedValue({ accessToken: mockToken, user: mockUser })
    ;(tokenStorage.set as Mock).mockImplementation(() => {})

    renderWithProviders(<LoginPage />)

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@test.com' } })
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    await waitFor(() => {
      expect(authService.login).toHaveBeenCalledWith({
        email: 'test@test.com',
        password: 'password123',
      })
    })
  })

  it('shows error when login fails with 401', async () => {
    ;(authService.login as Mock).mockRejectedValue({
      response: { status: 401, data: { message: 'Credenciales inválidas' } },
    })

    renderWithProviders(<LoginPage />)

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@test.com' } })
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'wrong' } })
    fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

    await waitFor(() => {
      expect(screen.getByText('Credenciales inválidas')).toBeInTheDocument()
    })
  })

  it('has link to register page', () => {
    renderWithProviders(<LoginPage />)

    expect(screen.getByRole('link', { name: 'Regístrate' })).toBeInTheDocument()
  })
})