// The ready-made adapters in the a2a-adapter package, shown on the A2A Adapter page and named in its FAQ.
import type { LogoName } from '../components/site/agent-mark'

export type Streaming = 'yes' | 'no' | 'optional'
export type Adapter = { name: string; cls: string; streaming: Streaming } & ({ logo: LogoName } | { mark: string; markColor: string })

export const ADAPTERS: Adapter[] = [
  { name: 'Claude Code', cls: 'ClaudeCodeAdapter', logo: 'claude', streaming: 'yes' },
  { name: 'Codex', cls: 'CodexAdapter', logo: 'codex', streaming: 'no' },
  { name: 'Antigravity CLI', cls: 'AntigravityAdapter', logo: 'antigravity', streaming: 'yes' },
  { name: 'Pi', cls: 'PiAdapter', logo: 'pi', streaming: 'yes' },
  { name: 'omp (oh-my-pi)', cls: 'OmpAdapter', logo: 'omp', streaming: 'yes' },
  { name: 'OpenClaw', cls: 'OpenClawAdapter', logo: 'openclaw', streaming: 'no' },
  { name: 'DeepSeek Harness', cls: 'DeepSeekHarnessAdapter', logo: 'deepseek', streaming: 'yes' },
  { name: 'Hermes Agent', cls: 'HermesAdapter', logo: 'hermes', streaming: 'yes' },
  { name: 'n8n', cls: 'N8nAdapter', logo: 'n8n', streaming: 'no' },
  { name: 'LangGraph', cls: 'LangGraphAdapter', logo: 'langgraph', streaming: 'yes' },
  { name: 'LangChain', cls: 'LangChainAdapter', logo: 'langchain', streaming: 'yes' },
  { name: 'CrewAI', cls: 'CrewAIAdapter', logo: 'crewai', streaming: 'no' },
  { name: 'Ollama', cls: 'OllamaAdapter', logo: 'ollama', streaming: 'yes' },
  { name: 'Python callable', cls: 'CallableAdapter', mark: 'fn', markColor: '#3DBFCF', streaming: 'optional' },
  { name: 'Custom class', cls: 'BaseA2AAdapter', mark: '{ }', markColor: '#B385F0', streaming: 'optional' },
]
