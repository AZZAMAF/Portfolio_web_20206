// Used by `npm run dev`: holds Vite back until the Express API answers, so
// the first page load does not hit the API while it is still running
// migrate + seed (which printed "http proxy error ... ECONNREFUSED").
import 'dotenv/config'
import net from 'node:net'

const port = Number(process.env.PORT) || 3000
const deadline = Date.now() + 120_000

function tryConnect() {
  const socket = net.connect({ port, host: 'localhost' })
  socket.once('connect', () => {
    socket.end()
    process.exit(0)
  })
  socket.once('error', () => {
    socket.destroy()
    if (Date.now() > deadline) {
      console.error(`API on port ${port} did not start; starting Vite anyway`)
      process.exit(0)
    }
    setTimeout(tryConnect, 300)
  })
}

tryConnect()
