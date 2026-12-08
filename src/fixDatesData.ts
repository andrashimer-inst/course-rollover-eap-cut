import { addDays, daysBetween } from './rolloverData'
import { CONTENT_TYPES, MODULE_ENTRIES } from './courseContentData'

// Sample data for the "Set dates" step. Everything here is made up.
// Fall 2026 dates are all weekdays, because nothing was taught on a weekend. The items, their Fall 2026 dates and the Spring 2027 dates follow the screens of the dates flow:
// each item keeps its week of the term and its weekday, and spring break is skipped.

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day)

// `skew` is the number of days the item sits off its weekday in the new term, because it was set by hand or comes from
// the college calendar. It is what makes two dates land on a closed day in each option (a weekend or spring break).
// `itemId` is the learning object of the course the date belongs to, so a row only shows when that object is copied.
// A group discussion can have a different date for each group, so every group has a row of its own.
export type DateItem = { id: string; itemId: string; title: string; kind: string; module: string; old: Date; skew?: number; time?: string; from?: Date; until?: Date; showOn?: Date; hideOn?: Date }

const WELCOME = 'Welcome to the course'
const WEEK1 = 'Week 1: Reading and responses'
const WEEK2 = 'Week 2: Project proposal'
const WEEK3 = 'Week 3: Reflection and review'
const NONE = 'Not in a module'

// The learning objects of the course that have a due or event date. `skew` puts a few of them on a weekend in the new term.
export const DATE_ITEMS: DateItem[] = [
  // A page can have a to-do date, so pages are listed with the rest.
  { id: 'p1', itemId: 'pages:1', title: 'Course welcome', kind: 'Page', module: WELCOME, old: d(2026, 9, 1) },
  { id: 'a1', itemId: 'assignments:1', title: 'Assignment 1: Reading response', kind: 'Assignment', module: WEEK1, old: d(2026, 9, 9), from: d(2026, 8, 31), until: d(2026, 9, 21) },
  { id: 'q1', itemId: 'quizzes:1', title: 'Quiz 1', kind: 'Quiz', module: WEEK1, old: d(2026, 9, 16), skew: 4, from: d(2026, 9, 14), showOn: d(2026, 9, 17), hideOn: d(2026, 9, 30) },
  { id: 'e3', itemId: 'events:3', title: 'Office hours', kind: 'Event', module: NONE, old: d(2026, 9, 21), time: '15:00' },
  // A discussion can be assigned to several sections, each with its own due date and available-from date, so it has a row for each.
  { id: 'outline-1', itemId: 'discussions:3', title: 'Outline feedback', kind: 'Discussion', module: NONE, old: d(2026, 9, 23), from: d(2026, 9, 16) },
  { id: 'outline-2', itemId: 'discussions:3', title: 'Outline feedback', kind: 'Discussion', module: NONE, old: d(2026, 9, 25), skew: 1, from: d(2026, 9, 18) },
  { id: 'outline-3', itemId: 'discussions:3', title: 'Outline feedback', kind: 'Discussion', module: NONE, old: d(2026, 9, 28), from: d(2026, 9, 21) },
  { id: 'p2', itemId: 'pages:2', title: 'Week 5 overview', kind: 'Page', module: WEEK3, old: d(2026, 9, 30), skew: 3 },
  { id: 'a2', itemId: 'assignments:2', title: 'Project proposal', kind: 'Assignment', module: WEEK2, old: d(2026, 10, 7) },
  { id: 'debate-a', itemId: 'discussions:2', title: 'Week 3 discussion', kind: 'Group discussion · Group A', module: WEEK2, old: d(2026, 10, 8) },
  { id: 'debate-b', itemId: 'discussions:2', title: 'Week 3 discussion', kind: 'Group discussion · Group B', module: WEEK2, old: d(2026, 10, 9), skew: 1 },
  { id: 'a3', itemId: 'assignments:3', title: 'Assignment 3: Reflection', kind: 'Assignment', module: WEEK3, old: d(2026, 10, 14), skew: 2 },
  { id: 'e1', itemId: 'events:1', title: 'Guest speaker', kind: 'Event', module: NONE, old: d(2026, 10, 15), time: '14:00' },
  { id: 'q2', itemId: 'quizzes:2', title: 'Quiz 2', kind: 'Quiz', module: WEEK3, old: d(2026, 10, 21), showOn: d(2026, 10, 22), hideOn: d(2026, 11, 5) },
  { id: 'a4', itemId: 'assignments:4', title: 'Peer review', kind: 'Assignment', module: NONE, old: d(2026, 10, 30), time: '15:00' },
  { id: 'q3', itemId: 'quizzes:3', title: 'Quiz 3', kind: 'Quiz', module: NONE, old: d(2026, 11, 11), showOn: d(2026, 11, 12), hideOn: d(2026, 11, 26) },
  { id: 'e2', itemId: 'events:2', title: 'Portfolio review day', kind: 'Event', module: NONE, old: d(2026, 11, 18), time: '10:00' },
  { id: 'e4', itemId: 'events:4', title: 'Final presentations', kind: 'Event', module: NONE, old: d(2026, 12, 3), time: '16:30' },
  { id: 'a5', itemId: 'assignments:5', title: 'Final portfolio', kind: 'Assignment', module: NONE, old: d(2026, 12, 4) },
]

