import { useState } from 'react'
import { Button, Checkbox, CloseButton, Heading, IconCalendarMonthLine, Modal, Text } from '@instructure/ui/v11_7'
import { DEFAULT_WORKING_DAYS, WEEKDAY_NAMES, termClosures } from './fixDatesData'
import { useSurfaceTokens } from './appTheme'

// The working days of the new course. The button shows them, and opens a window to pick the days of the week.
// The checks of the dates ("Working day", "Non-working day") follow the days picked here.

const SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
// Monday first, as the week of a course runs.
const ORDER = [1, 2, 3, 4, 5, 6, 0]

// "Mon to Fri" for a run of days, otherwise the days one by one.
export function workingDaysLabel(days: number[]): string {
  const picked = ORDER.filter((d) => days.includes(d))
  if (picked.length === 0) return 'None'
  const run = picked.every((d, i) => i === 0 || ORDER.indexOf(d) === ORDER.indexOf(picked[i - 1]) + 1)
  return run && picked.length > 2 ? `${SHORT[picked[0]]} to ${SHORT[picked[picked.length - 1]]}` : picked.map((d) => SHORT[d]).join(', ')
}

export default function WorkingDays({ days, onApply }: { days?: number[]; onApply: (days: number[]) => void }) {
  const current = days ?? DEFAULT_WORKING_DAYS
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button renderIcon={<IconCalendarMonthLine />} onClick={() => setOpen(true)}>
        Working days: {workingDaysLabel(current)}
      </Button>
      <Modal open={open} onDismiss={() => setOpen(false)} size="small" label="Working days" shouldCloseOnDocumentClick={false}>
        {open && <Form current={current} onClose={() => setOpen(false)} onApply={(d) => { setOpen(false); onApply(d) }} />}
      </Modal>
    </>
  )
}

function Form({ current, onClose, onApply }: { current: number[]; onClose: () => void; onApply: (days: number[]) => void }) {
  const t = useSurfaceTokens()
  const [days, setDays] = useState<number[]>(current)
  const toggle = (d: number) => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])
  const same = days.length === current.length && days.every((d) => current.includes(d))
  return (
    <>
      <Modal.Header>
        <CloseButton placement="end" offset="small" onClick={onClose} screenReaderLabel="Close" />
        <Heading variant="titleSection" level="h2">Working days</Heading>
      </Modal.Header>
      <Modal.Body>
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.lg }}>
          <Text as="div">Choose the days your class meets or your items can be due. A date on any other day is marked as a non-working day.</Text>
          <fieldset style={{ border: 0, margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
            <legend style={{ padding: 0, marginBottom: t.space.sm }}><Text weight="bold">Days of the week</Text></legend>
            {ORDER.map((d) => (
              <Checkbox key={d} label={WEEKDAY_NAMES[d]} checked={days.includes(d)} onChange={() => toggle(d)} />
            ))}
            {days.length === 0 && <Text color="danger" size="small">Pick at least one day.</Text>}
          </fieldset>
          <div>
            <Text weight="bold" as="div">Always closed</Text>
            <Text as="div" size="small" color="secondary">These come from your institution calendar and stay non-working days.</Text>
            <ul style={{ margin: `${t.space.xs} 0 0`, paddingInlineStart: '1.25rem' }}>
              {termClosures().map((c) => (
                <li key={c.label}><Text size="small">{c.label}: {c.when}</Text></li>
              ))}
            </ul>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button onClick={onClose} margin="0 small 0 0">Cancel</Button>
        <Button color="primary" interaction={days.length === 0 || same ? 'disabled' : 'enabled'} onClick={() => onApply(days)}>Apply</Button>
      </Modal.Footer>
    </>
  )
}
