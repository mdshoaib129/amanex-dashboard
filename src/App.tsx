import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity, AlertTriangle, Boxes, Brain, CheckCircle2, Cloud, Cpu,
  GitBranch, Globe, Lock, Radar, Server, Shield, Signal, Users,
  Workflow, Zap, ArrowUpRight, CircleDot, Layers, Container,
} from 'lucide-react'
import './app.css'

type ServerStatus = 'online' | 'degraded' | 'offline'
interface ServerNode {
  id: string
  name: string
  region: string
  status: ServerStatus
  cpu: number
  mem: number
  latency: number
}

interface Cluster {
  id: string
  name: string
  nodes: number
  pods: number
  healthy: number
  version: string
}

interface Pipeline {
  id: string
  name: string
  stage: string
  progress: number
  status: 'running' | 'passed' | 'queued'
}

interface SecurityEvent {
  id: string
  level: 'info' | 'warn' | 'critical'
  message: string
  source: string
  time: string
}

interface TeamMember {
  id: string
  name: string
  role: string
  status: 'active' | 'reviewing' | 'deploying' | 'idle'
  initials: string
  accent: string
}

const SERVERS: ServerNode[] = [
  { id: 's1', name: 'edge-us-01', region: 'USA', status: 'online', cpu: 42, mem: 61, latency: 12 },
  { id: 's2', name: 'edge-us-02', region: 'USA', status: 'online', cpu: 38, mem: 55, latency: 14 },
  { id: 's3', name: 'core-in-01', region: 'India', status: 'online', cpu: 67, mem: 72, latency: 9 },
  { id: 's4', name: 'core-in-02', region: 'India', status: 'degraded', cpu: 88, mem: 91, latency: 41 },
  { id: 's5', name: 'edge-ae-01', region: 'UAE', status: 'online', cpu: 51, mem: 63, latency: 18 },
  { id: 's6', name: 'edge-ae-02', region: 'UAE', status: 'online', cpu: 44, mem: 58, latency: 16 },
  { id: 's7', name: 'core-sa-01', region: 'Saudi', status: 'online', cpu: 33, mem: 47, latency: 22 },
  { id: 's8', name: 'dr-sa-01', region: 'Saudi', status: 'offline', cpu: 0, mem: 0, latency: 0 },
]

const CLUSTERS: Cluster[] = [
  { id: 'c1', name: 'amanex-prod', nodes: 24, pods: 318, healthy: 318, version: '1.29.4' },
  { id: 'c2', name: 'amanex-staging', nodes: 12, pods: 142, healthy: 141, version: '1.29.4' },
  { id: 'c3', name: 'edge-mesh', nodes: 48, pods: 612, healthy: 610, version: '1.28.7' },
  { id: 'c4', name: 'ai-inference', nodes: 16, pods: 96, healthy: 96, version: '1.29.4' },
]

const PIPELINES: Pipeline[] = [
  { id: 'p1', name: 'checkout-service', stage: 'Deploy', progress: 78, status: 'running' },
  { id: 'p2', name: 'auth-gateway', stage: 'Test', progress: 54, status: 'running' },
  { id: 'p3', name: 'billing-api', stage: 'Build', progress: 32, status: 'running' },
  { id: 'p4', name: 'search-indexer', stage: 'Done', progress: 100, status: 'passed' },
  { id: 'p5', name: 'notif-worker', stage: 'Queued', progress: 0, status: 'queued' },
]

const SECURITY_EVENTS: SecurityEvent[] = [
  { id: 'e1', level: 'critical', message: 'Anomalous login burst from 3 new ASNs blocked', source: 'Identity Guard', time: '14:32:08' },
  { id: 'e2', level: 'warn', message: 'Rate limit threshold reached on /v1/ingest', source: 'API Gateway', time: '14:30:51' },
  { id: 'e3', level: 'info', message: 'TLS certificate auto-rotated for *.amanex.io', source: 'Cert Manager', time: '14:28:14' },
  { id: 'e4', level: 'warn', message: 'Pod restart loop detected on core-us-02', source: 'K8s Watcher', time: '14:27:02' },
  { id: 'e5', level: 'info', message: 'WAF rule set updated to v2026.07', source: 'Edge WAF', time: '14:24:39' },
]

const TEAM: TeamMember[] = [
  { id: 't1', name: 'Aria Chen', role: 'SRE Lead', status: 'deploying', initials: 'AC', accent: '#34d399' },
  { id: 't2', name: 'Marcus Vale', role: 'Platform Eng', status: 'active', initials: 'MV', accent: '#38bdf8' },
  { id: 't3', name: 'Priya Rao', role: 'Security', status: 'reviewing', initials: 'PR', accent: '#7dd3fc' },
  { id: 't4', name: 'Jonas Berg', role: 'DevOps', status: 'active', initials: 'JB', accent: '#6ee7b7' },
  { id: 't5', name: 'Lena Ortiz', role: 'AI/Ops', status: 'active', initials: 'LO', accent: '#34d399' },
  { id: 't6', name: 'Kenji Ito', role: 'Network', status: 'idle', initials: 'KI', accent: '#a7c0cc' },
]

