import { Checkbox, DateInput, Text, TextInput } from '@instructure/ui/v11_7'
import { FALL_END, FALL_START, TERM_END, TERM_START, endProblem, dayOf, isoOf, mondayOf, pastLastDay, placed, startProblem } from './fixDatesData'
import type { FixDatesState, Included } from './fixDatesData'
import FigmaAlert from './FigmaAlert'
import { useSurfaceTokens } from './appTheme'

// The first and last day of the new course. By default they are the start and the end of the term. The educator can pick them instead,
// but only inside the term: not before it starts and not after it ends.
const longDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
const shortDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
// The date fields read the day the way the locale writes it (1/25/2027), so a day kept as 2027-01-25 is shown that way.
const shown = (text: string) => {
  const iso = text.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/)
  return iso ? `${Number(iso[2])}/${Number(iso[3])}/${iso[1]}` : text
}
const FIELD_WIDTH = '21rem'
const dateProps = {
  screenReaderLabels: { calendarIcon: 'Open calendar', prevMonthButton: 'Previous month', nextMonthButton: 'Next month', datePickerDialog: 'Date picker', selectedLabel: 'Selected' },
  placeholder: 'Select a date',
  invalidDateErrorMessage: 'Enter a valid date',
}

export default function TermDates({ state, onChange, courseName, included }: { state: FixDatesState; onChange: (patch: Partial<FixDatesState>) => void; courseName?: string; included?: Included }) {
  const t = useSurfaceTokens()
  const source = state.dateSource ?? 'term'
  const own = source === 'own'
  const endText = state.endText ?? isoOf(TERM_END)
  const oldCourse = courseName || 'The old course'
  const startError = own ? startProblem(state.startText) : null
  const past = pastLastDay(state, included)
  // A new first day moves the last day with it, so the course keeps its length (never past the end of the term). Once the educator
  // has typed a last day, it stays.
  const startPatch = (v: string): Partial<FixDatesState> => {
    if (state.endByHand || startProblem(v)) return { startText: v }
    const day = dayOf(v) as Date
    const end = placed(FALL_END, mondayOf(day))
    return { startText: v, endText: isoOf(end > TERM_END ? TERM_END : end) }
  }
  const endError = own ? endProblem(endText, state.startText) : null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.lg }}>
      <Checkbox
        label={`Use the term dates from the SIS (${shortDate(TERM_START)} to ${shortDate(TERM_END)})`}
        checked={!own}
        onChange={(e) =>
          onChange(e.target.checked ? { dateSource: 'term', startText: isoOf(TERM_START), endText: undefined, endByHand: false } : { dateSource: 'own', endText })
        }
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: t.space.xl }}>
        <div style={{ width: FIELD_WIDTH, maxWidth: '100%', flex: '0 0 auto' }}>
          {own ? (
            <DateInput
              {...dateProps}
              width="100%"
              renderLabel={<Text weight="bold">First day of the course</Text>}
              value={shown(state.startText)}
              onChange={(_e, v) => onChange(startPatch(v))}
              messages={startError ? [{ type: 'newError', text: startError }] : [{ type: 'hint', text: `${oldCourse} started on ${longDate(FALL_START)}` }]}
            />
          ) : (
            <TextInput
              renderLabel={<Text weight="bold">First day of the course</Text>}
              interaction="disabled"
              value={longDate(TERM_START)}
              messages={[{ type: 'hint', text: `${oldCourse} started on ${longDate(FALL_START)}` }]}
            />
          )}
        </div>
        <div style={{ width: FIELD_WIDTH, maxWidth: '100%', flex: '0 0 auto' }}>
          {own ? (
            <DateInput
              {...dateProps}
              width="100%"
              renderLabel={<Text weight="bold">Last day of the course</Text>}
              value={shown(endText)}
              onChange={(_e, v) => onChange({ endText: v, endByHand: true })}
              messages={endError ? [{ type: 'newError', text: endError }] : [{ type: 'hint', text: `${oldCourse} ended on ${longDate(FALL_END)}` }]}
            />
          ) : (
            <TextInput
              renderLabel={<Text weight="bold">Last day of the course</Text>}
              interaction="disabled"
              value={longDate(TERM_END)}
              messages={[{ type: 'hint', text: `${oldCourse} ended on ${longDate(FALL_END)}` }]}
            />
          )}
        </div>
      </div>
      {past.count > 0 && (
        <FigmaAlert variant="warning" type="inline">
          {past.count === 1 ? '1 item lands' : `${past.count} items land`} after the last day of the course ({shortDate(past.last)}). They keep that date. Pick a later last day, or change their dates in the next step.
        </FigmaAlert>
      )}
    </div>
  )
}
