import Link from 'next/link'
import type { ReactNode } from 'react'

type Article = {
  title: string
  description: string
  diagram?: { src: string; alt: string; width?: number | null; height?: number | null }
  demoType?: 'app' | 'video' | 'none' | null
  demoURL?: string | null
  repositoryURL?: string | null
  recordingPlanned?: boolean
  children?: ReactNode
}

export default function ProjectArticle({
  title, description, diagram, demoType, demoURL, repositoryURL, recordingPlanned, children,
}: Article) {
  const recording = demoType === 'video' && demoURL && /\.(mp4|webm)$/i.test(new URL(demoURL).pathname)
  return (
    <main className="page">
      <Link href="/projects" className="back" prefetch={false}>← All projects</Link>
      <article>
        <h1>{title}</h1>
        <p className="intro">{description}</p>
        <div className="links">
          {demoType !== 'none' && demoURL && !recording && (
            <a href={demoURL}>{demoType === 'video' ? 'Watch recording' : 'Open app'} ↗</a>
          )}
          {repositoryURL && <a href={repositoryURL}>View source ↗</a>}
        </div>
        {recording && <video aria-label={`${title} demo`} controls playsInline preload="none" src={demoURL} />}
        {recordingPlanned && (!demoURL || demoType === 'none') && <small>Demo recording · Coming soon</small>}
        {diagram && (
          <section>
            <h2>Architecture</h2>
            <a href={diagram.src}>
              <img src={diagram.src} alt={diagram.alt} width={diagram.width ?? undefined} height={diagram.height ?? undefined} />
              View full-size diagram ↗
            </a>
          </section>
        )}
        <section>
          <h2>Engineering decisions</h2>
          {children || <small>Coming soon</small>}
        </section>
      </article>
    </main>
  )
}
