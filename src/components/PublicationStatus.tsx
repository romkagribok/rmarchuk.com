'use client'

import { useEffect, useState } from 'react'
import type { PublicationStatus as Views } from '../publishing/publish'

type Report = Views & { stale: boolean; live: boolean; previewURL: string; checked: number }

export function PublicationStatus() {
  const [report, setReport] = useState<Report | null>()
  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout>
    async function refresh() {
      try {
        const res = await fetch('/api/publication-status', { cache: 'no-store', signal: controller.signal })
        if (res.status === 404) return
        if (!res.ok) throw new Error()
        setReport(await res.json())
      } catch {
        if (!controller.signal.aborted) setReport(null)
      }
      if (!controller.signal.aborted) timer = setTimeout(refresh, 5000)
    }
    void refresh()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [])
  if (report === undefined) return null
  const failed = !report || report.stale || report.published.error
  return (
    <aside style={{ margin: '1.5rem 0', lineHeight: 1.5 }}>
      <strong>{report?.live ? 'Public site' : 'Private rehearsal'}</strong>
      {report && !report.live && <p>Publish updates the private candidate only. Visitors still see the original site.</p>}
      {failed && <p role="alert">Publishing is delayed. Earlier content may still be visible, including withdrawn projects and Journal entries. Check the publisher.</p>}
      {report && <>
        <a href={report.previewURL} target="_blank" rel="noreferrer">Open staging ↗</a>
        {report.preview.error && <p role="alert">Preview update failed. Retrying.</p>}
        {report.preview.skipped > 0 && <p>{report.preview.skipped} missing from preview. Check the slug and draft fields.</p>}
        <p>Last checked {new Date(report.checked).toLocaleTimeString()}<br/>
          Preview {report.preview.revision?.slice(0, 8) ?? 'unavailable'}<br/>
          {report.live ? 'Public' : 'Candidate'} {report.published.revision?.slice(0, 8) ?? 'unavailable'}
        </p>
      </>}
    </aside>
  )
}
