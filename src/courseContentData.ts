// Sample content of the course being copied, for the wizard's "Select content" step. Everything here is made up.

export type TypeId =
  | 'settings' | 'syllabus' | 'modules' | 'assignments' | 'quizzes' | 'banks'
  | 'discussions' | 'pages' | 'announcements' | 'rubrics' | 'outcomes' | 'files' | 'events'

export type ContentItem = { id: string; label: string }
export type ContentType = { id: TypeId; label: string; items: ContentItem[] }

const list = (type: TypeId, labels: string[]): ContentItem[] =>
  labels.map((label, i) => ({ id: `${type}:${i + 1}`, label }))

// Course Settings and Syllabus Body are single things, so they have no list under them.
export const CONTENT_TYPES: ContentType[] = [
  { id: 'settings', label: 'Course Settings', items: [] },
  { id: 'syllabus', label: 'Syllabus Body', items: [] },
  {
    id: 'modules',
    label: 'Modules',
    items: list('modules', ['Welcome to the course', 'Week 1: Reading and responses', 'Week 2: Project proposal', 'Week 3: Reflection and review']),
  },
  {
    id: 'assignments',
    label: 'Assignments',
    items: list('assignments', ['Assignment 1: Reading response', 'Project proposal', 'Assignment 3: Reflection', 'Peer review', 'Final portfolio']),
  },
  { id: 'quizzes', label: 'Quizzes', items: list('quizzes', ['Quiz 1', 'Quiz 2', 'Quiz 3']) },
  { id: 'banks', label: 'Question Banks', items: list('banks', ['Readings, weeks 1 to 4']) },
  { id: 'discussions', label: 'Discussion Topics', items: list('discussions', ['Introduce yourself', 'Week 3 discussion', 'Outline feedback']) },
  { id: 'pages', label: 'Pages', items: list('pages', ['Course welcome', 'Week 5 overview', 'How to submit your work', 'Portfolio guide']) },
  { id: 'announcements', label: 'Announcements', items: list('announcements', ['Welcome', 'Guest speaker', 'Quiz 2 reminder', 'Office hours moved']) },
  { id: 'rubrics', label: 'Rubrics', items: list('rubrics', ['Reflection rubric', 'Presentation rubric']) },
  { id: 'outcomes', label: 'Outcomes', items: list('outcomes', ['Outcome 1: Analyze a case study', 'Outcome 2: Reflect on your own work', 'Outcome 3: Present a project to a client']) },
  { id: 'files', label: 'Files', items: list('files', ['Syllabus.pdf', 'Case study 1.pdf', 'Case study 2.pdf', 'Outline template.docx', 'Slides 2023.pptx', 'Slides week 2.pptx', 'Lab safety video.mp4']) },
  { id: 'events', label: 'Calendar Events', items: list('events', ['Guest speaker', 'Portfolio review day', 'Office hours', 'Final presentations']) },
]

export type ModuleEntry = { itemId: string; title: string; kind: 'assignment' | 'quiz' | 'page' | 'discussion' | 'file'; meta: string }

// What each module holds. The keys match the module item ids above.
export const MODULE_ENTRIES: Record<string, ModuleEntry[]> = {
  'modules:1': [
    { itemId: 'pages:1', title: 'Course welcome', kind: 'page', meta: 'Page' },
    { itemId: 'discussions:1', title: 'Introduce yourself', kind: 'discussion', meta: 'Contribute' },
    { itemId: 'files:1', title: 'Syllabus.pdf', kind: 'file', meta: 'File' },
  ],
  'modules:2': [
    { itemId: 'files:2', title: 'Case study 1.pdf', kind: 'file', meta: 'File' },
    { itemId: 'files:7', title: 'Lab safety video.mp4', kind: 'file', meta: 'Video, 4 min' },
    { itemId: 'assignments:1', title: 'Assignment 1: Reading response', kind: 'assignment', meta: 'Sep 9 | 10 pts | Submit' },
    { itemId: 'quizzes:1', title: 'Quiz 1', kind: 'quiz', meta: 'Sep 16 | 8 pts | Score at least 5' },
  ],
  'modules:3': [
    { itemId: 'assignments:2', title: 'Project proposal', kind: 'assignment', meta: 'Oct 7 | 15 pts | Submit' },
    { itemId: 'discussions:2', title: 'Week 3 discussion', kind: 'discussion', meta: 'Contribute' },
    { itemId: 'files:4', title: 'Outline template.docx', kind: 'file', meta: 'File' },
  ],
  'modules:4': [
    { itemId: 'pages:2', title: 'Week 5 overview', kind: 'page', meta: 'Mark done' },
    { itemId: 'assignments:3', title: 'Assignment 3: Reflection', kind: 'assignment', meta: 'Oct 14 | 20 pts | Score at least 15' },
    { itemId: 'quizzes:2', title: 'Quiz 2', kind: 'quiz', meta: 'Oct 21 | 10 pts' },
  ],
}

