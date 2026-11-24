import type { ConversationId } from '@earendil-works/pi-durable'
import { ArrowUpRight } from '@lucide/solid'
import { For, Show } from 'solid-js'
import { cn, ROOT, useAction, useConversationSummary } from '@/sdk/solid'
import { PullRequestAction } from './refs.ts'
import type { PullRequest } from './refs.ts'
import { useGithubRepo } from './ui.solid.tsx'

const pullRequest = /\b(?:PR|pull request) #(\d+)\b/gi

function titleParts(title: string) {
  const parts: { text: string; number?: string }[] = []
  let last = 0
  for (const match of title.matchAll(pullRequest)) {
    parts.push({ text: title.slice(last, match.index) })
    parts.push({ text: match[0], number: match[1] })
    last = match.index + match[0].length
  }
  parts.push({ text: title.slice(last) })
  return parts
}

export function LinkedTitle(props: { title: string }) {
  const github = useGithubRepo()
  return (
    <Show when={github()} fallback={props.title}>
      {(repo) => (
        <For each={titleParts(props.title)} keyed={false}>
          {(part) => (
            <Show when={part().number} fallback={part().text}>
              {(number) => (
                <a
                  class="hover:underline"
                  data-pull-request={number()}
                  href={`https://${repo()}/pull/${number()}`}
                  rel="noreferrer"
                  target="_blank"
                >
                  {part().text}
                </a>
              )}
            </Show>
          )}
        </For>
      )}
    </Show>
  )
}

const pullStates: Record<PullRequest['state'], string> = {
  open: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  merged: 'bg-violet-500/12 text-violet-700 dark:text-violet-300',
  closed: 'bg-muted/60 text-muted-foreground',
}

const quietWithoutWorktreeOrGithub = () => {}

function chipOf(id: ConversationId) {
  const summary = useConversationSummary(() => id)
  const pull = useAction(
    PullRequestAction,
    { id },
    {
      conversation: ROOT,
      on: () => summary()?.inputAt,
      onError: quietWithoutWorktreeOrGithub,
    },
  )
  return (
    <Show when={pull.data()}>
      {(found) => (
        <a
          class={cn(
            'inline-flex shrink-0 items-center gap-0.5 rounded-sm px-1.5 font-mono text-[11px] leading-5 transition-opacity hover:opacity-80',
            pullStates[found().state],
          )}
          data-pull-request-chip={found().number}
          href={found().url}
          rel="noreferrer"
          target="_blank"
          title={`Pull request #${found().number} (${found().state}) on GitHub`}
        >
          PR #{found().number}
          <ArrowUpRight aria-hidden="true" class="size-3 opacity-70" />
        </a>
      )}
    </Show>
  )
}

export function PullRequestChip(props: { conversation: ConversationId }) {
  return (
    <Show when={props.conversation} keyed>
      {(id) => chipOf(id)}
    </Show>
  )
}
