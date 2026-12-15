import { RichText } from '@payloadcms/richtext-lexical/react'
import ProjectArticle from '../ProjectArticle'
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
  const hasDecisions = engineeringDecisions?.root.children.some(
    node => node.type !== 'paragraph' || (Array.isArray(node.children) && node.children.length > 0),
  )

  return (
    <ProjectArticle
      title={title}
      description={description}
      demoType={demoType}
      demoURL={demoURL}
      repositoryURL={repositoryURL}
      recordingPlanned={project.slug === 'booksaver'}
      diagram={typeof diagram === 'object' && diagram ? {
        src: `/projects/${project.slug}/diagram`,
        alt: diagram.alt,
        width: diagram.width,
        height: diagram.height,
      } : undefined}
    >
      {engineeringDecisions && hasDecisions && <RichText data={engineeringDecisions} />}
    </ProjectArticle>
  )
}
