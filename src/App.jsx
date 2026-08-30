import { useEffect, useMemo, useState } from 'react'
import './App.css'

const explorerItems = [
  'agenticai',
  'OpenFolder...',
  'Generate New Workspace...',
  'Connect to...',
  'Open Folder...',
  'Open File...',
  'New File...',
  'Sessions...',
  'Symbol...'
]

const defaultProjectFiles = [
  'src/',
  'app/',
  'components/',
  'styles/',
  'public/',
  'package.json',
  'README.md'
]

const recentItems = [
  'ultron',
  'app',
  'portfolio',
  'LLMs-Meet-Speech-main',
  'NovaAssistant'
]

const promptSuggestions = [
  'Create a landing page for a SaaS product',
  'Build a dashboard for marketing analytics',
  'Generate a portfolio homepage with dark theme'
]

const starterMessages = [
  { id: 1, role: 'assistant', text: 'I can help create a workflow, prototype, or landing page from a single idea.' },
  { id: 2, role: 'assistant', text: 'Describe what to build and I will scaffold it in the workspace.' }
]

const agentProfiles = [
  { name: 'Claude Code', model: 'claude-3.7', status: 'online', tone: 'Product design' },
  { name: 'Codegen Studio', model: 'gpt-4o', status: 'online', tone: 'Frontend build' },
  { name: 'Cursor Agent', model: 'cursor', status: 'online', tone: 'App architecture' },
  { name: 'Gemini CLI', model: 'gemini', status: 'ready', tone: 'Rapid prototyping' }
]

const workspaceSteps = [
  'Analyze the brief and map the task flow',
  'Generate project structure and starter files',
  'Apply design system and visual direction',
  'Validate build and prepare handoff'
]

const generationStages = [
  'Configuring workspace layout',
  'Generating app scaffold',
  'Applying design system',
  'Validating build'
]

const workspaceTabs = ['Design', 'Preview', 'Build', 'Run']

