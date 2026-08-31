import '@testing-library/jest-dom'
import type { ReactNode } from 'react'
import { vi } from 'vitest'

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');

  return {
    ...actual,
    useNavigate: () => vi.fn(),
    useLocation: () => ({ pathname: '/', state: {} }),
    useParams: () => ({}),
    Link: ({ children, to }: { children: ReactNode; to: string }) =>
      Object.assign(document.createElement('a'), {
        href: to,
        textContent: String(children),
      }),
  };
});

Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  },
  writable: true,
})