// Items that have no due date in the old course. They stay empty, or the teacher sets them to the last day of the course.
export type NoDateItem = { id: string; itemId: string; title: string; kind: string; module: string }
const KIND_OF: Record<string, string> = { settings: 'Settings', syllabus: 'Syllabus', assignments: 'Assignment', quizzes: 'Quiz', banks: 'Question bank', discussions: 'Discussion', pages: 'Page', announcements: 'Announcement', rubrics: 'Rubric', outcomes: 'Outcome', files: 'File', events: 'Event' }
const DATEABLE = new Set(['assignments', 'quizzes', 'discussions', 'events', 'pages'])
const moduleOfItem = (id: string) => {
  const m = CONTENT_TYPES.find((c) => c.id === 'modules')!.items.find((mod) => (MODULE_ENTRIES[mod.id] ?? []).some((e) => e.itemId === id))
  return m?.label ?? NONE
}
// Only the kinds that can have a due date (assignments, quizzes, discussions, events, pages) can be missing one. A file is not listed.
export const NO_DATE_ITEMS: NoDateItem[] = CONTENT_TYPES.filter((c) => DATEABLE.has(c.id)).flatMap((c) =>
  (c.items.length ? c.items : [{ id: c.id, label: c.label }])
    .filter((i) => !DATE_ITEMS.some((x) => x.itemId === i.id))
    .map((i) => ({ id: `n-${i.id}`, itemId: i.id, title: i.label, kind: KIND_OF[c.id] ?? c.label, module: moduleOfItem(i.id) })),
)

// Which learning objects are copied. A date row shows only for those. Without a filter, every row shows.
export type Included = (itemId: string) => boolean
export const all: Included = () => true
// 'empty' keeps the item without a date, 'last' gives it the last day of the course, and a date (YYYY-MM-DD) is one picked by hand.
export type NoDateChoice = string
// The last day of the course: the last Friday of the old term, placed in the new term like the other dates.
// The last day of the old course, Fall 2026.
export const FALL_END = d(2026, 12, 11)
// In the new term it is the last day of the course: the end of the term, or the day the educator picked.
export const lastDayOf = (state: { mode: DateMode; startText: string; dateSource?: 'term' | 'own'; endText?: string }) => {
  if (state.mode === 'keep') return FALL_END
  if (state.dateSource === 'own' && state.endText && !endProblem(state.endText, state.startText)) return dayOf(state.endText) as Date
  return TERM_END
}

