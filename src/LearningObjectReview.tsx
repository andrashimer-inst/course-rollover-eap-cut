import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Button,
  Checkbox,
  Heading,
  CircleCheckInstUIIcon,
  IconArrowOpenDownSolid,
  IconArrowOpenUpSolid,
  IconArrowOpenEndSolid,
  ScreenReaderContent,
  SimpleSelect,
  Tooltip,
  Table,
  Tabs,
  IconAssignmentLine,
  IconInfoLine,
  IconEmailLine,
  IconEyeLine,
  Metric,
  Text,
  View,
} from '@instructure/ui/v11_7'
import FigmaAlert from './FigmaAlert'
import StatusPill from './StatusPill'
import ReadinessLoading from './ReadinessLoading'
import { dimensionsOf, readiness } from './reviewCopyData'
import HelpModal from './HelpModal'
import type { TodoItem } from './rolloverData'
import CoursePreviewModal from './CoursePreviewModal'
import CriteriaModal from './CriteriaModal'
import { useFlow } from './flow'
import { CONTENT_TYPES, MODULE_ENTRIES } from './courseContentData'
import type { Picked, Scope, CopyMode } from './contentHelpers'
import { CHOICES, CHOICE_LABEL, NOTE_LABEL, RULE_LABEL, choiceLabel, choiceOf, hiddenModules, itemIdOf } from './reviewData'
import type { Choice, DupeChoice, ReviewRow } from './reviewData'
import { useAppThemeKey, useSurfaceTokens } from './appTheme'

// Step 3 of the copy wizard: review every course element that is copied. Each row says what the readiness check
// and the teaching team found, and lets the educator choose what to do with it: include it, leave it out, or add it
// to the to-do list. Rows with nothing found are done from the start and are included. Picking something marks the row
// done, and it can be changed at any time. Ticking rows opens bulk actions.

const noFill = { background: 'transparent' }
const MODULES = CONTENT_TYPES.find((c) => c.id === 'modules')!.items

