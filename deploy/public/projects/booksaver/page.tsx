import ProjectArticle from '../ProjectArticle'
import { booksaver } from '../booksaver'

export const metadata = { title: booksaver.title, description: booksaver.description }

export default function BookSaver() {
  return (
    <ProjectArticle
      {...booksaver}
      recordingPlanned
      diagram={{
        src: '/projects/booksaver/diagram.png',
        alt: 'BookSaver Agent architecture and price monitoring workflow',
        width: 2280,
        height: 2829,
      }}
    />
  )
}
