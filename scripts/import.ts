import { getPayload } from 'payload'
import config from '../src/payload.config'
import { importProjects } from './import-projects'

const cms = await getPayload({ config })
try {
  console.log(await importProjects(cms, !process.argv.includes('--apply')))
} finally {
  await cms.destroy()
  await cms.db.pool.end()
}
