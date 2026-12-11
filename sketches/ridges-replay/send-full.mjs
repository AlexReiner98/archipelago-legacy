// node send.mjs <tool> <body.json> [codefile]: POST a call to the site map's server as
// plain JSON, with the pelago-site connection's own token read from Claude's config and
// never printed. "@code" in the body is replaced by the code file's text.
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'

const [tool, bodyFile, codeFile] = process.argv.slice(2)
const config = JSON.parse(readFileSync(homedir() + '/.claude.json', 'utf8'))
const site = config.projects['C:/Users/imjyx/Documents/Github/archipelago'].mcpServers['pelago-site']
const base = new URL(site.url).origin
let body = readFileSync(bodyFile, 'utf8')
if (codeFile) body = body.replace('"@code"', JSON.stringify(readFileSync(codeFile, 'utf8')))
const res = await fetch(`${base}/agent/${tool}`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', authorization: site.headers.Authorization },
  body,
})
console.log(res.status, (await res.text()).slice(0, 30000000))
