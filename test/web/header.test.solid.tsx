import type { ConversationId } from '@earendil-works/pi-durable'
import { settle } from '@ui-sdk/core/testing'
import { flush } from 'solid-js'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { FakeSource } from './fake-source.ts'

const harness = vi.hoisted(() => ({ sources: [] as FakeSource[] }))
vi.mock('../../web/src/sdk/client.ts', async () => {
  const { createStore } = await import('../../web/src/sdk/store.ts')
  const { createRegistry } = await import('../../web/src/sdk/registry.ts')
  const { createUiState } = await import('../../web/src/sdk/ui-state.ts')
  const store = createStore({
    eventSource: (url) => {
      const stream = new FakeSource(url)
      harness.sources.push(stream)
      return stream
    },
    fetch: async () => Response.json({ ok: true }),
  })
  return {
    store,
    registry: createRegistry(),
    uiState: createUiState(undefined),
    api: {},
    reportCompact: () => {},
  }
})
vi.stubGlobal('matchMedia', () => ({
  matches: true,
  addEventListener() {},
  removeEventListener() {},
}))

import { Header } from '../../web/src/app/header.solid.tsx'
import { registry, store } from '../../web/src/sdk/client.ts'
import {
  ConversationTitle,
  ConversationTitleAside,
  ConversationTitleBelow,
  provide,
} from '../../web/src/sdk/types.ts'
import { renderSolid } from './solid-dom-setup.ts'

const tick = () => vi.advanceTimersByTimeAsync(10)
beforeEach(async () => {
  vi.useFakeTimers()
  store.start()
  harness.sources[0].open()
  harness.sources[0].send('conversations', [
    { id: 1, title: 'main' },
    { id: 7, title: 'Fix PR #12 review' },
  ] as never)
  await tick()
})
afterEach(() => {
  store.show(undefined)
  flush()
  store.stop()
  vi.useRealTimers()
})

const header = () => document.querySelector<HTMLElement>('[data-ui="conversation-header"]')!

async function shown(id: number, provides: unknown[]) {
  await registry.setLoaders({
    'extensions/titles/web.solid.tsx': async () => ({ default: { provides } }),
  })
  registry.receiveSystem()
  store.show(id as ConversationId)
  renderSolid(() => <Header />)
  flush()
  await tick()
  vi.useRealTimers()
  await settle()
  flush()
}

it('renders the title, the aside after the number and a line under the title from their providers', async () => {
  await shown(7, [
    provide(ConversationTitle, (props) => <em>{props.title.toUpperCase()}</em>),
    provide(ConversationTitleAside, (props) => <a href="#pr">chip of #{props.conversation}</a>),
    provide(ConversationTitleBelow, (props) => <span>about #{props.conversation}</span>),
  ])
  expect(header().querySelector('em')?.textContent).toBe('FIX PR #12 REVIEW')
  expect(header().querySelector('a[href="#pr"]')?.textContent).toBe('chip of #7')
  expect(header().textContent).toMatch(/#7chip of #7/)
  expect(header().querySelector('[data-ui="conversation-title-below"]')?.textContent).toBe(
    'about #7',
  )
})

it('keeps the plain title and one row when nothing provides the points', async () => {
  await shown(7, [])
  expect(header().textContent).toContain('Fix PR #12 review')
  expect(header().querySelector('em')).toBeNull()
  const below = header().querySelector('[data-ui="conversation-title-below"]')
  expect(below?.childNodes.length ?? 0).toBe(0)
})

it('shows no line under the root conversation', async () => {
  await shown(1, [provide(ConversationTitleBelow, () => <span>about the root</span>)])
  expect(header().querySelector('[data-ui="conversation-title-below"]')).toBeNull()
})
