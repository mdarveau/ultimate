import { defineWebExtension, hasSidebar } from '@/sdk/solid'
import { focusFilter } from './filter-box.solid.tsx'
import { Conversations, Seen } from './sidebar.solid.tsx'
import { UltimateButton, UltimateWordmark } from './ultimate.solid.tsx'

export default defineWebExtension({
  slots: {
    sidebar: Conversations,
    'titlebar.brand': [UltimateWordmark],
    'titlebar.left': [{ component: UltimateButton, order: 100 }],
    overlay: [Seen],
  },
  commands: [
    {
      id: 'sidebar.filter',
      title: 'Find a conversation…',
      group: 'Conversations',
      keys: '/',
      when: () => hasSidebar(),
      run: (context) => focusFilter(context.openSidebar),
    },
  ],
})