const STATUS_COLOR: Record<ServerStatus, string> = {
  online: 'var(--emerald-400)',
  degraded: 'var(--warn)',
  offline: 'var(--error)',
}

function useTicker(intervalMs: number) {
  const [, setTick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), intervalMs)
    return () => clearInterval(t)
  }, [intervalMs])
}

function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n))
}

export default function App() {
  const [servers, setServers] = useState(SERVERS)
  const [pipelines, setPipelines] = useState(PIPELINES)
  const [throughput, setThroughput] = useState<number[]>(Array.from({ length: 40 }, () => 600 + Math.random() * 400))
  const [latencySeries, setLatencySeries] = useState<number[]>(Array.from({ length: 40 }, () => 12 + Math.random() * 18))
  const [clock, setClock] = useState(new Date())
  useTicker(2000)

  // Live server metrics drift
  useEffect(() => {
    const t = setInterval(() => {
      setServers((prev) =>
        prev.map((s) => {
          if (s.status === 'offline') return s
          const drift = (Math.random() - 0.5) * 8
          return {
            ...s,
            cpu: clamp(s.cpu + drift),
            mem: clamp(s.mem + drift * 0.6),
            latency: clamp(s.latency + (Math.random() - 0.5) * 6, 4, 200),
          }
        }),
      )
    }, 2500)
    return () => clearInterval(t)
  }, [])

  // Pipeline progress
  useEffect(() => {
    const t = setInterval(() => {
      setPipelines((prev) =>
        prev.map((p) => {
          if (p.status !== 'running') return p
          const next = clamp(p.progress + Math.random() * 7)
          if (next >= 100) return { ...p, progress: 100, status: 'passed' as const, stage: 'Done' }
          return { ...p, progress: next }
        }),
      )
    }, 1800)
    return () => clearInterval(t)
  }, [])

  // Throughput + latency series
  useEffect(() => {
    const t = setInterval(() => {
      setThroughput((prev) => [...prev.slice(1), 600 + Math.random() * 500 + Math.sin(Date.now() / 4000) * 150])
      setLatencySeries((prev) => [...prev.slice(1), 10 + Math.random() * 20])
    }, 1000)
    return () => clearInterval(t)
  }, [])

  // Clock
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const onlineCount = servers.filter((s) => s.status === 'online').length
  const totalPods = CLUSTERS.reduce((a, c) => a + c.pods, 0)
  const healthyPods = CLUSTERS.reduce((a, c) => a + c.healthy, 0)
  const avgCpu = Math.round(servers.filter((s) => s.status !== 'offline').reduce((a, s) => a + s.cpu, 0) / (servers.length - 1))
  const runningPipelines = pipelines.filter((p) => p.status === 'running').length

  return (
    <div className="app">
      <AmbientBackground />
      <TopBar clock={clock} onlineCount={onlineCount} totalServers={servers.length} />
      <main className="grid">
        <KpiRow
          avgCpu={avgCpu}
          totalPods={totalPods}
          healthyPods={healthyPods}
          runningPipelines={runningPipelines}
          onlineCount={onlineCount}
        />
        <ThroughputPanel throughput={throughput} latency={latencySeries} />
        <ServerGrid servers={servers} />
        <ClusterPanel />
        <PipelinePanel pipelines={pipelines} />
        <SecurityPanel />
        <AIPanel />
        <TeamPanel />
      </main>
      <footer className="foot">
        <span>Amanex Solutions · Cloud Operations Center</span>
        <span className="dot" />
        <span>All systems nominal</span>
        <span className="dot" />
        <span>Region: USA · India · UAE · Saudi · 8 edges · 4 clusters</span>
      </footer>
    </div>
  )
}

function AmbientBackground() {
  return (
    <div className="ambient" aria-hidden>
      <div className="grid-lines" />
      <div className="orb orb-blue" />
      <div className="orb orb-emerald" />
      <div className="scanline" />
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="float-icon"
          style={{
            left: `${8 + i * 15}%`,
            top: `${20 + (i % 3) * 25}%`,
            animationDelay: `${i * 1.7}s`,
            animationDuration: `${9 + i * 2}s`,
          }}
        >
          {i % 2 === 0 ? <Cloud size={22} /> : <Boxes size={20} />}
        </div>
      ))}
    </div>
  )
}