export default function LearningObjectReview({
  rows, choices, setChoices, scope, mode, picked, dupes, todo, onToggleTodo, onHelpSent,
}: {
  rows: ReviewRow[]
  choices: Record<string, Choice>
  setChoices: (c: Record<string, Choice>) => void
  // The to-do list so far, from the choices made.
  todo: TodoItem[]
  onToggleTodo: () => void
  // Called when the help request is sent, so the summary can say it was.
  onHelpSent: () => void
  scope: Scope
  mode: CopyMode
  picked: Picked
  dupes: Record<string, DupeChoice>
}) {
  const t = useSurfaceTokens()
  // Light and Dark put the table on a card. Legacy stays flat on the page.
  const legacy = useAppThemeKey() === 'legacy'
  const card = !legacy
  const [selectedRows, setSelectedRows] = useState<string[]>([])
  const selected = selectedRows
  // One help request about the whole review, and whether it was sent.
  const [helpOpen, setHelpOpen] = useState(false)
  const [messageSent, setMessageSent] = useState(false)
  // A success toast after an action on one item or on the ticked items. It goes away by itself.
  const [toast, setToast] = useState('')
  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(''), 5000)
    return () => window.clearTimeout(id)
  }, [toast])
  // The toast goes away by itself.
  useEffect(() => {
    if (!messageSent) return
    const id = window.setTimeout(() => setMessageSent(false), 5000)
    return () => window.clearTimeout(id)
  }, [messageSent])
  // Module bars open and close like an accordion. They start open.
  const [closedGroups, setClosedGroups] = useState<string[]>([])
  const toggleGroup = (g: string) => setClosedGroups(closedGroups.includes(g) ? closedGroups.filter((x) => x !== g) : [...closedGroups, g])

  const done = (r: ReviewRow) => choiceOf(r, choices) !== undefined
  const [tab, setTab] = useState(0)
  // The cut flow has no criteria and no readiness check, and no general items (they all come from the criteria).
  const { cut } = useFlow()
  const [checking, setChecking] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [criteriaOpen, setCriteriaOpen] = useState(false)
  // The action picked in the bulk bar. It is only applied to the ticked rows when the educator chooses Apply.
  const [bulk, setBulk] = useState<Choice | ''>('')
  // The bulk bar always opens on "Select action": when no row is ticked any more, the action picked is forgotten.
  const setSelected = (ids: string[]) => {
    setSelectedRows(ids)
    if (ids.length === 0) setBulk('')
  }
  // Course elements inside a module, and those that are copied on their own. The course preview only shows modules,
  // so the ones on their own are reviewed in a card of their own and do not change the preview.
  const inModule = new Set([...Object.values(MODULE_ENTRIES).flatMap((es) => es.map((e) => e.itemId)), ...MODULES.map((m) => m.id)])
  const shown = rows
  const groupsOf = (list: ReviewRow[]) => [...new Set(list.map((r) => r.group))]
  const wholeRows = shown.filter((r) => r.courseWide)
  const moduleRows = shown.filter((r) => !r.courseWide && inModule.has(itemIdOf(r)))
  const standaloneRows = shown.filter((r) => !r.courseWide && !inModule.has(itemIdOf(r)))

  // The filter above the table. It is shared by the three tabs and starts on "All findings". It counts the rows of the table, so the numbers match the findings.
  // The findings filter shows one choice at a time: all findings, nothing found, has findings, or one kind of finding (the pills of the rows).
  // It is shared by the three tabs. A filter value is 'all', 'none', 'found', or 'rule:<id>'. It starts on "All findings".
  const [filter, setFilter] = useState<string>('found')
  const matches = (r: ReviewRow, f: string) =>
    f === 'all' ? true : f === 'none' ? !r.hasSuggestion : f === 'found' ? r.hasSuggestion : r.findings.some((x) => `rule:${x.rule.id}` === f)
  const countOf = (list: ReviewRow[], f: string) => list.filter((r) => matches(r, f)).length
  // The second filter: has the item been reviewed? A row with nothing found counts as reviewed from the start.
  const [reviewFilter, setReviewFilter] = useState<'all' | 'todo' | 'reviewed'>('all')
  const reviewMatch = (r: ReviewRow, f: string) => f === 'all' || (f === 'reviewed' ? done(r) : !done(r))
  const reviewCount = (list: ReviewRow[], f: string) => list.filter((r) => matches(r, filter) && reviewMatch(r, f)).length
  const filtered = (list: ReviewRow[]) => list.filter((r) => matches(r, filter) && reviewMatch(r, reviewFilter))
  // Every kind of finding in the review, named like its pill.
  const kinds = [...new Map(rows.flatMap((r) => r.findings).map((f) => [f.rule.id, RULE_LABEL[f.rule.id] ?? f.rule.title])).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))

  // Findings still to review in each tab: the rows with no action chosen yet. It shows on the tab, so it is clear where work is left.
  const left = (list: ReviewRow[]) => list.filter((r) => !done(r)).length
  const moduleLeft = left(rows.filter((r) => !r.courseWide && inModule.has(itemIdOf(r))))
  const objectsLeft = left(rows.filter((r) => !r.courseWide && !inModule.has(itemIdOf(r))))
  const generalLeft = left(rows.filter((r) => r.courseWide))

  // Items that will come over: every course element that is not left out. The course-wide issues are not items.
  const comeOver = rows.filter((r) => !r.courseWide && !r.extra && r.typeId !== 'modules' && choiceOf(r, choices) !== 'leave').length

  // A choice only applies to a row that offers it (course-wide rows have no "leave out").
  const allowed = (r: ReviewRow, c: Choice) => (r.options ? r.options.includes(c) : true)
  const targetOf = (r: ReviewRow, c: Choice): Choice | undefined => (allowed(r, c) ? c : undefined)
  // The ticked rows an action would still change. Rows that already have that choice are not counted.
  const pending = (c: Choice) => rows.filter((r) => selected.includes(r.id) && targetOf(r, c) !== undefined && choiceOf(r, choices) !== c).length
  const run = (c: Choice) => {
    const next = { ...choices }
    let n = 0
    for (const r of rows) if (selected.includes(r.id) && targetOf(r, c) && choiceOf(r, choices) !== c) { next[r.id] = c; n++ }
    setChoices(next)
    setToast(`${n} ${n === 1 ? 'item is' : 'items are'} set to "${CHOICE_LABEL[c]}".`)
  }

  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id])

  const merging = scope === 'part' && mode === 'merge'
  // What was chosen for an item, as a small pill. Items still to decide show nothing.
  const previewNote = (itemId: string) => {
    const r = rows.find((x) => x.id === itemId)
    const c = r ? choiceOf(r, choices) : undefined
    return r && c ? (
      <StatusPill size="xs" color={c === 'fix' ? 'warning' : c === 'leave' ? 'neutral' : 'success'}>
        {choiceLabel(r, c)}
      </StatusPill>
    ) : r?.hasSuggestion ? (
      // Items with a finding that still wait for a choice.
      <StatusPill size="xs" color="neutral">Select an action</StatusPill>
    ) : null
  }
  const moduleIds = scope === 'whole' ? MODULES.map((m) => m.id) : MODULES.filter((m) => picked[m.id]).map((m) => m.id)

  // A chosen field gets a check mark next to it. The whole row is highlighted by the table styles below.
  const chooser = (label: string, value: string | undefined, options: { id: string; label: string }[], onPick: (id: string) => void, canClear: boolean, help?: ReactNode, checkFirst = false) => {
    const mark = (
      <span style={{ width: '1.5rem', flexShrink: 0, color: t.successTextColor, display: 'inline-flex' }}>
        {value && (
          <Tooltip
            renderTip={canClear ? 'Already reviewed. You can change it.' : 'Nothing to decide. It is copied unchanged.'}
            placement="top"
          >
            <span role="img" aria-label="Done" tabIndex={0} style={{ display: 'inline-flex' }}><CircleCheckInstUIIcon /></span>
          </Tooltip>
        )}
      </span>
    )
    return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: t.space.sm,
      }}
    >
      {checkFirst && mark}
      <div style={{ flex: 1, minWidth: 0 }}>
        <SimpleSelect
          renderLabel={<ScreenReaderContent>{label}</ScreenReaderContent>}
          placeholder="Select an action"
          value={value ?? ''}
          onChange={(_e, { value: v }) => onPick(String(v))}
        >
          {/* The hint stays in the list, so a choice can be taken back. Rows that need no decision have nothing to take back. */}
          {(!value || canClear) && <SimpleSelect.Option id={`${label}-none`} value="">Select an action</SimpleSelect.Option>}
          {options.map((o) => (
            <SimpleSelect.Option key={o.id} id={`${label}-${o.id}`} value={o.id}>{o.label}</SimpleSelect.Option>
          ))}
        </SimpleSelect>
      </div>
      {help !== undefined && <span style={{ width: '2rem', flexShrink: 0, display: 'inline-flex' }}>{help}</span>}
      {!checkFirst && mark}
    </div>
    )
  }

  // What the bulk bar holds: how many are ticked, the action, and the buttons to undo or clear.
  const bulkControls = (
    <>
            <Text weight="bold">{selected.length} selected</Text>
            {/* The count stays at the start. The action and the two buttons sit at the end. */}
            <div style={{ marginInlineStart: 'auto', display: 'flex', flexWrap: 'wrap', gap: t.space.sm, alignItems: 'center' }}>
            <div style={{ width: '16rem', maxWidth: '100%' }}>
              <SimpleSelect
                renderLabel={<ScreenReaderContent>Bulk action</ScreenReaderContent>}
                placeholder="Select action"
                value={bulk}
                onChange={(_e, { value }) => { const c = String(value) as Choice | ''; if (c && pending(c) > 0) { run(c); setSelected([]) } setBulk('') }}
              >
                {/* The empty option keeps the field on "Select action", so no real choice looks picked before it is. */}
                <SimpleSelect.Option id="bulk-none" value="">Select action</SimpleSelect.Option>
                {CHOICES.map((c) => (
                  <SimpleSelect.Option key={c} id={`bulk-${c}`} value={c} isDisabled={pending(c) === 0}>{`${CHOICE_LABEL[c]} (${pending(c)})`}</SimpleSelect.Option>
                ))}
              </SimpleSelect>
            </div>
            <Button
              size="small"
              color="secondary"
              interaction={rows.some((r) => selected.includes(r.id) && choices[r.id] !== undefined) ? 'enabled' : 'disabled'}
              onClick={() => { const next = { ...choices }; let n = 0; for (const r of rows) if (selected.includes(r.id) && next[r.id] !== undefined) { delete next[r.id]; n++ } setChoices(next); setToast(`Choices are reset for ${n} ${n === 1 ? 'item' : 'items'}.`) }}
            >
              Reset choices
            </Button>
            <Button size="small" color="secondary" onClick={() => { setSelected([]); setBulk('') }}>Clear selection</Button>
            </div>
    </>
  )

  // The bulk action for the ticked rows. It shows above the table of the open tab.
  const bulkBar = (label: string) =>
    selected.length > 0 ? (
          <div
            role="region"
            aria-label={label}
            style={{ display: 'flex', flexWrap: 'wrap', gap: t.space.sm, alignItems: 'center', padding: t.space.md, borderRadius: t.radiusCardSm, background: legacy ? undefined : t.containerColor, boxShadow: legacy ? undefined : t.shadowResting, borderBlock: legacy ? `${t.borderWidth} solid ${t.borderColor}` : undefined }}
          >
            {bulkControls}
          </div>
    ) : null

  // What was found in one item, as pills with the detail. Both views of the modules use it.
  const findingCell = (r: ReviewRow) => (
    !r.hasSuggestion ? (
                          <div>
                            {/* A green pill like the findings have, so a row with nothing found reads as fine at a glance. */}
                            <StatusPill size="sm" color="success">Nothing found</StatusPill>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.md }}>
                            {r.findings.map((f) => (
                              <div key={f.rule.id + f.detail} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: t.space.sm }}>
                                <StatusPill size="sm" color={f.rule.id.startsWith('a11y') ? 'ai' : f.rule.id === 'unused' ? 'neutral' : 'warning'}>
                                  {RULE_LABEL[f.rule.id] ?? f.rule.title}
                                </StatusPill>
                                <Text size="small" color="secondary">{f.detail}</Text>
                              </div>
                            ))}
                            {r.findings.length === 0 && r.note && (
                              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: t.space.sm }}>
                                <StatusPill size="sm" color={r.note.decision === 'copy' ? 'success' : 'warning'}>
                                  {NOTE_LABEL[r.note.id] ?? 'Flagged by your team'}
                                </StatusPill>
                                <Text size="small" color="secondary">{r.note.author} left a note about this last term.</Text>
                              </div>
                            )}
                          </div>
                        )
  )

  // The action chooser of one item.
  const actionCell = (r: ReviewRow, checkFirst = false) => {
    const choice = choiceOf(r, choices)
    return (
      chooser(
                          `Choice for ${r.title}`,
                          choice,
                          (r.options ?? CHOICES).map((c) => ({ id: c, label: choiceLabel(r, c) })),
                          (id) => {
                            if (id !== '') {
                              setChoices({ ...choices, [r.id]: id as Choice })
                              setToast(`${r.title} is set to "${choiceLabel(r, id as Choice)}".`)
                            } else {
                              const { [r.id]: _taken, ...rest } = choices
                              setChoices(rest)
                              setToast(`The choice for ${r.title} is reset.`)
                            }
                          },
                          r.hasSuggestion,
                          undefined,
                          checkFirst,
                        )
    )
  }

  // Light and Dark (Figma ContentTabList spacing): 24px from the tabs to the filters, 32px from the filters to the card. Legacy keeps its own.
  const tabGap = legacy ? 'general.spaceMd 0 0 0' : 'general.spaceXl 0 0 0'
  const filterToCard = legacy ? t.space.lg : t.space.xxl
  // One big card for a tab, like the course preview: the title, the bulk actions, and the module cards. The filters and buttons stay above it.
  const bigCard = (title: string, list: ReviewRow[], body: ReactNode) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: filterToCard }}>
      {filterRow(list)}
      <section
      aria-label={title}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: t.space.lg,
        ...(card ? { background: t.containerColor, borderRadius: t.radiusCardMd, boxShadow: t.shadowResting, padding: t.space.xxl } : {}),
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
        <Text weight="bold" size="large">{title}</Text>
        <Text as="div" color="secondary">
          {left(list) > 0 ? `${left(list)} ${left(list) === 1 ? 'still needs' : 'still need'} attention` : 'All reviewed'}
        </Text>
      </div>
      {body}
    </section>
    </div>
  )

  // The other look of the modules: a card for each module, its items as grey rows inside. Same data and actions as the table.
  const moduleCardList = (subset: ReviewRow[]) => {
    const groups = groupsOf(subset).filter((g) => g !== 'Whole course')
    const allSel = subset.length > 0 && subset.every((r) => selected.includes(r.id))
    const someSel = subset.some((r) => selected.includes(r.id))
    const rowFill = `color-mix(in srgb, ${t.textColor} 5%, ${t.containerColor})`
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.md }}>
        {/* One white card for choosing: the tick for all items, and next to it the bulk actions once something is ticked. */}
        <div
          role="region"
          aria-label="Bulk actions"
          style={{ display: 'flex', flexWrap: 'wrap', gap: t.space.md, alignItems: 'center', padding: t.space.md, minHeight: '4rem', boxSizing: 'border-box', borderRadius: t.radiusCardMd, background: t.containerColor, border: `${t.borderWidth} solid ${t.borderColor}` }}
        >
          <Checkbox
            label="Select all items"
            checked={allSel}
            indeterminate={!allSel && someSel}
            onChange={() => setSelected(allSel ? selected.filter((s) => !subset.some((r) => r.id === s)) : [...new Set([...selected, ...subset.map((r) => r.id)])])}
          />
          {selected.length > 0 ? bulkControls : <Text color="secondary">For bulk actions, select one or more items.</Text>}
        </div>
        {/* An action can move every ticked item out of the filter. The bulk bar stays, and only the list says nothing is left. */}
        {subset.length === 0 && <Text as="p">No items match this filter.</Text>}
        {groups.map((g) => {
          const inGroup = subset.filter((r) => r.group === g)
          const all = rows.filter((r) => r.group === g && r.typeId !== 'modules' && !r.extra)
          const coming = all.filter((r) => choiceOf(r, choices) !== 'leave').length
          const open = !closedGroups.includes(g)
          const todo = inGroup.filter((r) => r.hasSuggestion && !done(r)).length
          return (
            <section
              key={g}
              aria-label={g}
              style={{
                background: t.containerColor,
                borderRadius: t.radiusCardMd,
                border: `${t.borderWidth} solid ${t.borderColor}`,
                padding: t.space.lg,
                display: 'flex',
                flexDirection: 'column',
                gap: t.space.md,
              }}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => toggleGroup(g)}
                style={{ all: 'unset', boxSizing: 'border-box', width: '100%', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: t.space.md, color: t.textColor }}
              >
                <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: t.space.xs }}>
                  <Heading level="h4" as="h3">{g}</Heading>
                  <Text size="small" color="secondary">
                    {`${coming} of ${all.length} items will be copied`}{todo > 0 ? ` · ${todo} ${todo === 1 ? 'still needs' : 'still need'} attention` : ''}
                  </Text>
                </span>
                <span aria-hidden="true" style={{ display: 'inline-flex' }}>{open ? <IconArrowOpenUpSolid /> : <IconArrowOpenDownSolid />}</span>
              </button>
              {open && inGroup.map((r) => (
                <div
                  key={r.id}
                  style={{ background: rowFill, borderRadius: t.radiusCardSm, padding: t.space.md, display: 'flex', gap: t.space.sm, alignItems: 'flex-start' }}
                >
                  {/* The checkbox, the title and the action share the top line of the row. That line is as tall as the action field. */}
                  <div style={{ flex: '0 0 1.5rem', width: '1.5rem', minHeight: '2.5rem', display: 'flex', alignItems: 'center' }}>
                    <Checkbox
                      label={<ScreenReaderContent>{`Select ${r.title}`}</ScreenReaderContent>}
                      checked={selected.includes(r.id)}
                      onChange={() => toggle(r.id)}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexWrap: 'wrap', gap: t.space.md, alignItems: 'flex-start' }}>
                    <div style={{ flex: '1 1 16rem', minWidth: 0, display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
                      <div>
                        <div style={{ minHeight: '2.5rem', display: 'flex', alignItems: 'center' }}>
                          <Text as="div" weight="bold">{r.title}</Text>
                        </div>
                        <div style={{ marginBlockStart: `calc(-1 * ${t.space.sm})` }}><Text as="div" size="small" color="secondary">{r.kindLabel}</Text></div>
                        {r.note && <Text as="div" size="small" color="primary">Your team’s note: {r.note.text}</Text>}
                      </div>
                      {findingCell(r)}
                    </div>
                    <div style={{ flex: '0 1 16rem', minWidth: '12rem' }}>{actionCell(r, true)}</div>
                  </div>
                </div>
              ))}
            </section>
          )
        })}
      </div>
    )
  }

  // The table of one card. The whole course and the modules each get a card of their own.
  const reviewTable = (subset: ReviewRow[], caption: string, title?: string, showTitle = true) => {
    const allSel = subset.length > 0 && subset.every((r) => selected.includes(r.id))
    const someSel = subset.some((r) => selected.includes(r.id))
    return (
      <div
          className="review-table"
          style={
            card
              ? { background: t.containerColor, borderRadius: t.radiusCardMd, boxShadow: t.shadowResting, padding: t.space.xxl }
              : undefined
          }
        >
        {title && (
          <div style={{ marginBottom: t.space.md, minHeight: '2rem', display: 'flex', flexWrap: 'wrap', gap: t.space.md, alignItems: 'center', justifyContent: 'space-between' }}>
            {showTitle ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
                <Text weight="bold" size="large">{title}</Text>
                {/* How many findings of this card still have no action. */}
                <Text as="div" color="secondary">
                  {left(subset) > 0 ? `${left(subset)} ${left(subset) === 1 ? 'still needs' : 'still need'} attention` : 'All reviewed'}
                </Text>
              </div>
            ) : (
              <span />
            )}
            {/* Opens or closes every group bar of this card at once. */}
            {(() => {
              const groups = groupsOf(subset).filter((g) => g !== 'Whole course')
              if (groups.length === 0) return null
              const allClosed = groups.length > 0 && groups.every((g) => closedGroups.includes(g))
              return (
                <Button
                  size="small"
                  renderIcon={allClosed ? <IconArrowOpenDownSolid /> : <IconArrowOpenUpSolid />}
                  onClick={() => setClosedGroups(allClosed ? closedGroups.filter((g) => !groups.includes(g)) : [...new Set([...closedGroups, ...groups])])}
                >
                  {allClosed ? 'Expand all' : 'Collapse all'}
                </Button>
              )
            })()}
          </div>
        )}
        <Table caption={() => caption} themeOverride={noFill}>
          <Table.Head themeOverride={noFill}>
            <Table.Row themeOverride={noFill}>
              <Table.ColHeader themeOverride={noFill} id="pick">
                <Checkbox
                  label={<ScreenReaderContent>Select all shown items</ScreenReaderContent>}
                  checked={allSel}
                  indeterminate={!allSel && someSel}
                  onChange={() => setSelected(allSel ? selected.filter((s) => !subset.some((r) => r.id === s)) : [...new Set([...selected, ...subset.map((r) => r.id)])])}
                />
              </Table.ColHeader>
              <Table.ColHeader themeOverride={noFill} id="item">Item</Table.ColHeader>
              <Table.ColHeader themeOverride={noFill} id="suggestion">Needs attention</Table.ColHeader>
              <Table.ColHeader themeOverride={noFill} id="choice">Action</Table.ColHeader>
            </Table.Row>
          </Table.Head>
          <Table.Body themeOverride={noFill}>
            {subset.length === 0 && (
              <Table.Row themeOverride={noFill}>
                <Table.Cell themeOverride={noFill} colSpan={4}>No items to review.</Table.Cell>
              </Table.Row>
            )}
            {groupsOf(subset).flatMap((g) => {
              const inGroup = subset.filter((r) => r.group === g)
              const all = rows.filter((r) => r.group === g && r.typeId !== 'modules' && (g === 'Whole course' || !r.extra))
              const coming = all.filter((r) => !r.extra && choiceOf(r, choices) !== 'leave').length
              // The group bar is for the learning items (modules and types). The general items have no bar.
              const bar = g !== 'Whole course'
              return [
                bar && <Table.Row themeOverride={noFill} key={`g-${g}`} data-group="true">
                  <Table.Cell themeOverride={noFill} colSpan={4}>
                    {/* The same module bar as the course preview: light grey, a caret, and it opens and closes the group. */}
                    <View as="div" background={legacy ? 'secondary' : undefined}>
                      <button
                        type="button"
                        aria-expanded={!closedGroups.includes(g)}
                        onClick={() => toggleGroup(g)}
                        style={{
                          all: 'unset',
                          boxSizing: 'border-box',
                          width: '100%',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: t.space.sm,
                          padding: t.space.md,
                          background: legacy ? 'transparent' : t.pageColor,
                          color: t.textColor,
                        }}
                      >
                        <span aria-hidden="true" style={{ display: 'inline-flex' }}>
                          {closedGroups.includes(g) ? <IconArrowOpenEndSolid /> : <IconArrowOpenDownSolid />}
                        </span>
                        <span style={{ flex: 1, minWidth: 0 }}><Text weight="bold">{g}</Text></span>
                        <Text color="secondary">{g === 'Whole course' ? `${all.length} issues across the course` : `${coming} of ${all.length} items will be copied`}</Text>
                      </button>
                    </View>
                  </Table.Cell>
                </Table.Row>,
                ...(bar && closedGroups.includes(g) ? [] : inGroup).map((r) => {
                  return (
                    <Table.Row themeOverride={noFill} key={r.id}>
                      <Table.Cell themeOverride={noFill}>
                        <Checkbox
                          label={<ScreenReaderContent>{`Select ${r.title}`}</ScreenReaderContent>}
                          checked={selected.includes(r.id)}
                          onChange={() => toggle(r.id)}
                        />
                      </Table.Cell>
                      <Table.Cell themeOverride={noFill}>
                        <Text as="div" weight="bold">{r.title}</Text>
                        <Text as="div" size="small" color="secondary">{r.kindLabel}</Text>
                        {r.note && (
                          <Text as="div" size="small" color="primary">
                            Your team’s note: {r.note.text}
                          </Text>
                        )}
                      </Table.Cell>
                      <Table.Cell themeOverride={noFill}>
                        {findingCell(r)}
                      </Table.Cell>
                      <Table.Cell themeOverride={noFill}>
                        {actionCell(r)}
                      </Table.Cell>
                    </Table.Row>
                  )
                }),
              ]
            })}
          </Table.Body>
        </Table>
        </div>
    )
  }

  // The buttons under the tabs.
  // Only the kinds of finding the open tab has. A kind with no rows there is left out, unless it is the one chosen.
  const shownKinds = (list: ReviewRow[]) => kinds.filter(([id]) => countOf(list, `rule:${id}`) > 0 || filter === `rule:${id}`)
  const filterRow = (list: ReviewRow[]) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: t.space.md, alignItems: 'flex-end', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: t.space.md }}>
        <div style={{ width: '18rem', maxWidth: '100%' }}>
          {shownKinds(list).length > 0 && <style>{`[id$="filter-rule-${shownKinds(list)[0][0]}"] { border-top: ${t.borderWidth} solid ${t.strokeBase}; }`}</style>}
          <SimpleSelect
            key={`findings-${filter}-${countOf(list, filter)}`}
            renderLabel={<Text weight="bold">Needs attention</Text>}
            value={filter}
            onChange={(_e, { value }) => { setFilter(String(value)); setSelected([]) }}
          >
            <SimpleSelect.Option id="filter-all" value="all">{`All items (${countOf(list, 'all')})`}</SimpleSelect.Option>
            <SimpleSelect.Option id="filter-found" value="found">{`Needs attention (${countOf(list, 'found')})`}</SimpleSelect.Option>
            <SimpleSelect.Option id="filter-none" value="none">{`Nothing found (${countOf(list, 'none')})`}</SimpleSelect.Option>
            {/* The specific kinds of finding. A line above the first one sets them apart (see the style above). */}
            {shownKinds(list).map(([id, label]) => (
              <SimpleSelect.Option key={id} id={`filter-rule-${id}`} value={`rule:${id}`}>{`${label} (${countOf(list, `rule:${id}`)})`}</SimpleSelect.Option>
            ))}
          </SimpleSelect>
        </div>
        <div style={{ width: '14rem', maxWidth: '100%' }}>
          <SimpleSelect
            key={`review-${reviewFilter}-${reviewCount(list, reviewFilter)}`}
            renderLabel={<Text weight="bold">Review status</Text>}
            value={reviewFilter}
            onChange={(_e, { value }) => { setReviewFilter(String(value) as 'all' | 'todo' | 'reviewed'); setSelected([]) }}
          >
            <SimpleSelect.Option id="review-all" value="all">{`All (${reviewCount(list, 'all')})`}</SimpleSelect.Option>
            <SimpleSelect.Option id="review-todo" value="todo">{`Not reviewed (${reviewCount(list, 'todo')})`}</SimpleSelect.Option>
            <SimpleSelect.Option id="review-done" value="reviewed">{`Reviewed (${reviewCount(list, 'reviewed')})`}</SimpleSelect.Option>
          </SimpleSelect>
        </div>
      </div>
      {/* The check, preview, message and to-do buttons at the end of the row, under the tabs. */}
      <div style={{ marginInlineStart: 'auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: t.space.md }}>
        {/* Check acts on the findings, so it stands apart from the buttons that only open something. */}
        {!cut && <Button renderIcon={<IconInfoLine />} onClick={() => setCriteriaOpen(true)}>Criteria</Button>}
        {!cut && <span aria-hidden="true" style={{ alignSelf: 'stretch', width: t.borderWidth, minHeight: '2rem', background: t.textColor }} />}
        <Button renderIcon={<IconEyeLine />} onClick={() => setPreviewOpen(true)}>Course preview</Button>
        <Button renderIcon={<IconEmailLine />} onClick={() => setHelpOpen(true)}>Ask for help</Button>
        <Button renderIcon={<IconAssignmentLine />} onClick={onToggleTodo}>To-do list ({todo.length})</Button>
      </div>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.lg }}>
      {/* Sending the help request shows a success toast that disappears by itself after a few seconds. */}
      <div role="status" aria-live="polite" style={{ position: 'fixed', top: t.space.lg, left: '50%', transform: 'translateX(-50%)', zIndex: 10000, width: 'min(32rem, calc(100% - 2rem))' }}>
        {messageSent && (
          <FigmaAlert variant="success" type="floating" dismissible onDismiss={() => setMessageSent(false)} closeLabel="Close the message">
            Your help request was sent to the service desk. Replies come to your Inbox.
          </FigmaAlert>
        )}
        {toast && !messageSent && (
          <FigmaAlert variant="success" type="floating" dismissible onDismiss={() => setToast('')} closeLabel="Close the message">
            {toast}
          </FigmaAlert>
        )}
      </div>
      {/* Running the readiness check shows the same loading as the wait after step 2. */}
      {checking && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.lg, padding: `${t.space.xl} 0` }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
            <Text as="div" weight="bold" size="large">Course readiness check</Text>
            <Text as="div" color="secondary">The check goes through the readiness criteria of your account.</Text>
          </div>
          <ReadinessLoading areas={dimensionsOf(readiness(rows, choices)).map((g) => g.dimension)} onDone={() => setChecking(false)} />
        </div>
      )}
      {!checking && (<>
      {/* The tally as small dashboard cards, so the numbers are easy to see at a glance. */}
      <div aria-live="polite" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(9rem, 1fr))', gap: t.space.md }}>
        {([
          [comeOver, 'Items that will be copied'],
          [rows.filter((r) => !done(r)).length, 'Need attention'],
          [rows.filter((r) => !r.courseWide && !r.extra && r.typeId !== 'modules' && choiceOf(r, choices) === 'leave').length, 'Items left out'],
        ] as const).map(([value, label]) => (
          <div
            key={label}
            style={{
              background: t.containerColor,
              borderRadius: t.radiusCardMd,
              boxShadow: card ? t.shadowResting : undefined,
              border: card ? undefined : `${t.borderWidth} solid ${t.borderColor}`,
              padding: t.space.md,
            }}
          >
            <Metric textAlign="start" renderLabel={<Text size="medium">{label}</Text>} renderValue={String(value)} />
          </div>
        ))}
      </div>



      {/* A module bar fills the whole row, so its cell has no padding. */}
      <style>{`
        .review-table th:first-child, .review-table tr:not([data-group="true"]) td:first-child { width: 2.25rem; min-width: 0; max-width: 2.25rem; padding-inline-end: 0; }
        .review-table th:nth-child(2), .review-table tr:not([data-group="true"]) td:nth-child(2) { padding-inline-start: 0.5rem; }
        .review-table th:first-child > div, .review-table tr:not([data-group="true"]) td:first-child > div { width: 1.5rem; }
        .review-table table { table-layout: fixed; width: 100%; }
        .review-table th:nth-child(2) { width: 24%; }
        .review-table th:nth-child(3) { width: 48%; }
        .review-table th:nth-child(4) { width: 28%; }
        .review-table tr[data-group="true"] td { padding: 0; }
      `}</style>
      <Tabs onRequestTabChange={(_e, { index }) => {
        // Ticks belong to the tab they were made in, so switching tabs clears them and hides the bulk actions.
        setTab(index)
        setSelected([])
        setBulk('')
      }}>
        <Tabs.Panel id="tab-modules" renderTitle={`Modules (${moduleLeft})`} isSelected={tab === 0} padding={tabGap}>
          {moduleRows.length > 0
            ? bigCard('Modules', moduleRows, moduleCardList(filtered(moduleRows)))
            : <Text as="p">No items in modules to review.</Text>}
        </Tabs.Panel>
        <Tabs.Panel id="tab-objects" renderTitle={`Course elements (${objectsLeft})`} isSelected={tab === 1} padding={tabGap}>
          {/* This tab lists what you chose on the previous page that is copied without a module. */}
          {standaloneRows.length > 0 ? (
            bigCard('Course elements', standaloneRows, moduleCardList(filtered(standaloneRows)))
          ) : (
            <div
              style={card ? { background: t.containerColor, borderRadius: t.radiusCardMd, boxShadow: t.shadowResting, padding: t.space.xxl } : undefined}
            >
              <div style={{ marginBottom: t.space.sm }}>
                <Text weight="bold" size="large">Course elements</Text>
              </div>
              <Text as="p" color="secondary">
                {rows.some((r) => !r.courseWide && !inModule.has(itemIdOf(r)))
                  ? 'No items to review here.'
                  : 'No course elements are copied on their own. Select items outside modules on the previous page, like a quiz or a file, and they are reviewed here.'}
              </Text>
            </div>
          )}
        </Tabs.Panel>
        {!cut && <Tabs.Panel id="tab-course" renderTitle={`General items (${generalLeft})`} isSelected={tab === 2} padding={tabGap}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: filterToCard }}>
            {filterRow(wholeRows)}
            {bulkBar('Bulk actions')}
          {wholeRows.length > 0 ? filtered(wholeRows).length > 0 ? reviewTable(filtered(wholeRows), 'Issues that affect the whole course', 'General items') : <Text as="p">No items match this filter.</Text> : <Text as="p">No items to review.</Text>}
          </div>
        </Tabs.Panel>}
      </Tabs>
      </>)}
      {/* The course as it will look after the copy, with the choice made for each item. */}
      <CoursePreviewModal open={previewOpen} onClose={() => setPreviewOpen(false)} source={{ moduleIds, keepCurrent: merging, hidden: hiddenModules(dupes), scope, picked }} noteFor={previewNote} leftOut={(id) => rows.some((r) => itemIdOf(r) === id && choiceOf(r, choices) === 'leave')} />
      {!cut && <CriteriaModal open={criteriaOpen} onClose={() => setCriteriaOpen(false)} onRunCheck={() => setChecking(true)} running={checking} results={Object.fromEntries(readiness(rows, choices).map((x) => [x.rule.id, x.status]))} />}
      <HelpModal open={helpOpen} items={(rows.filter((r) => r.hasSuggestion && !done(r)).length ? rows.filter((r) => r.hasSuggestion && !done(r)) : rows.filter((r) => r.hasSuggestion)).map((r) => ({ title: r.title, detail: r.findings.map((f) => f.detail).join(' ') || r.note?.text || '' }))} onClose={() => setHelpOpen(false)} onSend={() => { setMessageSent(true); onHelpSent() }} />
    </div>
  )
}

