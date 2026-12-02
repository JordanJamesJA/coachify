import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import './Dropdown.css'

export type DropdownOption<Value extends string> = { value: Value; label: string }

type DropdownProps<Value extends string> = {
  className?: string
  label: string
  options: readonly DropdownOption<Value>[]
  value: Value
  open: boolean
  variant?: 'default' | 'compact' | 'dark'
  portalContainer?: HTMLElement | null
  onOpenChange: (open: boolean) => void
  onChange: (value: Value) => void
}

function positionPanel(trigger: HTMLButtonElement, panel: HTMLDivElement, list: HTMLUListElement, compact: boolean) {
  const gutter = 8
  const gap = 6
  const maxHeight = compact ? 240 : 320
  const bounds = trigger.getBoundingClientRect()
  const { clientWidth, clientHeight } = document.documentElement
  const width = Math.min(Math.max(bounds.width, compact ? 144 : 220), clientWidth - 2 * gutter)
  const left = Math.max(gutter, Math.min(bounds.left, clientWidth - width - gutter))
  const anchorBottom = Math.min(clientHeight - gutter, bounds.bottom)
  const anchorTop = Math.max(gutter, bounds.top)
  const below = clientHeight - anchorBottom - gap - gutter
  const above = anchorTop - gap - gutter
  panel.style.width = `${width}px`
  const showAbove = below < Math.min(list.scrollHeight + 2, maxHeight) && above > below

  panel.style.left = `${left}px`
  panel.style.maxHeight = `${Math.max(0, Math.min(maxHeight, showAbove ? above : below))}px`
  panel.style.top = showAbove ? 'auto' : `${anchorBottom + gap}px`
  panel.style.bottom = showAbove ? `${clientHeight - anchorTop + gap}px` : 'auto'
  panel.dataset.placement = showAbove ? 'above' : 'below'
}

export default function Dropdown<Value extends string>({
  label, options, value, open, variant = 'default', portalContainer, onOpenChange, onChange, className,
}: DropdownProps<Value>) {
  const listId = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const optionList = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)
  const selected = Math.max(0, options.findIndex((option) => option.value === value))

  useLayoutEffect(() => {
    if (!open) return

    function reposition() {
      if (!trigger.current || !panel.current || !optionList.current) return
      const bounds = trigger.current.getBoundingClientRect()
      if (bounds.bottom <= 0 || bounds.top >= document.documentElement.clientHeight) onOpenChange(false)
      else positionPanel(trigger.current, panel.current, optionList.current, variant === 'compact')
    }

    reposition()
    window.addEventListener('resize', reposition)
    window.addEventListener('scroll', reposition, true)
    return () => {
      window.removeEventListener('resize', reposition)
      window.removeEventListener('scroll', reposition, true)
    }
  }, [open, onOpenChange, variant])

  useLayoutEffect(() => {
    if (!open || !optionList.current) return
    const list = optionList.current
    const option = list.children.item(active)
    if (!(option instanceof HTMLElement)) return

    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop
    else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight
    }
  }, [active, open])

  useEffect(() => {
    if (!open) return

    function dismissOutside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return
      if (!trigger.current?.contains(event.target) && !panel.current?.contains(event.target)) onOpenChange(false)
    }

    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [open, onOpenChange])

  function show() {
    setActive(selected)
    onOpenChange(true)
  }

  function choose(index: number) {
    const option = options[index]
    if (!option) return
    trigger.current?.focus({ preventScroll: true })
    onChange(option.value)
    onOpenChange(false)
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Tab') {
      onOpenChange(false)
      return
    }

    switch (event.key) {
      case 'Escape':
        if (!open) return
        event.preventDefault()
        event.stopPropagation()
        onOpenChange(false)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (open) choose(active)
        else show()
        break
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault()
        if (open) {
          const direction = event.key === 'ArrowDown' ? 1 : -1
          setActive((index) => Math.max(0, Math.min(options.length - 1, index + direction)))
        } else show()
        break
      case 'Home':
      case 'End':
        if (!open) return
        event.preventDefault()
        setActive(event.key === 'Home' ? 0 : options.length - 1)
        break
    }
  }

  return (
    <>
      <button
        type="button"
        className={className ? `filter-dropdown-trigger ${className}` : 'filter-dropdown-trigger'}
        data-variant={variant}
        ref={trigger}
        role="combobox"
        aria-label={`${label}: ${options[selected]?.label ?? ''}`}
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => open ? onOpenChange(false) : show()}
        onKeyDown={handleKey}
        onBlur={() => onOpenChange(false)}
      >
        {variant === 'compact' ? (
          <span className="dropdown-compact-label">
            {options.map((option) => <span key={option.value} aria-hidden="true">{option.label}</span>)}
            <span>{options[selected]?.label}</span>
          </span>
        ) : <span>{options[selected]?.label}</span>}
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {createPortal(
        <div
          className="filter-dropdown-panel"
          id={listId}
          ref={panel}
          role="listbox"
          aria-label={label}
          aria-hidden={!open}
          inert={!open}
          data-open={open}
        >
          <ul className="filter-dropdown-options" ref={optionList} role="presentation">
            {options.map((option, index) => (
              <li
                id={`${listId}-${index}`}
                key={option.value}
                role="option"
                aria-selected={index === selected}
                data-active={open && index === active}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
              >
                <span>{option.label}</span>
                {index === selected && (
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                )}
              </li>
            ))}
          </ul>
        </div>,
        portalContainer ?? document.body,
      )}
    </>
  )
}
