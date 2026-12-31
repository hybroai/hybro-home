// The ready-made adapters in the a2a-adapter package, shown on the A2A Adapter page and named in its FAQ.
import type { LogoName } from '../components/site/agent-mark'

export type Streaming = 'yes' | 'no' | 'optional'
export type Adapter = { name: string; cls: string; streaming: Streaming } & ({ logo: LogoName } | { mark: string; markColor: string })

export const ADAPTER_GROUPS: { title: string; adapters: Adapter[] }[] = [
  {
    title: 'Agents',
    adapters: [
      { name: 'Claude Code', cls: 'ClaudeCodeAdapter', logo: 'claude', streaming: 'yes' },
      { name: 'Codex', cls: 'CodexAdapter', logo: 'codex', streaming: 'no' },
      { name: 'Antigravity CLI', cls: 'AntigravityAdapter', logo: 'antigravity', streaming: 'yes' },
      { name: 'Pi', cls: 'PiAdapter', logo: 'pi', streaming: 'yes' },
      { name: 'omp (oh-my-pi)', cls: 'OmpAdapter', logo: 'omp', streaming: 'yes' },
      { name: 'OpenClaw', cls: 'OpenClawAdapter', logo: 'openclaw', streaming: 'no' },
      { name: 'DeepSeek Harness', cls: 'DeepSeekHarnessAdapter', logo: 'deepseek', streaming: 'yes' },
      { name: 'Hermes Agent', cls: 'HermesAdapter', logo: 'hermes', streaming: 'yes' },
    ],
  },
  {
    title: 'Frameworks and runtimes',
    adapters: [
      { name: 'LangGraph', cls: 'LangGraphAdapter', logo: 'langgraph', streaming: 'yes' },
      { name: 'LangChain', cls: 'LangChainAdapter', logo: 'langchain', streaming: 'yes' },
      { name: 'CrewAI', cls: 'CrewAIAdapter', logo: 'crewai', streaming: 'no' },
      { name: 'n8n', cls: 'N8nAdapter', logo: 'n8n', streaming: 'no' },
      { name: 'Ollama', cls: 'OllamaAdapter', logo: 'ollama', streaming: 'yes' },
    ],
  },
  {
    title: 'Your own code',
    adapters: [
      { name: 'Python callable', cls: 'CallableAdapter', mark: 'fn', markColor: '#3DBFCF', streaming: 'optional' },
      { name: 'Custom class', cls: 'BaseA2AAdapter', mark: '{ }', markColor: '#B385F0', streaming: 'optional' },
    ],
  },
]

export const ADAPTERS: Adapter[] = ADAPTER_GROUPS.flatMap((group) => group.adapters)

/** The section of the Adapters docs page about one adapter; its heading is the class name. */
export const adapterDocsPath = (cls: string) => `/docs/a2a-adapter/adapters#${cls.toLowerCase()}`

// How to start each agent from the CLI. A line starting with # is a note, an empty line is a gap, the rest are commands.
export const CLI_AGENTS: { name: string; logo: LogoName; lines: string[] }[] = [
  {
    name: 'Claude Code',
    logo: 'claude',
    lines: ['a2a-adapter claude --port 9010', '', '# with a model of your choice', 'a2a-adapter claude --port 9010 -- --model <model>'],
  },
  {
    name: 'Codex',
    logo: 'codex',
    lines: ['a2a-adapter codex --port 9011', '', '# let it edit files in the folder', 'a2a-adapter codex --port 9011 -- --sandbox workspace-write'],
  },
  {
    name: 'Antigravity',
    logo: 'antigravity',
    lines: ['a2a-adapter antigravity --port 9014', '', '# with a model of your choice', 'a2a-adapter antigravity --port 9014 -- --model <model>'],
  },
  {
    name: 'Pi',
    logo: 'pi',
    lines: ['a2a-adapter pi --port 9012', '', '# with a model of your choice', 'a2a-adapter pi --port 9012 -- --model <model>'],
  },
  {
    name: 'omp',
    logo: 'omp',
    lines: ['a2a-adapter omp --port 9015', '', '# with a model of your choice', 'a2a-adapter omp --port 9015 --model <provider>/<model>'],
  },
  {
    name: 'OpenClaw',
    logo: 'openclaw',
    lines: ['a2a-adapter openclaw --port 9008', '', '# choose the agent and thinking level', 'a2a-adapter openclaw --port 9008 --agent-id main --thinking high'],
  },
  {
    name: 'DeepSeek',
    logo: 'deepseek',
    lines: ['# needs its extra and an API key', 'uv tool install "a2a-adapter[deepseek-harness]"', 'export DEEPSEEK_API_KEY=<your key>', 'a2a-adapter dsh --port 9013'],
  },
]
