import { ConversationTitle, ConversationTitleAside, defineWebExtension, provide } from '@/sdk/solid'
import { WorkspaceCall } from './call.solid.tsx'
import { LanderComposer } from './lander-composer.solid.tsx'
import { LandingNote } from './landing-note.solid.tsx'
import { LanderLogEntry, LanderReport } from './log.solid.tsx'
import { PullRequestLink } from './pull-request-link.solid.tsx'
import { LinkedTitle, PullRequestChip } from './pull-requests.solid.tsx'

export default defineWebExtension({
  composer: LanderComposer,
  link: PullRequestLink,
  tools: { workspace: WorkspaceCall },
  entries: {
    'lineage.note': LandingNote,
    'ultimate.lander': LanderLogEntry,
    'workspaces.lander-report': LanderReport,
  },
  provides: [
    provide(ConversationTitle, LinkedTitle),
    provide(ConversationTitleAside, PullRequestChip),
  ],
})