function TopBar({ clock, onlineCount, totalServers }: { clock: Date; onlineCount: number; totalServers: number }) {
  const time = clock.toLocaleTimeString('en-GB')
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">
          <Cloud size={22} />
        </div>
        <div>
          <div className="brand-name">AMANEX</div>
          <div className="brand-sub">Amanex Solutions</div>
        </div>
      </div>
      <nav className="nav">
        <span className="nav-item active">Overview</span>
        <span className="nav-item">Infrastructure</span>
        <span className="nav-item">Clusters</span>
        <span className="nav-item">Pipelines</span>
        <span className="nav-item">Security</span>
        <span className="nav-item">Team</span>
      </nav>
      <div className="topbar-right">
        <div className="status-pill">
          <span className="live-dot" />
          {onlineCount}/{totalServers} servers up
        </div>
        <div className="clock">{time} UTC</div>
      </div>
    </header>
  )
}

function KpiRow(props: { avgCpu: number; totalPods: number; healthyPods: number; runningPipelines: number; onlineCount: number }) {
  const items = [
    { label: 'Server Uptime', value: `${props.onlineCount}/8`, sub: 'edges online', icon: <Server size={18} />, accent: 'var(--emerald-400)' },
    { label: 'Cluster Pods', value: `${props.healthyPods}/${props.totalPods}`, sub: 'healthy', icon: <Container size={18} />, accent: 'var(--blue-400)' },
    { label: 'Avg CPU Load', value: `${props.avgCpu}%`, sub: 'across fleet', icon: <Cpu size={18} />, accent: 'var(--emerald-300)' },
    { label: 'Active Pipelines', value: `${props.runningPipelines}`, sub: 'deploying now', icon: <Workflow size={18} />, accent: 'var(--blue-300)' },
  ]
  return (
    <section className="kpi-row">
      {items.map((k) => (
        <div className="kpi" key={k.label}>
          <div className="kpi-icon" style={{ color: k.accent, borderColor: k.accent }}>{k.icon}</div>
          <div className="kpi-body">
            <div className="kpi-value">{k.value}</div>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-sub">{k.sub}</div>
          </div>
        </div>
      ))}
    </section>
  )
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const w = 100, h = 28
  const min = Math.min(...data), max = Math.max(...data)
  const range = max - min || 1
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ')
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  )
}

