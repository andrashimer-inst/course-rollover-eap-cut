import { Fragment } from 'react'
import { Tooltip } from '@instructure/ui/v11_7'

// The teacher names of a course card. Hovering or focusing a name shows that person's email in a tooltip.
// The emails are made up from the name (synthetic data): "You" is the signed-in educator.
export const emailOf = (name: string) => `${(name === 'You' ? 'User Name' : name).toLowerCase().replace(/\s+/g, '.')}@example.edu`

export default function TeacherNames({ names }: { names: string[] }) {
  return (
    <>
      {names.map((name, i) => (
        <Fragment key={name}>
          {i > 0 && ', '}
          <Tooltip renderTip={emailOf(name)} placement="top">
            <span tabIndex={0} style={{ textDecoration: 'underline dotted', textUnderlineOffset: '0.2em', cursor: 'default' }}>
              {name}
            </span>
          </Tooltip>
        </Fragment>
      ))}
    </>
  )
}
