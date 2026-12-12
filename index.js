import 'dotenv/config'
import express from 'express'
import proxy from 'express-http-proxy'
import ExpressMongoSanitize from 'express-mongo-sanitize'
import { scramjetPath } from "@mercuryworkshop/scramjet/path";
import { controllerPath } from "@mercuryworkshop/scramjet-controller/path";
import { createServer } from 'node:http'
import { hostname } from 'node:os'
import url from 'node:url'
import { server as wisp, logging } from "@mercuryworkshop/wisp-js/server";

logging.set_level(logging.WARN);

const app = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use((req, res, next) => {
  if (req.body) req.body = ExpressMongoSanitize.sanitize(req.body)
  if (req.params) req.params = ExpressMongoSanitize.sanitize(req.params)
  next()
})

const currentDir = url.fileURLToPath(new URL('.', import.meta.url))
let ssrHandler

const loadHandler = async () => {
  const importPath = currentDir.includes('/dist')
    ? './astro/server/entry.mjs' // When running from /dist
    : './dist/astro/server/entry.mjs' // When running from root

  const module = await import(importPath)
  ssrHandler = module.handler
}

await loadHandler()

app.use(express.static('dist/astro/client/'))
app.use("/scramjet/", express.static(scramjetPath));
app.use("/controller/", express.static(controllerPath));

app.use(
  '/cdn',
  proxy(`https://3kh0-assets.nxweb.xyz`, {
    proxyReqPathResolver: (req) => req.url,
  }),
)

if (ssrHandler) {
  app.use(ssrHandler)
} else {
  console.error('SSR handler is not defined')
}

app.use((req, res) => {
  res.redirect('/')
})

const server = createServer()

server.on('request', (req, res) => {
  app(req, res)
})

server.on('upgrade', (req, socket, head) => {
  wisp.routeRequest(req, socket, head);
})

server.on('listening', () => {
  const address = server.address()

  console.log('Listening on:')
  if (address && typeof address === 'object' && 'port' in address) {
    console.log(`\thttp://localhost:${address.port}`)
    console.log(`\thttp://${hostname()}:${address.port}`)
    console.log(
      `\thttp://${
        address.family === 'IPv6' ? `[${address.address}]` : address.address
      }:${address.port}`,
    )
  } else {
    console.log('Server address is null')
  }
})

// https://expressjs.com/en/advanced/healthcheck-graceful-shutdown.html
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

function shutdown() {
  console.log('SIGTERM signal received: closing HTTP server')
  server.close()
  process.exit(0)
}

server.listen(process.env.PORT || 8080)