function ThroughputPanel({ throughput, latency }: { throughput: number[]; latency: number[] }) {
  return (
    <section className="panel panel-wide throughput">
      <PanelHeader icon={<Activity size={16} />} title="Global Traffic & Latency" tag="LIVE" />
      <div className="throughput-body">
        <div className="metric-block">
          <div className="metric-label">Requests / sec</div>
          <div className="metric-value">{Math.round(throughput[throughput.length - 1])}<span className="unit">k</span></div>
          <Sparkline data={throughput} color="var(--emerald-400)" />
        </div>
        <div className="metric-block">
          <div className="metric-label">Edge latency p95</div>
          <div className="metric-value">{Math.round(latency[latency.length - 1])}<span className="unit">ms</span></div>
          <Sparkline data={latency} color="var(--blue-400)" />
        </div>
        <div className="metric-block region-map">
          <div className="metric-label">Edge regions</div>
          <div className="region-list">
            {['USA','India','UAE','Saudi'].map((r, i) => (
              <div className="region" key={r}>
                <Globe size={12} />
                <span>{r}</span>
                <span className="region-bar" style={{ width: `${30 + ((i*37)%70)}%` }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function ServerGrid({ servers }: { servers: ServerNode[] }) {
  return (
    <section className="panel server-grid">
      <PanelHeader icon={<Server size={16} />} title="Server Fleet" tag={`${servers.length} NODES`} />
      <div className="servers">
        {servers.map((s) => (
          <div className={`server-card status-${s.status}`} key={s.id}>
            <div className="server-head">
              <div className="server-name">
                <span className="status-dot" style={{ background: STATUS_COLOR[s.status] }} />
                {s.name}
              </div>
              <div className="server-region">{s.region}</div>
            </div>
            <div className="server-metrics">
              <Meter label="CPU" value={s.cpu} color="var(--emerald-400)" />
              <Meter label="MEM" value={s.mem} color="var(--blue-400)" />
            </div>
            <div className="server-foot">
              <Signal size={12} /> {s.status === 'offline' ? 'unreachable' : `${Math.round(s.latency)}ms`}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Meter({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="meter">
      <div className="meter-top"><span>{label}</span><span>{Math.round(value)}%</span></div>
      <div className="meter-track">
        <div className="meter-fill" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  )
}

function ClusterPanel() {
  return (
    <section className="panel cluster-panel">
      <PanelHeader icon={<Boxes size={16} />} title="Kubernetes Clusters" tag="K8s" />
      <div className="clusters">
        {CLUSTERS.map((c) => {
          const pct = Math.round((c.healthy / c.pods) * 100)
          return (
            <div className="cluster-row" key={c.id}>
              <div className="cluster-head">
                <Layers size={14} />
                <span className="cluster-name">{c.name}</span>
                <span className="cluster-ver">v{c.version}</span>
              </div>
              <div className="cluster-stats">
                <span><CircleDot size={11} /> {c.nodes} nodes</span>
                <span><Container size={11} /> {c.pods} pods</span>
                <span className={pct < 100 ? 'warn' : 'ok'}>{pct}% healthy</span>
              </div>
              <div className="cluster-bar">
                <div className="cluster-bar-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function PipelinePanel({ pipelines }: { pipelines: Pipeline[] }) {
  return (
    <section className="panel pipeline-panel">
      <PanelHeader icon={<GitBranch size={16} />} title="DevOps Pipelines" tag="CI/CD" />
      <div className="pipelines">
        {pipelines.map((p) => (
          <div className="pipeline-row" key={p.id}>
            <div className="pipeline-head">
              <Workflow size={13} />
              <span className="pipeline-name">{p.name}</span>
              <span className={`pipeline-status status-${p.status}`}>
                {p.status === 'running' && <span className="spin"><Zap size={11} /></span>}
                {p.status === 'passed' && <CheckCircle2 size={11} />}
                {p.status === 'queued' && <span className="queued-dot" />}
                {p.stage}
              </span>
            </div>
            <div className="pipeline-track">
              <div className="pipeline-fill" style={{ width: `${p.progress}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function SecurityPanel() {
  return (
    <section className="panel security-panel">
      <PanelHeader icon={<Shield size={16} />} title="Security Monitoring" tag="SOC" />
      <div className="sec-banner">
        <Radar size={14} />
        <span>Threat radar active · 0 critical in last hour</span>
      </div>
      <div className="sec-events">
        {SECURITY_EVENTS.map((e) => (
          <div className={`sec-event level-${e.level}`} key={e.id}>
            <div className="sec-level">
              {e.level === 'critical' ? <AlertTriangle size={13} /> : e.level === 'warn' ? <AlertTriangle size={13} /> : <Lock size={13} />}
            </div>
            <div className="sec-body">
              <div className="sec-msg">{e.message}</div>
              <div className="sec-meta">{e.source} · {e.time}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function AIPanel() {
  const actions = [
    { text: 'Scaled checkout-service to 6 replicas (predicted traffic spike)', time: '14:31' },
    { text: 'Rebalanced pods on edge-mesh — 3 hot nodes cooled', time: '14:28' },
    { text: 'Flagged anomalous login pattern for SOC review', time: '14:25' },
    { text: 'Pre-warmed cache layer in Singapore region', time: '14:20' },
  ]
  return (
    <section className="panel ai-panel">
      <PanelHeader icon={<Brain size={16} />} title="AI Operations Copilot" tag="AUTONOMOUS" />
      <div className="ai-banner">
        <div className="ai-orb"><Brain size={18} /></div>
        <div>
          <div className="ai-title">Autonomous remediation engaged</div>
          <div className="ai-sub">Monitoring 4 clusters · 8 edges · 4 regions · 1,168 pods</div>
        </div>
      </div>
      <div className="ai-actions">
        {actions.map((a, i) => (
          <div className="ai-action" key={i}>
            <ArrowUpRight size={13} />
            <div>
              <div className="ai-action-text">{a.text}</div>
              <div className="ai-action-time">{a.time}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function TeamPanel() {
  const statusLabel: Record<TeamMember['status'], string> = {
    active: 'On call',
    reviewing: 'Reviewing',
    deploying: 'Deploying',
    idle: 'Available',
  }
  return (
    <section className="panel team-panel">
      <PanelHeader icon={<Users size={16} />} title="Engineering Team" tag="ON DUTY" />
      <div className="team">
        {TEAM.map((m) => (
          <div className="team-card" key={m.id}>
            <div className="avatar" style={{ borderColor: m.accent, color: m.accent }}>
              {m.initials}
              <span className="avatar-status" style={{ background: m.status === 'idle' ? 'var(--silver-500)' : m.accent }} />
            </div>
            <div className="team-info">
              <div className="team-name">{m.name}</div>
              <div className="team-role">{m.role}</div>
              <div className="team-status" style={{ color: m.status === 'idle' ? 'var(--text-faint)' : 'var(--emerald-300)' }}>
                <span className="status-dot-sm" style={{ background: m.status === 'idle' ? 'var(--silver-500)' : m.accent }} />
                {statusLabel[m.status]}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function PanelHeader({ icon, title, tag }: { icon: React.ReactNode; title: string; tag: string }) {
  return (
    <div className="panel-head">
      <div className="panel-title">
        <span className="panel-icon">{icon}</span>
        {title}
      </div>
      <span className={`panel-tag${tag === 'LIVE' ? ' panel-tag-live' : ''}`}>{tag}</span>
    </div>
  )
}
