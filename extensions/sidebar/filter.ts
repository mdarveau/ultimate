const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function firstMatch<Id>(
  ids: readonly Id[],
  matches: (id: Id) => boolean,
  nested: (id: Id, closed: boolean) => readonly Id[],
  closed: boolean,
): Id | undefined {
  for (const id of ids) {
    if (matches(id)) return id
    const found = firstMatch(nested(id, closed), matches, nested, closed)
    if (found !== undefined) return found
  }
  return undefined
}

export function conversationFilter(query: string) {
  const words = fold(query).split(/\s+/).filter(Boolean)
  if (!words.length) return undefined
  return (conversation: { id: number; title?: string }, feature?: string) => {
    const text = fold(`${conversation.title ?? ''} #${conversation.id} ${feature ?? ''}`)
    return words.every((word) => text.includes(word))
  }
}
