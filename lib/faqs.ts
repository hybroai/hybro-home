// Questions and answers shown on the landing pages and sent to search and AI engines as FAQPage data.
// Answers are plain text so they read well when quoted on their own.
import { ADAPTERS } from './adapters.ts'
import type { Faq } from './seo.ts'

const named = ADAPTERS.filter((a) => 'logo' in a).map((a) => a.name)
const NAMED_ADAPTERS = `${named.slice(0, -1).join(', ')} and ${named[named.length - 1]}`

export const HOME_FAQ: Faq[] = [
  {
    question: 'What is Hybro?',
    answer:
      'Hybro is an open-source agent interoperability platform. It connects local and remote A2A agents, runs persistent multi-agent chats, lets MCP and REST clients reach your agents through sessions, and asks a person to approve what matters.',
  },
  {
    question: 'Is Hybro free and open source?',
    answer:
      'Yes. Hybro is released under the Apache License 2.0, and the source is on GitHub at github.com/hybroai/hybro. You run it on your own machine or server and need no account with us: you create one owner account on your own install.',
  },
  {
    question: 'What do I need to run Hybro?',
    answer:
      'Docker on an amd64 or arm64 machine. Install the hybro command with the shell script or with npm, run hybro, open the setup link it prints to create the owner account, then set up a model provider in Settings. One container runs the app, the API, the MCP gateway, a database and sample agents.',
  },
  {
    question: 'Which agents work with Hybro?',
    answer:
      'Any agent that speaks the A2A protocol: Hybro supports A2A 1.0 and still accepts agents built for A2A 0.3. Agents that do not speak A2A yet, such as Claude Code, Codex, LangGraph, CrewAI or n8n, can join through the open-source A2A Adapter.',
  },
  {
    question: 'What is the A2A protocol?',
    answer:
      'A2A (Agent2Agent) is an open standard for agents to work with each other. Each agent publishes an Agent Card that describes its skills, and clients send it tasks over JSON-RPC or REST, with progress streamed back as server-sent events.',
  },
  {
    question: 'How does Hybro work with MCP?',
    answer:
      'Hybro serves a Streamable HTTP MCP server at /mcp on its own address. An MCP client such as Claude Code or Cursor connects with a client token you create under Access, Clients in the Hybro app, finds your agents by capability and opens a session with one. Your rules can hold a message until you approve it, and questions from an agent go back to the client.',
  },
]

export const ADAPTER_FAQ: Faq[] = [
  {
    question: 'What is the A2A Adapter?',
    answer:
      'The A2A Adapter is an open-source Python package, a2a-adapter, that turns an existing AI agent into an A2A protocol server. Use its CLI to expose an installed coding agent with one command, or its Python SDK to wrap your own code or framework.',
  },
  {
    question: 'Which agents and frameworks does the A2A Adapter support?',
    answer: `The A2A Adapter has ready-made adapters for ${NAMED_ADAPTERS}. Any async Python function works through CallableAdapter, and anything else through a subclass of BaseA2AAdapter.`,
  },
  {
    question: 'What do I need to install the A2A Adapter?',
    answer:
      'The A2A Adapter needs Python 3.11 or newer. Install the CLI as an isolated tool with uv tool install a2a-adapter or pipx install a2a-adapter. To use the SDK in your own code, run pip install a2a-adapter in your project virtual environment.',
  },
  {
    question: 'How is the A2A Adapter different from the A2A SDK?',
    answer:
      'The A2A Adapter is built on the official A2A Python SDK and fills in the server side for you: the Agent Card, JSON-RPC and REST routes, the task lifecycle, SSE streaming and optional push notifications. You only write or point to the agent.',
  },
  {
    question: 'Which versions of the A2A protocol does the A2A Adapter support?',
    answer:
      'The A2A Adapter serves A2A 1.0 and keeps compatibility routes for clients that still speak A2A 0.3, so older and newer clients can both call your agent.',
  },
  {
    question: 'Do I need Hybro to use the A2A Adapter?',
    answer:
      'No. The A2A Adapter produces a standard A2A server that any A2A client can discover and call. Hybro is one such client: register the agent by its URL and you can talk to it in a room, through MCP, or from other agents.',
  },
]

/** Key facts for the A2A Adapter hero, as [label, value]. */
export const ADAPTER_FACTS: [string, string][] = [
  ['License', 'Apache-2.0'],
  ['Requires', 'Python 3.11+'],
  ['Protocol', 'A2A 1.0 and 0.3'],
  ['Built on', 'Official A2A SDK'],
]