function App() {
  const [messages, setMessages] = useState(starterMessages)
  const [draft, setDraft] = useState('')
  const [selectedSuggestion, setSelectedSuggestion] = useState(promptSuggestions[0])
  const [selectedAgent, setSelectedAgent] = useState(agentProfiles[2].name)
  const [selectedProjectFile, setSelectedProjectFile] = useState('src/main.jsx')
  const [workspaceStatus, setWorkspaceStatus] = useState('Ready to scaffold')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [runtimeLog, setRuntimeLog] = useState([
    '✓ Project skeleton created',
    '✓ Design tokens applied',
    '⏳ Rendering preview'
  ])

  const activeAgent = useMemo(
    () => agentProfiles.find((agent) => agent.name === selectedAgent) ?? agentProfiles[0],
    [selectedAgent]
  )

  const generatedProjectFiles = useMemo(() => {
    const baseFiles = [
      'src/main.jsx',
      'src/App.jsx',
      'src/App.css',
      'src/data.js',
      'public/favicon.svg',
      'package.json',
      'README.md'
    ]

    if (!selectedSuggestion) return baseFiles

    const keyword = selectedSuggestion.toLowerCase()

    if (keyword.includes('dashboard') || keyword.includes('analytics')) {
      return ['src/pages/Dashboard.jsx', 'src/components/Charts.jsx', 'src/components/Sidebar.jsx', 'src/data/metrics.js', 'src/styles/theme.css', 'package.json', 'README.md']
    }

    if (keyword.includes('portfolio')) {
      return ['src/pages/Home.jsx', 'src/components/Projects.jsx', 'src/components/Testimonial.jsx', 'src/styles/portfolio.css', 'public/og-image.png', 'package.json', 'README.md']
    }

    if (keyword.includes('saas') || keyword.includes('landing')) {
      return ['src/pages/Landing.jsx', 'src/components/Hero.jsx', 'src/components/Pricing.jsx', 'src/components/Testimonials.jsx', 'src/styles/landing.css', 'package.json', 'README.md']
    }

    return baseFiles
  }, [selectedSuggestion])

  const previewConfig = useMemo(() => {
    const keyword = selectedSuggestion.toLowerCase()

    if (keyword.includes('dashboard') || keyword.includes('analytics')) {
      return {
        label: 'Performance Dashboard',
        chips: ['analytics', 'reports', 'alerts'],
        metrics: ['+28% conversion', '42k visitors']
      }
    }

    if (keyword.includes('portfolio')) {
      return {
        label: 'Creative Portfolio',
        chips: ['projects', 'about', 'contact'],
        metrics: ['3 featured builds', 'Case studies']
      }
    }

    if (keyword.includes('saas') || keyword.includes('landing')) {
      return {
        label: 'SaaS Landing Page',
        chips: ['pricing', 'hero', 'cta'],
        metrics: ['14-day trial', 'Book demo']
      }
    }

    return {
      label: 'Product Workspace',
      chips: ['prototype', 'workflow', 'launch'],
      metrics: ['AI-ready', 'Fast setup']
    }
  }, [selectedSuggestion])

  const selectedFileMeta = useMemo(() => {
    const details = {
      'src/main.jsx': { label: 'entry point', description: 'Bootstraps the app and mounts the React runtime.' },
      'src/App.jsx': { label: 'workspace shell', description: 'Contains the dashboard layout and agent workflow state.' },
      'src/App.css': { label: 'design system', description: 'Defines the VS Code-inspired dark styling and layout.' },
      'src/pages/Dashboard.jsx': { label: 'dashboard module', description: 'Defines the analytics layout and key performance widgets.' },
      'src/pages/Landing.jsx': { label: 'landing module', description: 'Creates the hero, pricing, and conversion-focused sections.' },
      'src/pages/Home.jsx': { label: 'portfolio page', description: 'Structures the portfolio hero, project grid, and contact CTA.' },
      'src/components/Charts.jsx': { label: 'chart component', description: 'Renders metrics and trend visualizations for the dashboard.' },
      'src/components/Hero.jsx': { label: 'hero component', description: 'Builds the top-of-page spotlight and conversion message.' },
      'src/components/Projects.jsx': { label: 'portfolio cards', description: 'Showcases the featured work and project outcomes.' }
    }

    return details[selectedProjectFile] ?? {
      label: 'project file',
      description: 'This file is part of the generated AI workspace scaffold.'
    }
  }, [selectedProjectFile])

  useEffect(() => {
    if (!generatedProjectFiles.includes(selectedProjectFile)) {
      setSelectedProjectFile(generatedProjectFiles[0])
    }
  }, [generatedProjectFiles, selectedProjectFile])

  const progressPercent = (generationProgress / generationStages.length) * 100

  useEffect(() => {
    if (!isGenerating) return

    const timer = window.setInterval(() => {
      setGenerationProgress((current) => {
        const next = Math.min(current + 1, generationStages.length)

        if (next === 1) {
          setWorkspaceStatus('Configuring workspace layout...')
          setRuntimeLog((logs) => [...logs.slice(-2), '✓ Workspace configured'])
        } else if (next === 2) {
          setWorkspaceStatus('Generating app scaffold...')
          setRuntimeLog((logs) => [...logs.slice(-2), '✓ Files generated'])
        } else if (next === 3) {
          setWorkspaceStatus('Applying design system...')
          setRuntimeLog((logs) => [...logs.slice(-2), '✓ UI layout applied'])
        } else if (next >= generationStages.length) {
          setWorkspaceStatus('Ready for handoff')
          setRuntimeLog((logs) => [...logs.slice(-2), '✓ Build validation passed'])
          setIsGenerating(false)
        }

        return next
      })
    }, 800)

    return () => window.clearInterval(timer)
  }, [isGenerating])

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) return

    const userMessage = {
      id: Date.now(),
      role: 'user',
      text: trimmed
    }

    const assistantMessage = {
      id: Date.now() + 1,
      role: 'assistant',
      text: `I’ll turn that into a working agent workflow: ${trimmed}. I’ll scaffold the structure, generate the UI, and wire the prompt flow with ${activeAgent.name}.`
    }

    setMessages((current) => [...current, userMessage, assistantMessage])
    setDraft('')
    setSelectedSuggestion(trimmed)
    setWorkspaceStatus(`Scaffolding ${trimmed}`)
  }

  const handleCreateProject = () => {
    const summary = `${selectedSuggestion} with ${activeAgent.name}`
    setIsGenerating(true)
    setGenerationProgress(0)
    setWorkspaceStatus(`Generating ${activeAgent.name} workflow`)
    setRuntimeLog(['✓ Project skeleton created', '✓ Design tokens applied', '⏳ Rendering preview'])
    setMessages((current) => [
      ...current,
      {
        id: Date.now(),
        role: 'assistant',
        text: `Workspace generation started for: ${summary}. The agent will create the file structure, design system, and runnable starter UI.`
      }
    ])
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-badge">◉</div>
        <nav className="side-icons" aria-label="Sidebar navigation">
          <button className="icon active" aria-label="Explorer">◫</button>
          <button className="icon" aria-label="Search">⌕</button>
          <button className="icon" aria-label="Source control">⎇</button>
          <button className="icon" aria-label="Debug">◌</button>
          <button className="icon" aria-label="Extensions">▣</button>
          <button className="icon" aria-label="Account">◍</button>
        </nav>
        <div className="sidebar-bottom">
          <button className="icon" aria-label="Outline">›</button>
          <button className="icon" aria-label="Timeline">◫</button>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="window-controls left">
            <span className="dot red" />
            <span className="dot yellow" />
            <span className="dot green" />
          </div>

          <div className="titlebar">
            <span className="title">agenticai</span>
          </div>

          <div className="window-controls right">
            <span className="mini-btn" aria-label="Open chat">◌</span>
            <span className="mini-btn" aria-label="New terminal">⎇</span>
          </div>
        </header>

        <div className="canvas">
          <aside className="explorer-pane">
            <div className="explorer-header">Explorer</div>
            <div className="folder-root">v agenticai</div>
            <ul className="explorer-list">
              {explorerItems.map((item, index) => (
                <li key={item + index} className={item === 'agenticai' ? 'is-folder' : ''}>
                  {item}
                </li>
              ))}
            </ul>

            <div className="recent-block">
              <h3>Recent</h3>
              <ul>
                {recentItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <button className="more-link" type="button">More...</button>
            </div>

            <div className="files-block">
              <h3>Files</h3>
              <ul>
                {generatedProjectFiles.map((item) => {
                  const isFolder = item.endsWith('/')
                  const label = isFolder ? item.slice(0, -1) : item.split('/').pop()
                  const badge = isFolder ? '▣' : '◫'

                  return (
                    <li
                      key={item}
                      className={selectedProjectFile === item ? 'is-selected' : ''}
                      onClick={() => setSelectedProjectFile(item)}
                    >
                      <span className="file-badge">{badge}</span>
                      <span>{label}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </aside>

          <main className="content-panel">
            <div className="workspace-tabs" aria-label="Workspace modes">
              {workspaceTabs.map((tab, index) => (
                <button
                  key={tab}
                  type="button"
                  className={`workspace-tab ${index === 0 ? 'active' : ''}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="workspace-header">
              <div>
                <p className="eyebrow">agent workflow</p>
                <h2>Generate workspace</h2>
              </div>
              <button
                className="create-button"
                type="button"
                onClick={handleCreateProject}
                disabled={isGenerating}
              >
                {isGenerating ? 'Generating...' : 'Create project'}
              </button>
            </div>

            <div className="status-strip">
              <span className="status-pill active">Status: {workspaceStatus}</span>
              <span className="status-pill muted">Agent: {activeAgent.name}</span>
            </div>

            <div className="agent-grid">
              {agentProfiles.map((agent) => (
                <button
                  key={agent.name}
                  type="button"
                  className={`agent-card ${selectedAgent === agent.name ? 'selected' : ''}`}
                  onClick={() => setSelectedAgent(agent.name)}
                >
                  <span className="agent-dot" />
                  <div>
                    <strong>{agent.name}</strong>
                    <small>{agent.tone}</small>
                  </div>
                </button>
              ))}
            </div>

            <div className="project-panel">
              <div className="task-panel">
                <h3>Workflow</h3>
                <ul>
                  {workspaceSteps.map((step, index) => {
                    const isComplete = index < generationProgress
                    const isCurrent = index === generationProgress && isGenerating

                    return (
                      <li
                        key={step}
                        className={isComplete ? 'complete' : isCurrent ? 'current' : ''}
                      >
                        <span className="task-index">{index + 1}</span>
                        {step}
                      </li>
                    )
                  })}
                </ul>
              </div>

              <div className="summary-card">
                <h3>Project brief</h3>
                <p>{selectedSuggestion}</p>
                <div className="summary-meta">
                  <span>Model: {activeAgent.model}</span>
                  <span>Mode: {activeAgent.status}</span>
                </div>

                <div className="file-focus">
                  <span className="focus-label">Focused file</span>
                  <strong>{selectedProjectFile}</strong>
                  <small>{selectedFileMeta.label}</small>
                  <p>{selectedFileMeta.description}</p>
                </div>

                <div className="progress-block">
                  <div className="progress-header">
                    <span>Generation</span>
                    <strong>{Math.round(progressPercent)}%</strong>
                  </div>
                  <div className="progress-bar" aria-label="Generation progress">
                    <span style={{ width: `${progressPercent}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="preview-card">
              <div className="preview-topbar">
                <span className="preview-pill live">Live Preview</span>
                <span className="preview-pill">{previewConfig.label}</span>
              </div>

              <div className="preview-header-inline">
                <span className="status-dot" />
                <span>{selectedProjectFile}</span>
              </div>

              <div className="preview-tags">
                {previewConfig.chips.map((chip) => (
                  <span key={chip} className="chip">{chip}</span>
                ))}
              </div>

              <div className="preview-surface">
                <div className="mock-window">
                  <div className="mock-header" />
                  <div className="mock-content">
                    <div className="mock-sidebar" />
                    <div className="mock-main">
                      <div className="mock-card large" />
                      <div className="mock-cards">
                        <div className="mock-card" />
                        <div className="mock-card" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="preview-metrics">
                {previewConfig.metrics.map((metric) => (
                  <span key={metric}>{metric}</span>
                ))}
              </div>
            </div>

            <div className="welcome-screen">
              <div className="welcome-inner">
                <h2>Walkthroughs</h2>

                <button className="walkthrough primary" type="button">
                  <span className="badge">★</span>
                  <span>Get started with VS Code</span>
                </button>

                <button className="walkthrough secondary" type="button">
                  <span className="badge">◔</span>
                  <span>Learn the Fundamentals</span>
                </button>
              </div>

              <div className="tip-card">
                <h3>Tip:</h3>
                <p>Use /create-agent to scaffold a custom agent for your workflow.</p>
                <div className="tip-box">
                  <span>{selectedSuggestion}</span>
                </div>
                <div className="tip-actions">
                  <span>＋ Agent Models</span>
                  <span>◌</span>
                  <span>↑</span>
                </div>
              </div>
            </div>

            <div className="bottom-actions">
              <button className="action-card" type="button">
                <span className="action-icon">◌</span>
                <span>Try out the new Agents window</span>
              </button>
              <button className="action-card muted" type="button">
                <span className="action-icon">✓</span>
                <span>Show welcome page on startup</span>
              </button>
            </div>
          </main>

          <aside className="chat-panel">
            <div className="chat-header">
              <span>Chat</span>
              <div className="chat-actions">
                <button type="button">⋯</button>
                <button type="button">＋</button>
              </div>
            </div>

            <div className="session-label">Sessions</div>

            <div className="chat-body">
              {messages.map((message) => (
                <div key={message.id} className={`chat-message ${message.role}`}>
                  <span className="msg-role">{message.role === 'assistant' ? 'AI' : 'You'}</span>
                  <p>{message.text}</p>
                </div>
              ))}

              <div className="log-box">
                <div className="log-title">Runtime log</div>
                <ul>
                  {runtimeLog.map((entry, index) => (
                    <li key={`${entry}-${index}`}>{entry}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="prompt-list">
              {promptSuggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`prompt-pill ${selectedSuggestion === item ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedSuggestion(item)
                    setDraft(item)
                  }}
                >
                  {item}
                </button>
              ))}
            </div>

            <form className="composer" onSubmit={handleSubmit}>
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Describe what to build"
                rows={3}
              />
              <div className="composer-actions">
                <button type="button" className="secondary-button">Local</button>
                <button type="submit" className="primary-button">Send</button>
              </div>
            </form>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default App
