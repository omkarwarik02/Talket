import type { ReactNode } from 'react'
import SparkRim from './SparkRim'
import './RecordButton.css'

/** The hero's button. Leads to the recorder further down the page. */
function RecordButton({ children }: { children: ReactNode }) {
  return (
    <a className="record-button" href="#try">
      <SparkRim />
      {children}
    </a>
  )
}

export default RecordButton
