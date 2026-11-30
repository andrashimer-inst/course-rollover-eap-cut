import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  Button, ChevronDownInstUIIcon, Heading, ChevronRightInstUIIcon, Checkbox, IconButton, IconSearchLine, KeyRoundInstUIIcon, ListFilterInstUIIcon, LockInstUIIcon,
  Maximize2InstUIIcon, PencilInstUIIcon, ScreenReaderContent, SettingsInstUIIcon, SimpleSelect, Tabs, Text, TextInput, UserInstUIIcon, UsersInstUIIcon,
  ChartColumnInstUIIcon, TrendingUpInstUIIcon, LinkInstUIIcon, BookCopyInstUIIcon,
} from '@instructure/ui/v11_7'
import DesktopWrapper from './DesktopWrapper'
import { FlowSwitch } from './flow'
import { useAppThemeKey, useSurfaceTokens } from './appTheme'

// The admin's Dashboard: what the Dashboard item of the global nav opens. Task cards (find courses, find people, shortcuts, a global
// announcement). Course import is one of the shortcuts, after Permissions, and it opens the Course import page of the admin.
// Only that shortcut does something in this prototype. The data is made up.

// The name of the teacher of the prototype, as the other pages show it.
const TEACHER = 'A. Rivera'

export default function AdminDashboard({ onNavigate, onOpenCourse, onOpenImport }: { onNavigate: (label: string) => void; onOpenCourse: () => void; onOpenImport: () => void }) {
  const t = useSurfaceTokens()
  const themed = useAppThemeKey() !== 'legacy'
  const [tab, setTab] = useState(0)
  const [deleted, setDeleted] = useState(false)

  const card = (title: string, description: string, body: ReactNode, opts: { icon?: ReactNode; end?: ReactNode } = {}) => (
    <section
      aria-label={title}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: t.space.lg,
        ...(themed
          ? { background: t.containerColor, borderRadius: t.radiusCardMd, boxShadow: t.shadowResting, padding: t.space.xxl }
          : { border: `${t.borderWidth} solid ${t.borderColor}`, borderRadius: t.radiusCardSm, padding: t.space.lg }),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: t.space.md }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.xs, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: t.space.sm }}>
            {opts.icon && <span aria-hidden="true" style={{ display: 'inline-flex' }}>{opts.icon}</span>}
            <Heading level="h3" as="h2">{title}</Heading>
          </div>
          <Text color="secondary">{description}</Text>
        </div>
        {opts.end}
      </div>
      {body}
    </section>
  )
  const select = (label: string, value: string, options: string[], grow = true) => (
    <div style={{ flex: grow ? '1 1 10rem' : undefined, minWidth: 0 }}>
      <SimpleSelect renderLabel={<Text>{label}</Text>} defaultValue={value}>
        {options.map((o) => <SimpleSelect.Option key={o} id={`${label}-${o}`} value={o}>{o}</SimpleSelect.Option>)}
      </SimpleSelect>
    </div>
  )
  const empty = (text: string) => (
    <div style={{ border: `${t.borderWidth} solid ${t.borderColor}`, borderRadius: t.radiusCardSm, padding: t.space.xl, textAlign: 'center' }}>
      <Text>{text}</Text>
    </div>
  )
  const expand = (what: string) => (
    <IconButton screenReaderLabel={`Expand ${what}`} size="medium"><Maximize2InstUIIcon /></IconButton>
  )
  // A shortcut is a wide button with the page name and an arrow. Only Course import goes anywhere here.
  // `highlight` is for the prototype only: it marks the shortcut with a ring, so the people who test it can find it.
  const shortcut = (label: string, icon: ReactNode, onClick?: () => void, highlight = false) => {
    const button = (
      <Button key={label} display="block" textAlign="start" renderIcon={icon} onClick={onClick ?? (() => {})}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: t.space.xs }}>{label}<ChevronRightInstUIIcon size="sm" /></span>
      </Button>
    )
    if (!highlight) return button
    return (
      <div key={label} style={{ position: 'relative' }}>
        <style>{`
          @keyframes proto-pulse { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, ${t.linkColor} 45%, transparent); } 70% { box-shadow: 0 0 0 0.5rem color-mix(in srgb, ${t.linkColor} 0%, transparent); } 100% { box-shadow: 0 0 0 0 color-mix(in srgb, ${t.linkColor} 0%, transparent); } }
          .proto-highlight { border-radius: ${t.radiusCardSm}; outline: 0.125rem solid ${t.linkColor}; outline-offset: 0.125rem; animation: proto-pulse 2s ease-out infinite; }
          @media (prefers-reduced-motion: reduce) { .proto-highlight { animation: none; } }
        `}</style>
        <div className="proto-highlight">{button}</div>
      </div>
    )
  }

  const tasks = (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: t.space.xl, alignItems: 'flex-start' }}>
      <div style={{ flex: '2 1 28rem', minWidth: 0, display: 'flex', flexDirection: 'column', gap: t.space.xl }}>
        {card('Find courses', 'Search by name, course code, SIS ID, or instructor.', (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: t.space.md }}>
              {select('Account', 'Root account', ['Root account'])}
              {select('Term', 'Default term', ['Default term', 'Fall 2025', 'Spring 2025'])}
              {select('Search by', 'All fields', ['All fields', 'Course name', 'Course code', 'SIS ID', 'Instructor'])}
            </div>
            <div style={{ display: 'flex', gap: t.space.md, alignItems: 'flex-end' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <TextInput renderLabel={<Text>Search</Text>} placeholder="Search all fields..." renderBeforeInput={<IconSearchLine />} />
              </div>
              <Button renderIcon={<ListFilterInstUIIcon />}>Filters</Button>
            </div>
            {empty('Search for a course. Enter a name, course code, SIS ID, or instructor to get started.')}
          </>
        ), { icon: <IconSearchLine />, end: expand('find courses') })}
        {card('Find people', 'Search by name, email, or SIS ID.', (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: t.space.md, alignItems: 'flex-end' }}>
              {select('Account', 'Root account', ['Root account'])}
              {select('Role', 'All roles', ['All roles', 'Teacher', 'Student', 'Admin'])}
              <div style={{ flex: '1 1 10rem', minWidth: 0 }}>
                <TextInput renderLabel={<Text>People</Text>} placeholder="Search in people..." renderBeforeInput={<IconSearchLine />} />
              </div>
            </div>
            <Checkbox variant="toggle" label="Include deleted users in search results" checked={deleted} onChange={() => setDeleted(!deleted)} />
            {empty('Search for a person. Enter a name, email, or SIS ID to get started.')}
          </>
        ), { icon: <IconSearchLine />, end: expand('find people') })}
      </div>
      <div style={{ flex: '1 1 20rem', minWidth: 0, display: 'flex', flexDirection: 'column', gap: t.space.xl }}>
        {card('Shortcuts', 'Pin the pages you use most', (
          <>
            {select('Account', 'Root account', ['Root account'], false)}
            <div style={{ display: 'flex', flexDirection: 'column', gap: t.space.sm }}>
              {shortcut('Developer Keys', <KeyRoundInstUIIcon />)}
              {shortcut('Sub-accounts', <UsersInstUIIcon />)}
              {shortcut('Reports', <ChartColumnInstUIIcon />)}
              {shortcut('Analytics Hub', <TrendingUpInstUIIcon />)}
              {shortcut('Permissions', <LockInstUIIcon />)}
              {/* The one shortcut that goes somewhere in this prototype: the admin's Course import page. */}
              {shortcut('Course import', <BookCopyInstUIIcon />, onOpenImport, true)}
            </div>
          </>
        ), { icon: <LinkInstUIIcon />, end: <Button renderIcon={<PencilInstUIIcon />}>Edit</Button> })}
        {card('Global announcement', 'Publish an announcement to everyone in the account.', (
          <>
            {select('Account', 'Root account', ['Root account'], false)}
            <Button color="primary" display="block">Create announcement</Button>
          </>
        ), { icon: <IconSearchLine /> })}
      </div>
    </div>
  )

  return (
    <DesktopWrapper
      pageTitle={`Hi, ${TEACHER}!`}
      hideBreadcrumb
      activeNav="Dashboard"
      onNavigate={onNavigate}
      onOpenCourse={onOpenCourse}
      headerActions={<FlowSwitch />}
      barActions={<FlowSwitch />}
      description="Find what you need and jump right in."
      actions={
        <>
          <Button renderIcon={<UserInstUIIcon />}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: t.space.xs }}>Admin<ChevronDownInstUIIcon size="sm" /></span>
          </Button>
          <Button color="primary" renderIcon={<SettingsInstUIIcon />}>Customize Dashboard</Button>
        </>
      }
      fullWidth
    >
      <Tabs onRequestTabChange={(_e, { index }) => setTab(index)}>
        <Tabs.Panel id="dash-tasks" renderTitle="Tasks" isSelected={tab === 0} padding={themed ? 'general.spaceXl 0 0 0' : 'general.spaceMd 0 0 0'}>{tasks}</Tabs.Panel>
        <Tabs.Panel id="dash-insights" renderTitle="Data insights" isSelected={tab === 1} padding={themed ? 'general.spaceXl 0 0 0' : 'general.spaceMd 0 0 0'}>
          <Text color="secondary">Data insights are not part of this prototype.</Text>
        </Tabs.Panel>
      </Tabs>
      <ScreenReaderContent>Dashboard of the admin</ScreenReaderContent>
    </DesktopWrapper>
  )
}
