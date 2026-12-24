import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express'
import { createProfileDatabase } from './db.ts'
import { validateProfilePayload } from './validation.ts'

const HOST = '127.0.0.1'
const PORT = Number(process.env.PORT ?? 3001)

const db = createProfileDatabase()
const app = express()

app.use(express.json({ limit: '16kb' }))

app.get('/api/profile', (_req: Request, res: Response) => {
  const profile = db.getProfile()
  if (!profile) {
    res.status(404).json({ error: 'No saved profile found.' })
    return
  }
  res.status(200).json(profile)
})

app.put('/api/profile', (req: Request, res: Response) => {
  const validation = validateProfilePayload(req.body)
  if (!validation.valid) {
    res.status(400).json({
      error: 'Invalid profile input.',
      fields: validation.errors,
    })
    return
  }

  const saved = db.saveProfile(validation.data)
  res.status(200).json(saved)
})

app.delete('/api/profile', (_req: Request, res: Response) => {
  const deleted = db.deleteProfile()
  if (!deleted) {
    res.status(404).json({ error: 'No saved profile found.' })
    return
  }
  res.status(200).json({ deleted: true })
})

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (
    typeof err === 'object' &&
    err !== null &&
    'type' in err &&
    (err as { type?: string }).type === 'entity.parse.failed'
  ) {
    res.status(400).json({ error: 'Invalid JSON request body.' })
    return
  }
  res.status(500).json({ error: 'Internal server error.' })
})

const server = app.listen(PORT, HOST, () => {
  console.log(`Credit Saathi API listening at http://${HOST}:${PORT}`)
})

function shutdown() {
  server.close(() => {
    db.close()
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
