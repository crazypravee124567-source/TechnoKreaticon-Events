import { mkdirSync, readFileSync } from 'node:fs'
import { Readable } from 'node:stream'
import { handleApi } from './api.js'

// Give the Vite server and integration tests the same prepared-statement interface as D1.
export async function localDatabase(file = ':memory:') {
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(file)
  db.exec('CREATE TABLE IF NOT EXISTS migrations (tag TEXT PRIMARY KEY)')
  const { entries } = JSON.parse(readFileSync('drizzle/meta/_journal.json', 'utf8'))
  for (const { tag } of entries) {
    if (db.prepare('SELECT 1 FROM migrations WHERE tag = ?').get(tag)) continue
    db.exec('BEGIN')
    try {
      db.exec(readFileSync('drizzle/' + tag + '.sql', 'utf8'))
      db.prepare('INSERT INTO migrations VALUES (?)').run(tag)
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
  return {
    db,
    prepare: sql => ({
      bind: (...values) => ({ run: () => ({ meta: db.prepare(sql).run(...values) }) }),
    }),
  }
}

export async function installApi(server) {
  mkdirSync('.local', { recursive: true })
  const storage = await localDatabase('.local/summit.sqlite')
  server.httpServer?.once('close', () => storage.db.close())
  server.middlewares.use(async (req, res, next) => {
    if (!req.url.startsWith('/api/')) return next()
    try {
      const request = new Request('http://localhost' + req.url, {
        method: req.method, headers: req.headers, duplex: 'half',
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : Readable.toWeb(req),
      })
      const response = await handleApi(request, storage)
      res.writeHead(response.status, Object.fromEntries(response.headers))
      res.end(await response.text())
    } catch (error) { next(error) }
  })
}
