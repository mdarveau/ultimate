import { Search, X } from '@lucide/solid'
import { Show } from 'solid-js'
import { Button } from '@/components/ui/button.solid.tsx'
import { Input } from '@/components/ui/input.solid.tsx'
import { Kbd } from '@/components/ui/kbd.solid.tsx'

const field = () => document.querySelector<HTMLInputElement>('[data-sidebar-filter]')

export function focusFilter(openSidebar: () => void) {
  const shown = field()
  if (shown && !shown.closest('[inert]')) return shown.focus()
  openSidebar()
  requestAnimationFrame(() => requestAnimationFrame(() => field()?.focus()))
}

export function FilterBox(props: {
  query: string
  empty: boolean
  onChange: (query: string) => void
  onOpenFirst: () => void
}) {
  let input: HTMLInputElement | undefined
  return (
    <div class="mx-2 mb-1">
      <div class="group/filter flex h-7 min-w-0 items-center gap-1.5 rounded-md px-2 text-muted-foreground/70 transition-colors focus-within:bg-sidebar-accent/60 focus-within:text-foreground hover:bg-sidebar-accent/40">
        <Search aria-hidden="true" class="size-3 shrink-0" />
        <Input
          aria-label="Filter conversations"
          class="h-auto min-w-0 flex-1 rounded-none border-0 bg-transparent p-0 font-sans text-[12px] text-foreground shadow-none placeholder:text-muted-foreground/60 focus-visible:ring-0"
          data-sidebar-filter
          onKeyDown={(event: KeyboardEvent) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              if (props.query) props.onChange('')
              else input?.blur()
            }
            if (event.key === 'Enter' && !event.isComposing && props.query) props.onOpenFirst()
          }}
          onValueChange={(value: string) => props.onChange(value)}
          placeholder="Filter conversations"
          ref={(element: HTMLInputElement) => {
            input = element
          }}
          value={props.query}
        />
        <Show
          when={props.query}
          fallback={<Kbd class="max-md:hidden group-focus-within/filter:hidden">/</Kbd>}
        >
          <Button
            aria-label="Clear the filter"
            class="size-4 shrink-0 rounded-sm font-normal hover:text-foreground"
            onClick={() => props.onChange('')}
            size={null}
            variant={null}
          >
            <X aria-hidden="true" class="size-3" />
          </Button>
        </Show>
      </div>
      <Show when={props.empty}>
        <output class="block px-2 pt-1 pb-1.5 font-mono text-[10px] text-muted-foreground/70">
          No conversation matches
        </output>
      </Show>
    </div>
  )
}
