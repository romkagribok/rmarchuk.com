import ProjectIndex from './ProjectIndex'
import { booksaver } from './booksaver'

export const metadata = { title: 'Projects' }

export default function Projects() {
  return <ProjectIndex projects={[booksaver]} />
}
