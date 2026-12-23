#!/usr/bin/env node
// `npx -y @icons-d2/mcp`: serves the icons-d2 MCP server over stdio. Logs go to stderr; stdout carries the protocol.
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import { loadSets } from './data.js'
import { createServer } from './server.js'

const sets = loadSets()
serveStdio(() => createServer(sets))
console.error(`icons-d2 MCP server on stdio: ${sets.reduce((n, s) => n + s.icons.length, 0)} icons in ${sets.length} sets`)