// Modules already in the course that is being copied into (the one you are working in).
// "Week 2: Project proposal" has the same name as a module in the source course on purpose: copies keep their names.
// `source` says where it came from: added by hand in this course, or copied here by an earlier copy. A new copy never replaces what was added by hand.
export const CURRENT_MODULES: { id: string; label: string; source: 'manual' | 'copied'; entries: ModuleEntry[] }[] = [
  {
    id: 'current:1',
    label: 'Getting started',
    source: 'manual',
    entries: [
      { itemId: 'current:1', title: 'Welcome announcement', kind: 'page', meta: 'Page' },
      { itemId: 'current:2', title: 'Tools you will use', kind: 'page', meta: 'Page' },
    ],
  },
  {
    id: 'current:2',
    label: 'Week 2: Project proposal',
    source: 'manual',
    entries: [
      { itemId: 'current:3', title: 'Proposal guidelines', kind: 'page', meta: 'Page' },
      { itemId: 'current:4', title: 'Proposal draft', kind: 'assignment', meta: 'Oct 12 | 15 pts | Submit' },
    ],
  },
  {
    id: 'current:3',
    label: 'Resources',
    source: 'copied',
    entries: [
      { itemId: 'current:5', title: 'Reading list.pdf', kind: 'file', meta: 'File' },
      { itemId: 'current:6', title: 'Reading reflection', kind: 'assignment', meta: 'Nov 4 | 10 pts | Submit' },
    ],
  },
]

// Where an item of the preview comes from, as the pill says it: already in the course, from an earlier copy, or coming with this copy.
// Said wherever the preview can open an item: only these kinds have a preview.
export const PREVIEW_NOTE = 'Select an item to preview it. Previews aren’t available for every item type.'

export const ORIGIN = { manual: 'In course', earlier: 'Earlier copy', incoming: 'This copy' }

// Only these kinds can be opened in a preview.
export const PREVIEW_KINDS = new Set(['Page', 'Assignment', 'File', 'Rubric', 'Discussion', 'Announcement', 'Outcome', 'Calendar event', 'Course Settings', 'Settings', 'Syllabus'])

// The item behind a line like "Course welcome (Page), in Welcome to the course", for the preview window. Null when the line is not
// about one item, or the item is of a kind that has no preview.
export function previewItemOf(content?: string): { itemId?: string; title: string; kind: string; meta?: string; where: string; origin: string } | null {
  const m = content?.match(/^(.*) \(([^)]+)\)(?:, in (.*))?$/)
  if (!m || !PREVIEW_KINDS.has(m[2])) return null
  const entry = Object.values(MODULE_ENTRIES).flat().find((e) => e.title === m[1])
  // The learning object of the course with this name, so the preview can say what is wrong with it.
  const kind = m[2] === 'Settings' ? 'Course Settings' : m[2]
  const found = CONTENT_TYPES.flatMap((c) => (c.items.length ? c.items : [{ id: c.id, label: c.label }])).find((i) => i.label === m[1] || (kind === 'Syllabus' && i.id === 'syllabus'))
  return { itemId: found?.id, title: m[1], kind, meta: entry?.meta, where: m[3] ?? 'Not in a module', origin: ORIGIN.incoming }
}

// Assignment groups and their weights, as the gradebook has them. Quizzes sit in a group too. The weights add up to 100%.
export const ASSIGNMENT_GROUPS: { name: string; weight: number; items: string[] }[] = [
  { name: 'Reading and reflection', weight: 20, items: ['assignments:1', 'assignments:3'] },
  { name: 'Projects', weight: 40, items: ['assignments:2', 'assignments:5'] },
  { name: 'Peer work', weight: 20, items: ['assignments:4'] },
  { name: 'Quizzes', weight: 20, items: ['quizzes:1', 'quizzes:2', 'quizzes:3'] },
]
// Copying only some items puts the assignments in this group, without weights.
export const IMPORTED_GROUP = 'Imported Assignments'

// The group an incoming assignment or quiz lands in. With the whole course its own group and weight come with it. With part of the course
// it goes to the imported group, which has no weight. Anything else (pages, files, ...) has no group.
export function groupOf(itemId: string, whole: boolean): { name: string; weight?: number } | undefined {
  if (!itemId.startsWith('assignments:') && !itemId.startsWith('quizzes:')) return undefined
  if (!whole) return { name: IMPORTED_GROUP }
  const g = ASSIGNMENT_GROUPS.find((x) => x.items.includes(itemId))
  return g ? { name: g.name, weight: g.weight } : undefined
}

// Said above every preview that has assignments or quizzes in it.
export const GROUPS_NOTE_WHOLE = 'Assignment groups and their weights come with the whole course. The weights add up to 100%.'
export const GROUPS_NOTE_PART = 'The assignments and quizzes you selected go into a group called Imported Assignments. Groups and weights are not copied, so set them in the gradebook after the copy.'
