import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getProject } from '@/projects'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const project = await getProject((await params).slug)
  if (!project) notFound()
  return { title: project.title, description: project.description }
}

export default async function ProjectPage({ params }: Props) {
  const project = await getProject((await params).slug)
  if (!project) notFound()

  const { title, description, demoType, demoURL, repositoryURL, engineeringDecisions, diagram } = project
  const image = `/projects/${project.slug}/diagram`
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
        {typeof diagram === 'object' && diagram && (
          <section>
            <h2>Architecture</h2>
            <a href={image}>
              <img src={image} alt={diagram.alt} width={diagram.width ?? undefined} height={diagram.height ?? undefined} />
              View full-size diagram ↗
            </a>
          </section>
        )}
        <section>
          <h2>Engineering decisions</h2>
          <RichText data={engineeringDecisions} />
        </section>
      </article>
    </main>
  )
}
