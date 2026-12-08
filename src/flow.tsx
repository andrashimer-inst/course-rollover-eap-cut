import { Fragment, createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import { launchCut } from './launch'
import { setCutMode } from './reviewData'

// Two versions of the copy flow in one prototype. A switch in the Theme overlay (ThemeSwitcher.tsx) changes between them.
//   Full flow  the check against the readiness criteria of the account: Criteria window, the readiness check (after step 2,
//              in step 5 and on the summary) and every kind of finding.
//   Cut flow   no criteria and no readiness check. The review only has the findings about unused items, broken and missing links
//              and accessibility. The summary has no Course check tab.
// The cut flow starts first on this branch.
const FlowContext = createContext<{ cut: boolean; toggle: () => void }>({ cut: false, toggle: () => {} })

export function FlowProvider({ children }: { children: ReactNode }) {
  // The cut flow starts first, unless the address (a course opened by the admin) names the flow.
  const [cut, setCut] = useState(() => launchCut() ?? true)
  // Switching flows starts everything again: the key makes the whole prototype below mount fresh, so the wizard, its choices and the
  // copy history all go back to the start.
  const [round, setRound] = useState(0)
  // The findings are built from this, so it is set before anything renders.
  setCutMode(cut)
  const toggle = () => {
    setCut((c) => !c)
    setRound((r) => r + 1)
  }
  return (
    <FlowContext.Provider value={{ cut, toggle }}>
      <Fragment key={round}>{children}</Fragment>
    </FlowContext.Provider>
  )
}

export const useFlow = () => useContext(FlowContext)
