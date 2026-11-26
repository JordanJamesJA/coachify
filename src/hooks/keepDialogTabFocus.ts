import type { KeyboardEvent } from 'react'

export function keepDialogTabFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab' || event.defaultPrevented) return

  const items = [...event.currentTarget.querySelectorAll<HTMLElement>(
    'a[href], button, input, select, textarea, summary, [tabindex]',
  )].filter((element) =>
    element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[inert]') &&
    element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible',
  )

  const first = items[0]
  const last = items.at(-1)
  const active = document.activeElement

  if (event.shiftKey ? active !== first : active !== last) return
  event.preventDefault()
  const next = event.shiftKey ? last : first
  next?.focus()
}
