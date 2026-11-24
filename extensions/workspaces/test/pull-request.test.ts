import { expect, it } from 'vitest'
import { pullRequestOfCommit } from '../server.ts'

const pull = (number: number, sha: string, state = 'open', merged_at: string | null = null) => ({
  number,
  html_url: `https://github.com/o/r/pull/${number}`,
  state,
  merged_at,
  head: { sha },
})

it('names the pull request whose head is the tip, with its state', () => {
  expect(
    pullRequestOfCommit([pull(1, 'old', 'closed', '2026-01-01'), pull(2, 'tip')], 'tip'),
  ).toEqual({
    number: 2,
    url: 'https://github.com/o/r/pull/2',
    state: 'open',
  })
  expect(pullRequestOfCommit([pull(3, 'tip', 'closed', '2026-01-01')], 'tip')?.state).toBe('merged')
  expect(pullRequestOfCommit([pull(4, 'tip', 'closed')], 'tip')?.state).toBe('closed')
  expect(pullRequestOfCommit([], 'tip')).toBeNull()
})