// The time of day an item is due, in UTC. Most items are due at the end of the day.
export const DEFAULT_TIME = '23:59'
// The moment a date and a UTC time stand for, so it can be shown in UTC and in the viewer's own time zone.
const instantOf = (date: Date, time: string) => {
  const [h, m] = time.split(':').map(Number)
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), h, m))
}
export const utcLabel = (date: Date, time: string) =>
  `${instantOf(date, time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })} UTC`
export const localLabel = (date: Date, time: string) =>
  instantOf(date, time).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })
export const timeOf = (item: { time?: string }) => item.time ?? DEFAULT_TIME

export const FALL_START = d(2026, 8, 31)
export const SPRING_START = d(2027, 1, 25)
const SPRING_BREAK = { from: d(2027, 3, 15), to: d(2027, 3, 19) }
// The new term, from the institution calendar. The course dates stay inside it.
export const TERM_START = SPRING_START
export const TERM_END = d(2027, 5, 14)
export const isoOf = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
// Bank holidays of the new term.
const CLOSED = [
  { date: d(2027, 2, 15), name: "Presidents' Day" },
  { date: d(2027, 4, 2), name: 'Good Friday' },
]

// 'keep' leaves every date as it is in the old course and only lists them.
export type DateMode = 'calendar' | 'keep' | 'clear'

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()
export const mondayOf = (date: Date) => addDays(date, -((date.getDay() + 6) % 7))

// The first day typed in, as a date. Not valid when it is empty or not a date.
export function parseStart(text: string): Date | null {
  const parsed = new Date(text)
  return text.trim() === '' || Number.isNaN(parsed.getTime()) ? null : parsed
}

const longDay = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
// A typed day as the start of that day here. A date like 2027-05-14 is read as midnight UTC, which is another day in some time zones,
// so the day is taken from the text itself.
export function dayOf(text: string): Date | null {
  const iso = text.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
  const parsed = parseStart(text)
  return parsed ? new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()) : null
}
// What is wrong with a first day typed in, if anything. It cannot be before the term starts or after it ends.
export function startProblem(text: string): string | null {
  const day = dayOf(text)
  if (!day) return 'Enter a valid date'
  if (day < TERM_START) return `The first day cannot be before the term starts on ${longDay(TERM_START)}`
  if (day > TERM_END) return `The first day cannot be after the term ends on ${longDay(TERM_END)}`
  return null
}
// The same for a last day. It cannot be before the first day or after the term ends.
export function endProblem(text: string, startText: string): string | null {
  const day = dayOf(text)
  if (!day) return 'Enter a valid date'
  const start = startProblem(startText) ? TERM_START : (dayOf(startText) as Date)
  if (day < start) return `The last day cannot be before the first day (${longDay(start)})`
  if (day > TERM_END) return `The last day cannot be after the term ends on ${longDay(TERM_END)}`
  return null
}

// The first day of the course sets where week 1 lands. It starts on the first day of the Spring 2027 term.
export const startFor = (_mode: DateMode, startText: string) => mondayOf(startProblem(startText) ? SPRING_START : (parseStart(startText) as Date))

// Where an item lands when each one keeps its week of the term and weekday. Later weeks move a week on.
export function placed(old: Date, start: Date): Date {
  const moved = addDays(old, daysBetween(FALL_START, start))
  return moved >= SPRING_BREAK.from ? addDays(moved, 7) : moved
}

// The days of the week the educator works on, 0 is Sunday. Monday to Friday until the educator picks others. It is set from the
// state each time the dates are worked out (see rowInfo), so every check below uses the same days.
export const DEFAULT_WORKING_DAYS = [1, 2, 3, 4, 5]
export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
let workingDays = DEFAULT_WORKING_DAYS
export const setWorkingDays = (days?: number[]) => {
  workingDays = days && days.length > 0 ? days : DEFAULT_WORKING_DAYS
}
// The holidays of the term and spring break, for the working days window.
export const termClosures = () => [
  ...CLOSED.map((c) => ({ label: c.name, when: fmtShort(c.date) })),
  { label: 'Spring break', when: `${fmtShort(SPRING_BREAK.from)} to ${fmtShort(SPRING_BREAK.to)}` },
]

