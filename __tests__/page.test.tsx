import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import Home from '@/app/page'
import { setupFakeSupabase } from './helpers/fakeSupabase'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

test('Home ページに見出しが表示される', () => {
  setupFakeSupabase({ tasks: [] })

  render(<Home />)

  expect(
    screen.getByRole('heading', { level: 1, name: 'タスクカンバン' }),
  ).toBeDefined()
})