// The name of the closed day a date falls on, if any.
export function closedName(date: Date): string | null {
  const hit = CLOSED.find((c) => sameDay(c.date, date))
  if (hit) return hit.name
  // A day of the week that is not a working day.
  if (!workingDays.includes(date.getDay())) return `a ${WEEKDAY_NAMES[date.getDay()]}`
  return date >= SPRING_BREAK.from && date <= SPRING_BREAK.to ? 'Spring break' : null
}

// A working day is not a weekend day, a holiday or spring break.
const isWorking = (date: Date) => closedName(date) === null
export function nextWorking(date: Date, step: 1 | -1): Date {
  let next = addDays(date, step)
  while (!isWorking(next)) next = addDays(next, step)
  return next
}

export const fmtShort = (date: Date) => date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

// ---- What the teacher chose for each item ----
export type DateChoice = 'keep' | 'before' | 'after' | 'custom'
export type RowChoice = { choice: DateChoice; custom: string }

export type FixDatesState = {
  mode: DateMode
  startText: string
  // What the "Fix non-working days" choice is set to. Empty when none is selected.
  fixAll: '' | 'before' | 'after'
  rows: Record<string, RowChoice>
  // What the items with no due date get. Missing means they stay empty.
  noDate: Record<string, NoDateChoice>
  // Where the course dates come from: the dates of the term (the default), or days the educator picks inside the term.
  dateSource?: 'term' | 'own'
  // The last day of the course when the educator picks the dates. Missing means the end of the term.
  endText?: string
  // True once the educator typed the last day, so a new first day no longer moves it.
  endByHand?: boolean
  // The days of the week that count as working days (0 is Sunday). Missing means Monday to Friday.
  workingDays?: number[]
  // The due time (HH:MM, UTC) the educator set by hand for an item. Without one, the item keeps its own time.
  times?: Record<string, string>
}
export const INITIAL_DATES: FixDatesState = { mode: 'calendar', startText: '2027-01-25', fixAll: '', rows: {}, noDate: {} }

// An available-from or an until date of an item. Each is placed in the new term like the due date, is checked for a closed
// day on its own, and can be fixed or changed by hand on its own. Its choice is kept under the key `<row id>:<from|until>`.
export type SubKey = 'from' | 'until' | 'showOn' | 'hideOn'
export type SubInfo = {
  key: SubKey
  label: string
  // The key of its choice in `state.rows` and of its time in `state.times`.
  id: string
  old: Date
  base: Date
  closed: string | null
  before: Date
  after: Date
  choice: RowChoice | undefined
  final: Date | null
  finalClosed: string | null
  needsDecision: boolean
  customProblem: string | null
}
// A quiz can also show its results to students from a day on and hide them again on another day.
export const SUB_LABEL: Record<SubKey, string> = { from: 'Available from', until: 'Until', showOn: 'Show on', hideOn: 'Hide on' }
// An item becomes available at the start of the day and stays available until the end of it, in UTC.
export const SUB_TIME: Record<SubKey, string> = { from: '00:00', until: '23:59', showOn: '00:00', hideOn: '23:59' }

function subInfo(item: DateItem, key: SubKey, state: FixDatesState): SubInfo | null {
  setWorkingDays(state.workingDays)
  const old = item[key]
  if (!old) return null
  const start = startFor(state.mode, state.startText)
  const keep = state.mode === 'keep'
  const base = keep ? old : placed(old, start)
  const closed = keep ? null : closedName(base)
  const before = nextWorking(base, -1)
  const after = nextWorking(base, 1)
  const id = `${item.id}:${key}`
  const choice = state.rows[id]
  const customDate = choice?.choice === 'custom' ? parseStart(choice.custom) : null
  const customProblem =
    choice?.choice === 'custom' ? (customDate === null ? 'Enter a date' : closedName(customDate) ? `${closedName(customDate)} is a non-working day`.replace(/^a /, 'A ') : null) : null
  const picked = choice?.choice ?? 'keep'
  const final = state.mode === 'clear' ? null : picked === 'before' ? before : picked === 'after' ? after : picked === 'custom' ? (customDate ?? base) : base
  return { key, label: SUB_LABEL[key], id, old, base, closed, before, after, choice, final, finalClosed: keep ? null : final ? closedName(final) : closed, needsDecision: state.mode !== 'clear' && closed !== null, customProblem }
}

export type DateRowInfo = {
  item: DateItem
  base: Date
  closed: string | null
  // The date the item ends up on with the current choice. Null when the dates are cleared.
  final: Date | null
  before: Date
  after: Date
  choice: RowChoice | undefined
  // The closed day the item still sits on after the choice, if any. Null once it has moved to a working day.
  finalClosed: string | null
  // Rows that sit on a closed day need a decision. The others are done from the start.
  needsDecision: boolean
  done: boolean
  customProblem: string | null
  // The date the item becomes available, for the items that have one. It only moves with the placement of the term, and it
  // does not matter if it lands on a weekend or a holiday. Null when the dates are cleared.
  from: Date | null
  // The available-from and until dates of the item, each with its own check.
  subs: SubInfo[]
}

export function rowInfo(item: DateItem, state: FixDatesState): DateRowInfo {
  setWorkingDays(state.workingDays)
  const start = startFor(state.mode, state.startText)
  // Each item keeps its week and weekday, except the few that sit off their weekday (see `skew`).
  const keep = state.mode === 'keep'
  const base = keep ? item.old : addDays(placed(item.old, start), item.skew ?? 0)
  const closed = keep ? null : closedName(base)
  const before = nextWorking(base, -1)
  const after = nextWorking(base, 1)
  const choice = state.rows[item.id]
  const customDate = choice?.choice === 'custom' ? parseStart(choice.custom) : null
  const customProblem =
    choice?.choice === 'custom'
      ? customDate === null
        ? 'Enter a date'
        : closedName(customDate)
          ? `${closedName(customDate)} is a non-working day`.replace(/^a /, 'A ')
          : null
      : null
  const picked = choice?.choice ?? 'keep'
  const final =
    state.mode === 'clear'
      ? null
      : picked === 'before'
        ? before
        : picked === 'after'
          ? after
          : picked === 'custom'
            ? (customDate ?? base)
            : base
  const needsDecision = state.mode !== 'clear' && closed !== null
  // The available-from date keeps its week and weekday like the due date. It is only shown, so it is not checked or fixed.
  const from = state.mode === 'clear' || !item.from ? null : keep ? item.from : placed(item.from, start)
  return { item, base, closed, final, before, after, choice, finalClosed: keep ? null : final ? closedName(final) : closed, needsDecision, done: state.mode === 'clear' || !needsDecision || choice !== undefined, customProblem, from, subs: (['from', 'until', 'showOn', 'hideOn'] as SubKey[]).map((k) => subInfo(item, k, state)).filter((x): x is SubInfo => x !== null) }
}

// For the summary: how many dates moved to the new term as placed, and how many the teacher changed.
export function dateCounts(state: FixDatesState, included: Included = all): { shifted: number; edited: number } {
  if (state.mode === 'clear' || state.mode === 'keep') return { shifted: 0, edited: 0 }
  const infos = DATE_ITEMS.filter((i) => included(i.itemId)).map((item) => rowInfo(item, state))
  const edited = infos.filter((r) => r.final && r.final.toDateString() !== r.base.toDateString()).length
  return { shifted: infos.length - edited, edited }
}

// The items whose new due date falls after the last day of the course. They are not moved: the educator decides.
export function pastLastDay(state: FixDatesState, included: Included = all): { count: number; last: Date } {
  const last = lastDayOf(state)
  if (state.mode !== 'calendar') return { count: 0, last }
  const count = DATE_ITEMS.filter((item) => included(item.itemId)).filter((item) => {
    const final = rowInfo(item, state).final
    return final !== null && final > last
  }).length
  return { count, last }
}
