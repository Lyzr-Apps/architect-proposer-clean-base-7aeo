'use client'

import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { FiGrid, FiFilePlus, FiClock, FiSettings, FiDownload, FiSave, FiSearch, FiExternalLink, FiChevronRight, FiChevronDown, FiAlertCircle, FiCheck, FiLoader, FiTrash2, FiMenu, FiX, FiFileText, FiGitBranch, FiLayers, FiShield, FiDollarSign, FiCpu, FiActivity, FiBookOpen } from 'react-icons/fi'

// ===== TYPES =====

interface FunctionalRequirement {
  id: string
  title: string
  description: string
  priority: string
  source_issue: string
}

interface NonFunctionalRequirement {
  id: string
  title: string
  description: string
  priority: string
  category: string
}

interface BestPractice {
  title: string
  description: string
  impact: string
  effort: string
  category: string
}

interface CostOptimization {
  strategy: string
  description: string
  estimated_savings: string
}

interface SecurityCompliance {
  requirement: string
  recommendation: string
  framework: string
  priority: string
}

interface TechStack {
  component: string
  technology: string
  justification: string
}

interface DesignPattern {
  pattern: string
  use_case: string
  justification: string
}

interface ImplementationPhase {
  phase: string
  description: string
  deliverables: string
  duration: string
}

interface ProposalData {
  proposal_title: string
  executive_summary: string
  requirements_summary: string
  total_requirements_count: number
  functional_requirements: FunctionalRequirement[]
  non_functional_requirements: NonFunctionalRequirement[]
  architecture_overview: string
  best_practices: BestPractice[]
  cost_optimization: CostOptimization[]
  security_compliance: SecurityCompliance[]
  technology_stack: TechStack[]
  design_patterns: DesignPattern[]
  implementation_plan: ImplementationPhase[]
  cost_analysis: string
  timeline: string
  risks_and_mitigations: string
  assumptions_and_constraints: string
}

interface ArtifactFile {
  file_url: string
  name: string
  format_type: string
}

interface SavedProposal {
  id: string
  title: string
  repoUrl: string
  createdAt: string
  status: 'Draft' | 'Final'
  data: ProposalData
  files?: ArtifactFile[]
}

// ===== CONSTANTS =====

const AGENT_ID = '6999f810d3d55ea1a1fd70c6'
const STORAGE_KEY = 'proposalforge_history'

type Screen = 'dashboard' | 'new-proposal' | 'viewer' | 'history' | 'settings'

// ===== SAMPLE DATA =====

const SAMPLE_PROPOSAL: ProposalData = {
  proposal_title: 'E-Commerce Platform Modernization Proposal',
  executive_summary: 'This proposal outlines a comprehensive modernization plan for the legacy e-commerce platform, transitioning from a monolithic architecture to a microservices-based system. The initiative addresses 24 critical GitHub issues spanning performance bottlenecks, security vulnerabilities, and scalability limitations. Our approach leverages cloud-native technologies to deliver a 60% improvement in page load times and 99.99% uptime SLA.',
  requirements_summary: 'Analysis of the GitHub repository identified 24 requirements across 6 categories. The majority center on API performance optimization, user authentication modernization, and payment processing reliability. Critical issues include the cart abandonment bug (#142), checkout timeout errors (#156), and the inventory sync race condition (#163).',
  total_requirements_count: 24,
  functional_requirements: [
    { id: 'FR-001', title: 'Shopping Cart State Management', description: 'Implement persistent cart state using Redis-backed sessions to prevent cart abandonment due to session expiry. Must support guest and authenticated user carts with merge capability on login.', priority: 'Critical', source_issue: '#142' },
    { id: 'FR-002', title: 'Real-time Inventory Synchronization', description: 'Replace polling-based inventory checks with event-driven WebSocket updates. Implement optimistic locking to prevent overselling during high-traffic periods.', priority: 'Critical', source_issue: '#163' },
    { id: 'FR-003', title: 'Payment Gateway Failover', description: 'Implement multi-provider payment processing with automatic failover between Stripe and Adyen. Include circuit breaker pattern with configurable thresholds.', priority: 'High', source_issue: '#156' },
    { id: 'FR-004', title: 'Product Search Enhancement', description: 'Migrate from SQL LIKE queries to Elasticsearch-based full-text search with faceted filtering, autocomplete, and typo tolerance.', priority: 'High', source_issue: '#178' },
    { id: 'FR-005', title: 'Order Status Tracking', description: 'Implement real-time order tracking with push notifications via FCM/APNS and email updates at each fulfillment stage.', priority: 'Medium', source_issue: '#189' },
  ],
  non_functional_requirements: [
    { id: 'NFR-001', title: 'API Response Time', description: 'All API endpoints must respond within 200ms at P95 under normal load (1000 concurrent users).', priority: 'Critical', category: 'Performance' },
    { id: 'NFR-002', title: 'System Availability', description: 'Achieve 99.99% uptime SLA with zero-downtime deployments and automatic failover across availability zones.', priority: 'Critical', category: 'Reliability' },
    { id: 'NFR-003', title: 'Data Encryption', description: 'All PII and payment data must be encrypted at rest (AES-256) and in transit (TLS 1.3). PCI DSS Level 1 compliance required.', priority: 'High', category: 'Security' },
    { id: 'NFR-004', title: 'Horizontal Scalability', description: 'System must support auto-scaling from 2 to 50 pods based on CPU/memory metrics with sub-minute scale-up time.', priority: 'High', category: 'Scalability' },
  ],
  architecture_overview: '## Microservices Architecture\n\nThe proposed architecture follows a domain-driven design approach with clear bounded contexts:\n\n### Core Services\n- **Product Catalog Service** -- Manages product data, categories, and search indexing\n- **Order Management Service** -- Handles order lifecycle from cart to fulfillment\n- **Payment Service** -- Processes payments with multi-provider support\n- **User Service** -- Authentication, authorization, and profile management\n- **Notification Service** -- Multi-channel notifications (email, push, SMS)\n\n### Infrastructure Layer\n- API Gateway (Kong) for request routing, rate limiting, and authentication\n- Service Mesh (Istio) for inter-service communication and observability\n- Event Bus (Apache Kafka) for asynchronous event-driven communication\n- Distributed Cache (Redis Cluster) for session management and hot data',
  best_practices: [
    { title: 'API-First Design', description: 'Define OpenAPI 3.0 specifications before implementation. Use contract testing to ensure backward compatibility across service boundaries.', impact: 'High', effort: 'Medium', category: 'Best Practice' },
    { title: 'Infrastructure as Code', description: 'Manage all infrastructure using Terraform modules with remote state. Implement GitOps workflow with ArgoCD for Kubernetes deployments.', impact: 'High', effort: 'High', category: 'Best Practice' },
    { title: 'Observability Stack', description: 'Implement the three pillars of observability: structured logging (ELK), distributed tracing (Jaeger), and metrics collection (Prometheus/Grafana).', impact: 'High', effort: 'Medium', category: 'Best Practice' },
    { title: 'Reserved Instance Planning', description: 'Purchase 1-year reserved instances for baseline compute capacity. Use spot instances for batch processing and development environments.', impact: 'Medium', effort: 'Low', category: 'Cost' },
  ],
  cost_optimization: [
    { strategy: 'Right-sizing Compute Resources', description: 'Analyze current resource utilization and downsize over-provisioned instances. Implement auto-scaling policies to match demand patterns.', estimated_savings: '25-35% reduction in compute costs' },
    { strategy: 'Database Tier Optimization', description: 'Migrate read-heavy queries to read replicas. Implement connection pooling and query optimization to reduce RDS instance requirements.', estimated_savings: '15-20% reduction in database costs' },
    { strategy: 'CDN and Caching Strategy', description: 'Offload static assets and API responses to CloudFront with aggressive caching policies. Reduce origin server load by 60%.', estimated_savings: '30-40% reduction in bandwidth costs' },
  ],
  security_compliance: [
    { requirement: 'PCI DSS Level 1', recommendation: 'Implement tokenized payment processing via Stripe Elements. Ensure no raw card data touches application servers.', framework: 'PCI DSS', priority: 'Critical' },
    { requirement: 'GDPR Data Protection', recommendation: 'Implement data anonymization pipeline, consent management system, and automated data subject request handling.', framework: 'GDPR', priority: 'High' },
    { requirement: 'SOC 2 Type II', recommendation: 'Establish continuous monitoring, access controls, and audit logging. Schedule annual third-party assessment.', framework: 'SOC 2', priority: 'High' },
    { requirement: 'OWASP Top 10 Mitigation', recommendation: 'Implement WAF rules, input validation, parameterized queries, and CSP headers. Conduct quarterly penetration testing.', framework: 'OWASP', priority: 'High' },
  ],
  technology_stack: [
    { component: 'Frontend', technology: 'Next.js 14 + TypeScript', justification: 'Server-side rendering for SEO, React Server Components for performance, and strong typing for maintainability.' },
    { component: 'Backend API', technology: 'Node.js + NestJS', justification: 'TypeScript-first framework with built-in dependency injection, decorators, and OpenAPI generation.' },
    { component: 'Database', technology: 'PostgreSQL 16 + Redis', justification: 'ACID compliance for transactional data, Redis for caching and session management.' },
    { component: 'Search Engine', technology: 'Elasticsearch 8', justification: 'Full-text search with relevance tuning, faceted navigation, and autocomplete capabilities.' },
    { component: 'Message Queue', technology: 'Apache Kafka', justification: 'High-throughput event streaming for inventory updates, order events, and analytics pipeline.' },
    { component: 'Container Orchestration', technology: 'Kubernetes (EKS)', justification: 'Production-grade container orchestration with auto-scaling, rolling deployments, and self-healing.' },
  ],
  design_patterns: [
    { pattern: 'CQRS', use_case: 'Separate read and write models for product catalog and order management to optimize query performance independently.', justification: 'Enables independent scaling of read-heavy product browsing and write-heavy order processing.' },
    { pattern: 'Circuit Breaker', use_case: 'Wrap payment gateway and external API calls with circuit breakers to prevent cascade failures.', justification: 'Prevents system-wide outages when third-party services experience downtime.' },
    { pattern: 'Saga Pattern', use_case: 'Coordinate distributed transactions across order, payment, and inventory services using choreography-based sagas.', justification: 'Maintains data consistency across microservices without distributed transactions.' },
    { pattern: 'Event Sourcing', use_case: 'Store order state changes as immutable events for complete audit trail and temporal querying.', justification: 'Provides complete order history, enables replay, and supports regulatory compliance.' },
  ],
  implementation_plan: [
    { phase: 'Phase 1: Foundation', description: 'Set up Kubernetes cluster, CI/CD pipeline, and core infrastructure. Implement user authentication service and API gateway.', deliverables: 'Infrastructure as Code, Auth Service, API Gateway, CI/CD Pipeline', duration: '6 weeks' },
    { phase: 'Phase 2: Core Services', description: 'Build product catalog, cart management, and order processing services. Migrate data from legacy database.', deliverables: 'Product Service, Cart Service, Order Service, Data Migration Scripts', duration: '8 weeks' },
    { phase: 'Phase 3: Payment & Search', description: 'Implement payment processing with multi-provider support and Elasticsearch-based product search.', deliverables: 'Payment Service, Search Service, Checkout Flow', duration: '6 weeks' },
    { phase: 'Phase 4: Launch & Optimize', description: 'Performance testing, security audit, gradual traffic migration, and production cutover with rollback capability.', deliverables: 'Load Test Results, Security Audit Report, Migration Runbook, Production Deployment', duration: '4 weeks' },
  ],
  cost_analysis: '## Cost Breakdown\n\n### Infrastructure (Monthly)\n- **Compute (EKS):** $2,800 - $4,200 (auto-scaling range)\n- **Database (RDS + Redis):** $1,200 - $1,800\n- **Search (Elasticsearch):** $600 - $900\n- **CDN & Storage:** $300 - $500\n- **Monitoring & Logging:** $200 - $400\n\n### Total Monthly Infrastructure: $5,100 - $7,800\n\n### Development Investment\n- **Phase 1-4 Engineering:** $280,000 - $340,000\n- **Security Audit:** $15,000 - $25,000\n- **Performance Testing:** $8,000 - $12,000\n\n### Estimated ROI: 18-24 months based on projected 40% increase in conversion rate and 60% reduction in operational overhead.',
  timeline: '## Project Timeline\n\n- **Week 1-2:** Architecture review and infrastructure provisioning\n- **Week 3-8:** Phase 1 -- Foundation and authentication\n- **Week 9-16:** Phase 2 -- Core microservices development\n- **Week 17-22:** Phase 3 -- Payment and search integration\n- **Week 23-26:** Phase 4 -- Testing, audit, and production launch\n\n### Key Milestones\n- **Week 8:** Infrastructure complete, Auth service live\n- **Week 16:** Core services functional, data migration complete\n- **Week 22:** Full feature parity with legacy system\n- **Week 26:** Production launch with zero-downtime cutover',
  risks_and_mitigations: '## Risk Assessment\n\n### High Risk\n- **Data Migration Complexity:** Legacy database has inconsistent schemas and orphaned records\n  - *Mitigation:* Implement data validation pipeline with automated reconciliation checks\n\n- **Third-party API Dependencies:** Payment and shipping provider APIs may have breaking changes\n  - *Mitigation:* Anti-corruption layer with adapter pattern for all external integrations\n\n### Medium Risk\n- **Team Ramp-up:** Microservices and Kubernetes learning curve for existing team\n  - *Mitigation:* Dedicated training sprint (Week 1-2) and pair programming with senior architects\n\n- **Performance Regression:** New architecture may introduce latency in distributed calls\n  - *Mitigation:* Performance budgets per service, continuous benchmarking in CI pipeline',
  assumptions_and_constraints: '## Assumptions\n- GitHub repository access will be granted within the first week\n- Existing team has foundational TypeScript and React experience\n- AWS is the approved cloud provider with existing organizational account\n- Legacy system will remain operational during the migration period\n\n## Constraints\n- Budget ceiling of $400,000 for the full implementation\n- Production launch must occur within 26 weeks\n- PCI DSS compliance is non-negotiable for payment processing\n- Must maintain backward compatibility with mobile app API v2.x during transition',
}

const SAMPLE_FILES: ArtifactFile[] = [
  { file_url: 'https://example.com/proposal.pdf', name: 'E-Commerce_Modernization_Proposal.pdf', format_type: 'pdf' },
  { file_url: 'https://example.com/proposal.docx', name: 'E-Commerce_Modernization_Proposal.docx', format_type: 'docx' },
]

// ===== HELPERS =====

function safeParseJSON(data: any): ProposalData | null {
  if (!data) return null
  if (typeof data === 'object' && data.proposal_title) return data as ProposalData
  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data)
      if (parsed?.proposal_title) return parsed as ProposalData
    } catch {
      const match = data.match(/\{[\s\S]*\}/)
      if (match) {
        try {
          return JSON.parse(match[0]) as ProposalData
        } catch {
          return null
        }
      }
    }
  }
  return null
}

function loadHistory(): SavedProposal[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveHistory(proposals: SavedProposal[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(proposals))
  } catch {
    // Storage full or unavailable
  }
}

function getPriorityColor(priority: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'critical') return 'bg-red-900/40 text-red-300 border-red-700/50'
  if (p === 'high') return 'bg-orange-900/40 text-orange-300 border-orange-700/50'
  if (p === 'medium') return 'bg-yellow-900/40 text-yellow-300 border-yellow-700/50'
  if (p === 'low') return 'bg-green-900/40 text-green-300 border-green-700/50'
  return 'bg-muted text-muted-foreground border-border'
}

function formatInline(text: string): React.ReactNode {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ===== ERROR BOUNDARY =====

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ===== SUB-COMPONENTS =====

function SidebarNav({ activeScreen, setActiveScreen, sidebarOpen, setSidebarOpen }: {
  activeScreen: Screen
  setActiveScreen: (s: Screen) => void
  sidebarOpen: boolean
  setSidebarOpen: (v: boolean) => void
}) {
  const navItems: { key: Screen; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <FiGrid className="w-4 h-4" /> },
    { key: 'new-proposal', label: 'New Proposal', icon: <FiFilePlus className="w-4 h-4" /> },
    { key: 'history', label: 'History', icon: <FiClock className="w-4 h-4" /> },
    { key: 'settings', label: 'Settings', icon: <FiSettings className="w-4 h-4" /> },
  ]

  return (
    <aside className={cn("fixed inset-y-0 left-0 z-40 w-60 flex flex-col border-r border-border transition-transform duration-300 md:relative md:translate-x-0", sidebarOpen ? 'translate-x-0' : '-translate-x-full')} style={{ backgroundColor: 'hsl(20 28% 6%)' }}>
      <div className="flex items-center gap-3 px-5 py-5 border-b border-border">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'hsl(36 60% 31%)' }}>
          <FiFileText className="w-4 h-4" style={{ color: 'hsl(35 20% 95%)' }} />
        </div>
        <h1 className="text-lg font-serif font-semibold tracking-wide text-foreground">ProposalForge</h1>
        <button className="ml-auto md:hidden text-muted-foreground" onClick={() => setSidebarOpen(false)}>
          <FiX className="w-5 h-5" />
        </button>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => { setActiveScreen(item.key); setSidebarOpen(false) }}
            className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200", activeScreen === item.key ? 'text-accent-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-secondary')}
            style={activeScreen === item.key ? { backgroundColor: 'hsl(36 60% 31% / 0.2)', color: 'hsl(36 60% 45%)' } : undefined}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-border">
        <div className="rounded-lg bg-secondary p-3">
          <div className="flex items-center gap-2 mb-1">
            <FiActivity className="w-3.5 h-3.5 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">Agent Status</span>
          </div>
          <p className="text-xs text-foreground">Proposal Orchestrator</p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span className="text-xs text-muted-foreground">Ready</span>
          </div>
        </div>
      </div>
    </aside>
  )
}

function LoadingOverlay({ statusText }: { statusText: string }) {
  return (
    <div className="space-y-6 max-w-2xl mx-auto mt-12">
      <Card className="bg-card border-border shadow-lg">
        <CardContent className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <FiLoader className="w-5 h-5 animate-spin" style={{ color: 'hsl(36 60% 45%)' }} />
            <span className="text-sm font-medium text-foreground">{statusText}</span>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-6 w-3/4 bg-muted" />
            <Skeleton className="h-4 w-full bg-muted" />
            <Skeleton className="h-4 w-5/6 bg-muted" />
            <div className="pt-2" />
            <Skeleton className="h-4 w-2/3 bg-muted" />
            <div className="grid grid-cols-3 gap-4 pt-2">
              <Skeleton className="h-20 bg-muted rounded-lg" />
              <Skeleton className="h-20 bg-muted rounded-lg" />
              <Skeleton className="h-20 bg-muted rounded-lg" />
            </div>
            <div className="pt-2" />
            <Skeleton className="h-4 w-full bg-muted" />
            <Skeleton className="h-4 w-4/5 bg-muted" />
            <Skeleton className="h-32 bg-muted rounded-lg" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ProposalViewerContent({ data, files, onSave, isSaved }: {
  data: ProposalData
  files: ArtifactFile[]
  onSave: () => void
  isSaved: boolean
}) {
  const [activeTocSection, setActiveTocSection] = useState('executive-summary')
  const [tocCollapsed, setTocCollapsed] = useState(false)
  const mainRef = useRef<HTMLDivElement>(null)

  const tocSections = [
    { id: 'executive-summary', label: 'Executive Summary', icon: <FiBookOpen className="w-3.5 h-3.5" /> },
    { id: 'requirements', label: 'Requirements', icon: <FiLayers className="w-3.5 h-3.5" /> },
    { id: 'architecture', label: 'Architecture', icon: <FiCpu className="w-3.5 h-3.5" /> },
    { id: 'tech-stack', label: 'Technology Stack', icon: <FiGitBranch className="w-3.5 h-3.5" /> },
    { id: 'design-patterns', label: 'Design Patterns', icon: <FiGrid className="w-3.5 h-3.5" /> },
    { id: 'best-practices', label: 'Best Practices', icon: <FiCheck className="w-3.5 h-3.5" /> },
    { id: 'implementation', label: 'Implementation Plan', icon: <FiActivity className="w-3.5 h-3.5" /> },
    { id: 'cost-optimization', label: 'Cost Optimization', icon: <FiDollarSign className="w-3.5 h-3.5" /> },
    { id: 'security', label: 'Security & Compliance', icon: <FiShield className="w-3.5 h-3.5" /> },
    { id: 'cost-analysis', label: 'Cost Analysis', icon: <FiDollarSign className="w-3.5 h-3.5" /> },
    { id: 'timeline', label: 'Timeline', icon: <FiClock className="w-3.5 h-3.5" /> },
    { id: 'risks', label: 'Risks & Mitigations', icon: <FiAlertCircle className="w-3.5 h-3.5" /> },
    { id: 'assumptions', label: 'Assumptions', icon: <FiFileText className="w-3.5 h-3.5" /> },
  ]

  const scrollToSection = (id: string) => {
    setActiveTocSection(id)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const funcReqs = Array.isArray(data?.functional_requirements) ? data.functional_requirements : []
  const nonFuncReqs = Array.isArray(data?.non_functional_requirements) ? data.non_functional_requirements : []
  const bestPractices = Array.isArray(data?.best_practices) ? data.best_practices : []
  const costOpts = Array.isArray(data?.cost_optimization) ? data.cost_optimization : []
  const secCompliance = Array.isArray(data?.security_compliance) ? data.security_compliance : []
  const techStack = Array.isArray(data?.technology_stack) ? data.technology_stack : []
  const designPatterns = Array.isArray(data?.design_patterns) ? data.design_patterns : []
  const implPlan = Array.isArray(data?.implementation_plan) ? data.implementation_plan : []

  return (
    <div className="flex flex-col h-full">
      {/* Action Bar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10 flex-wrap">
        <h2 className="text-base font-serif font-semibold text-foreground truncate flex-1 min-w-0">{data?.proposal_title ?? 'Untitled Proposal'}</h2>
        <div className="flex items-center gap-2 flex-shrink-0">
          {Array.isArray(files) && files.map((file, idx) => (
            <a key={idx} href={file?.file_url ?? '#'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-secondary text-foreground hover:bg-muted transition-colors">
              <FiDownload className="w-3.5 h-3.5" />
              {(file?.format_type ?? 'file').toUpperCase()}
            </a>
          ))}
          <Button variant="outline" size="sm" onClick={onSave} disabled={isSaved} className="text-xs">
            {isSaved ? <><FiCheck className="w-3.5 h-3.5 mr-1" /> Saved</> : <><FiSave className="w-3.5 h-3.5 mr-1" /> Save to History</>}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* TOC Sidebar */}
        <div className={cn("border-r border-border bg-card/50 flex-shrink-0 transition-all duration-300 hidden lg:block", tocCollapsed ? 'w-0 overflow-hidden' : 'w-56')}>
          <ScrollArea className="h-full">
            <div className="py-4 px-3 space-y-0.5">
              <div className="flex items-center justify-between px-2 mb-3">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Contents</span>
                <button onClick={() => setTocCollapsed(true)} className="text-muted-foreground hover:text-foreground">
                  <FiChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
              {tocSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={cn("w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs transition-colors text-left", activeTocSection === section.id ? 'bg-secondary text-foreground font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}
                >
                  {section.icon}
                  <span className="truncate">{section.label}</span>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
        {tocCollapsed && (
          <button onClick={() => setTocCollapsed(false)} className="hidden lg:flex items-center justify-center w-8 border-r border-border bg-card/50 text-muted-foreground hover:text-foreground">
            <FiChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* Main Content */}
        <ScrollArea className="flex-1" ref={mainRef}>
          <div className="max-w-4xl mx-auto px-6 py-8 space-y-10">
            {/* Executive Summary */}
            <section id="executive-summary">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiBookOpen className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Executive Summary
              </h3>
              <Card className="bg-card border-border shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Badge variant="outline" className="text-xs border-border">{data?.total_requirements_count ?? 0} Requirements</Badge>
                  </div>
                  <div className="text-foreground">{renderMarkdown(data?.executive_summary ?? '')}</div>
                  {data?.requirements_summary && (
                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Requirements Summary</p>
                      <div className="text-foreground">{renderMarkdown(data.requirements_summary)}</div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>

            {/* Requirements */}
            <section id="requirements">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiLayers className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Requirements
              </h3>
              <Tabs defaultValue="functional" className="w-full">
                <TabsList className="bg-secondary border border-border">
                  <TabsTrigger value="functional" className="text-xs">Functional ({funcReqs.length})</TabsTrigger>
                  <TabsTrigger value="non-functional" className="text-xs">Non-Functional ({nonFuncReqs.length})</TabsTrigger>
                </TabsList>
                <TabsContent value="functional" className="mt-4 space-y-3">
                  {funcReqs.map((req, idx) => (
                    <Card key={idx} className="bg-card border-border shadow-sm">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <Badge variant="outline" className="text-xs font-mono border-border flex-shrink-0">{req?.id ?? `FR-${idx + 1}`}</Badge>
                            <span className="font-medium text-sm text-foreground truncate">{req?.title ?? 'Untitled'}</span>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {req?.source_issue && <Badge variant="outline" className="text-xs border-border">{req.source_issue}</Badge>}
                            <Badge className={cn('text-xs border', getPriorityColor(req?.priority ?? ''))}>{req?.priority ?? 'N/A'}</Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{req?.description ?? ''}</p>
                      </CardContent>
                    </Card>
                  ))}
                  {funcReqs.length === 0 && <p className="text-sm text-muted-foreground py-4">No functional requirements found.</p>}
                </TabsContent>
                <TabsContent value="non-functional" className="mt-4 space-y-3">
                  {nonFuncReqs.map((req, idx) => (
                    <Card key={idx} className="bg-card border-border shadow-sm">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <Badge variant="outline" className="text-xs font-mono border-border flex-shrink-0">{req?.id ?? `NFR-${idx + 1}`}</Badge>
                            <span className="font-medium text-sm text-foreground truncate">{req?.title ?? 'Untitled'}</span>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {req?.category && <Badge variant="outline" className="text-xs border-border">{req.category}</Badge>}
                            <Badge className={cn('text-xs border', getPriorityColor(req?.priority ?? ''))}>{req?.priority ?? 'N/A'}</Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{req?.description ?? ''}</p>
                      </CardContent>
                    </Card>
                  ))}
                  {nonFuncReqs.length === 0 && <p className="text-sm text-muted-foreground py-4">No non-functional requirements found.</p>}
                </TabsContent>
              </Tabs>
            </section>

            {/* Architecture Overview */}
            <section id="architecture">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiCpu className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Architecture Overview
              </h3>
              <Card className="bg-card border-border shadow-sm">
                <CardContent className="p-6">
                  <div className="text-foreground">{renderMarkdown(data?.architecture_overview ?? '')}</div>
                </CardContent>
              </Card>
            </section>

            {/* Technology Stack */}
            <section id="tech-stack">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiGitBranch className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Technology Stack
              </h3>
              <Card className="bg-card border-border shadow-sm overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-muted-foreground font-medium text-xs uppercase tracking-wider">Component</TableHead>
                      <TableHead className="text-muted-foreground font-medium text-xs uppercase tracking-wider">Technology</TableHead>
                      <TableHead className="text-muted-foreground font-medium text-xs uppercase tracking-wider">Justification</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {techStack.map((item, idx) => (
                      <TableRow key={idx} className="border-border">
                        <TableCell className="font-medium text-sm text-foreground">{item?.component ?? ''}</TableCell>
                        <TableCell className="text-sm"><Badge variant="outline" className="text-xs border-border font-mono">{item?.technology ?? ''}</Badge></TableCell>
                        <TableCell className="text-sm text-muted-foreground">{item?.justification ?? ''}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {techStack.length === 0 && <div className="p-4 text-sm text-muted-foreground">No technology stack defined.</div>}
              </Card>
            </section>

            {/* Design Patterns */}
            <section id="design-patterns">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiGrid className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Design Patterns
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {designPatterns.map((dp, idx) => (
                  <Card key={idx} className="bg-card border-border shadow-sm">
                    <CardContent className="p-5">
                      <h4 className="font-semibold text-sm text-foreground mb-2">{dp?.pattern ?? 'Unnamed Pattern'}</h4>
                      <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{dp?.use_case ?? ''}</p>
                      <div className="pt-2 border-t border-border">
                        <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Justification:</span> {dp?.justification ?? ''}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {designPatterns.length === 0 && <p className="text-sm text-muted-foreground py-4">No design patterns defined.</p>}
            </section>

            {/* Best Practices */}
            <section id="best-practices">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiCheck className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Best Practices
              </h3>
              <div className="space-y-3">
                {bestPractices.map((bp, idx) => (
                  <Card key={idx} className="bg-card shadow-sm" style={{ borderLeft: '3px solid hsl(36 60% 31%)' }}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h4 className="font-semibold text-sm text-foreground">{bp?.title ?? 'Untitled'}</h4>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Badge variant="outline" className="text-xs border-border">{bp?.category ?? 'General'}</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-3">{bp?.description ?? ''}</p>
                      <div className="flex gap-4">
                        <span className="text-xs text-muted-foreground">Impact: <span className="font-medium text-foreground">{bp?.impact ?? 'N/A'}</span></span>
                        <span className="text-xs text-muted-foreground">Effort: <span className="font-medium text-foreground">{bp?.effort ?? 'N/A'}</span></span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {bestPractices.length === 0 && <p className="text-sm text-muted-foreground py-4">No best practices defined.</p>}
            </section>

            {/* Implementation Plan */}
            <section id="implementation">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiActivity className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Implementation Plan
              </h3>
              <div className="space-y-4">
                {implPlan.map((phase, idx) => (
                  <Card key={idx} className="bg-card border-border shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ backgroundColor: 'hsl(36 60% 31%)', color: 'hsl(35 20% 95%)' }}>
                            {idx + 1}
                          </div>
                          <h4 className="font-semibold text-sm text-foreground">{phase?.phase ?? `Phase ${idx + 1}`}</h4>
                        </div>
                        <Badge variant="outline" className="text-xs border-border flex-shrink-0">{phase?.duration ?? 'TBD'}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-3">{phase?.description ?? ''}</p>
                      <div className="pt-2 border-t border-border">
                        <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Deliverables:</span> {phase?.deliverables ?? 'N/A'}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {implPlan.length === 0 && <p className="text-sm text-muted-foreground py-4">No implementation plan defined.</p>}
            </section>

            {/* Cost Optimization */}
            <section id="cost-optimization">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiDollarSign className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Cost Optimization
              </h3>
              <div className="space-y-3">
                {costOpts.map((co, idx) => (
                  <Card key={idx} className="bg-card border-border shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h4 className="font-semibold text-sm text-foreground">{co?.strategy ?? 'Unnamed Strategy'}</h4>
                        <Badge className="text-xs flex-shrink-0 bg-green-900/40 text-green-300 border border-green-700/50">{co?.estimated_savings ?? 'TBD'}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{co?.description ?? ''}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {costOpts.length === 0 && <p className="text-sm text-muted-foreground py-4">No cost optimization strategies defined.</p>}
            </section>

            {/* Security & Compliance */}
            <section id="security">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiShield className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Security & Compliance
              </h3>
              <div className="space-y-3">
                {secCompliance.map((sc, idx) => (
                  <Card key={idx} className="bg-card border-border shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h4 className="font-semibold text-sm text-foreground">{sc?.requirement ?? 'Unnamed Requirement'}</h4>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Badge variant="outline" className="text-xs border-border font-mono">{sc?.framework ?? ''}</Badge>
                          <Badge className={cn('text-xs border', getPriorityColor(sc?.priority ?? ''))}>{sc?.priority ?? 'N/A'}</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{sc?.recommendation ?? ''}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              {secCompliance.length === 0 && <p className="text-sm text-muted-foreground py-4">No security compliance items defined.</p>}
            </section>

            {/* Cost Analysis */}
            <section id="cost-analysis">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiDollarSign className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Cost Analysis
              </h3>
              <Card className="bg-card border-border shadow-sm">
                <CardContent className="p-6">
                  <div className="text-foreground">{renderMarkdown(data?.cost_analysis ?? '')}</div>
                </CardContent>
              </Card>
            </section>

            {/* Timeline */}
            <section id="timeline">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiClock className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Timeline
              </h3>
              <Card className="bg-card border-border shadow-sm">
                <CardContent className="p-6">
                  <div className="text-foreground">{renderMarkdown(data?.timeline ?? '')}</div>
                </CardContent>
              </Card>
            </section>

            {/* Risks & Mitigations */}
            <section id="risks">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiAlertCircle className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Risks & Mitigations
              </h3>
              <Card className="bg-card border-border shadow-sm">
                <CardContent className="p-6">
                  <div className="text-foreground">{renderMarkdown(data?.risks_and_mitigations ?? '')}</div>
                </CardContent>
              </Card>
            </section>

            {/* Assumptions & Constraints */}
            <section id="assumptions">
              <h3 className="text-xl font-serif font-semibold mb-4 text-foreground flex items-center gap-2">
                <FiFileText className="w-5 h-5" style={{ color: 'hsl(36 60% 45%)' }} />
                Assumptions & Constraints
              </h3>
              <Card className="bg-card border-border shadow-sm">
                <CardContent className="p-6">
                  <div className="text-foreground">{renderMarkdown(data?.assumptions_and_constraints ?? '')}</div>
                </CardContent>
              </Card>
            </section>

            <div className="h-12" />
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}

// ===== MAIN PAGE =====

export default function Page() {
  // Navigation
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Sample data toggle
  const [sampleMode, setSampleMode] = useState(false)

  // Proposal generation state
  const [formData, setFormData] = useState({ repoUrl: '', labels: '', issueNumbers: '', proposalTitle: '' })
  const [loading, setLoading] = useState(false)
  const [loadingStatus, setLoadingStatus] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Viewer state
  const [currentProposal, setCurrentProposal] = useState<ProposalData | null>(null)
  const [currentFiles, setCurrentFiles] = useState<ArtifactFile[]>([])
  const [currentSaved, setCurrentSaved] = useState(false)
  const [currentRepoUrl, setCurrentRepoUrl] = useState('')

  // History state
  const [history, setHistory] = useState<SavedProposal[]>([])
  const [historySearch, setHistorySearch] = useState('')

  // Load history on mount
  useEffect(() => {
    setHistory(loadHistory())
  }, [])

  // Loading status rotation
  useEffect(() => {
    if (!loading) return
    const statuses = [
      'Extracting requirements from GitHub...',
      'Analyzing architecture and best practices...',
      'Evaluating security and compliance...',
      'Composing technical proposal...',
      'Generating downloadable documents...',
    ]
    let idx = 0
    setLoadingStatus(statuses[0])
    const interval = setInterval(() => {
      idx = (idx + 1) % statuses.length
      setLoadingStatus(statuses[idx])
    }, 4000)
    return () => clearInterval(interval)
  }, [loading])

  // Generate proposal
  const handleGenerate = useCallback(async () => {
    if (!formData.repoUrl.trim()) {
      setErrorMessage('Please enter a GitHub repository URL.')
      return
    }
    setLoading(true)
    setErrorMessage('')
    setActiveAgentId(AGENT_ID)

    const message = `Generate a comprehensive technical proposal for the following GitHub repository:
Repository URL: ${formData.repoUrl.trim()}
${formData.labels.trim() ? `Issue Labels: ${formData.labels.trim()}` : ''}
${formData.issueNumbers.trim() ? `Issue Numbers: ${formData.issueNumbers.trim()}` : ''}
${formData.proposalTitle.trim() ? `Proposal Title: ${formData.proposalTitle.trim()}` : ''}

Please extract requirements from the GitHub issues, analyze the architecture, and compose a complete technical proposal.`

    try {
      const result = await callAIAgent(message, AGENT_ID)
      setActiveAgentId(null)

      if (result?.success) {
        let data = result?.response?.result
        if (typeof data === 'string') {
          try {
            data = JSON.parse(data)
          } catch {
            const jsonMatch = (data as string).match(/\{[\s\S]*\}/)
            if (jsonMatch) {
              try { data = JSON.parse(jsonMatch[0]) } catch { /* fallback */ }
            }
          }
        }

        const parsed = safeParseJSON(data)
        if (parsed) {
          const files: ArtifactFile[] = Array.isArray(result?.module_outputs?.artifact_files)
            ? result.module_outputs.artifact_files
            : []
          setCurrentProposal(parsed)
          setCurrentFiles(files)
          setCurrentSaved(false)
          setCurrentRepoUrl(formData.repoUrl.trim())
          setActiveScreen('viewer')
        } else {
          setErrorMessage('Received an unexpected response format from the agent. Please try again.')
        }
      } else {
        setErrorMessage(result?.error ?? 'Failed to generate proposal. Please try again.')
      }
    } catch (err: any) {
      setErrorMessage(err?.message ?? 'An unexpected error occurred. Please try again.')
      setActiveAgentId(null)
    } finally {
      setLoading(false)
    }
  }, [formData])

  // Save to history
  const handleSaveToHistory = useCallback(() => {
    if (!currentProposal) return
    const newProposal: SavedProposal = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      title: currentProposal.proposal_title ?? 'Untitled Proposal',
      repoUrl: currentRepoUrl,
      createdAt: new Date().toISOString(),
      status: 'Final',
      data: currentProposal,
      files: currentFiles,
    }
    const updated = [newProposal, ...history]
    setHistory(updated)
    saveHistory(updated)
    setCurrentSaved(true)
  }, [currentProposal, currentFiles, currentRepoUrl, history])

  // Delete from history
  const handleDeleteFromHistory = useCallback((id: string) => {
    const updated = history.filter((p) => p.id !== id)
    setHistory(updated)
    saveHistory(updated)
  }, [history])

  // Open a saved proposal
  const openSavedProposal = useCallback((proposal: SavedProposal) => {
    setCurrentProposal(proposal.data)
    setCurrentFiles(Array.isArray(proposal.files) ? proposal.files : [])
    setCurrentSaved(true)
    setCurrentRepoUrl(proposal.repoUrl ?? '')
    setActiveScreen('viewer')
  }, [])

  // Stats
  const thisMonthCount = useMemo(() => {
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    return history.filter((p) => (p.createdAt ?? '') >= monthStart).length
  }, [history])

  // Filtered history
  const filteredHistory = useMemo(() => {
    if (!historySearch.trim()) return history
    const q = historySearch.toLowerCase()
    return history.filter((p) =>
      (p.title ?? '').toLowerCase().includes(q) ||
      (p.repoUrl ?? '').toLowerCase().includes(q)
    )
  }, [history, historySearch])

  // Sample data for dashboard
  const displayHistory = sampleMode ? [
    { id: 'sample-1', title: 'E-Commerce Platform Modernization', repoUrl: 'https://github.com/acme/ecommerce-platform', createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'Final' as const, data: SAMPLE_PROPOSAL, files: SAMPLE_FILES },
    { id: 'sample-2', title: 'API Gateway Migration Proposal', repoUrl: 'https://github.com/acme/api-gateway', createdAt: new Date(Date.now() - 172800000).toISOString(), status: 'Draft' as const, data: SAMPLE_PROPOSAL, files: [] },
    { id: 'sample-3', title: 'Data Pipeline Optimization', repoUrl: 'https://github.com/acme/data-pipeline', createdAt: new Date(Date.now() - 345600000).toISOString(), status: 'Final' as const, data: SAMPLE_PROPOSAL, files: SAMPLE_FILES },
  ] : history

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        <SidebarNav activeScreen={activeScreen} setActiveScreen={setActiveScreen} sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        {/* Main content area */}
        <main className="flex-1 flex flex-col min-h-screen overflow-hidden">
          {/* Top bar */}
          <header className="flex items-center justify-between px-4 md:px-6 py-3 border-b border-border bg-card/50 flex-shrink-0">
            <div className="flex items-center gap-3">
              <button className="md:hidden text-muted-foreground hover:text-foreground" onClick={() => setSidebarOpen(true)}>
                <FiMenu className="w-5 h-5" />
              </button>
              <h2 className="text-sm font-medium text-foreground capitalize">
                {activeScreen === 'new-proposal' ? 'New Proposal' : activeScreen === 'viewer' ? 'Proposal Viewer' : activeScreen}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {activeAgentId && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FiLoader className="w-3.5 h-3.5 animate-spin" />
                  <span>Agent processing...</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
                <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={(checked) => {
                  setSampleMode(checked)
                  if (checked && activeScreen === 'viewer' && !currentProposal) {
                    setCurrentProposal(SAMPLE_PROPOSAL)
                    setCurrentFiles(SAMPLE_FILES)
                    setCurrentSaved(false)
                    setCurrentRepoUrl('https://github.com/acme/ecommerce-platform')
                  }
                }} />
              </div>
            </div>
          </header>

          {/* Screen content */}
          <div className="flex-1 overflow-y-auto">
            {/* ===== DASHBOARD ===== */}
            {activeScreen === 'dashboard' && (
              <div className="p-4 md:p-8 space-y-6 max-w-6xl mx-auto">
                {/* Hero CTA */}
                <Card className="bg-card border-border shadow-lg overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row items-center">
                      <div className="flex-1 p-6 md:p-8">
                        <h2 className="text-2xl font-serif font-semibold text-foreground mb-2">Create a Technical Proposal</h2>
                        <p className="text-sm text-muted-foreground mb-5 leading-relaxed max-w-md">Extract requirements from GitHub issues, analyze architecture patterns, and generate a comprehensive technical proposal -- all powered by AI.</p>
                        <Button onClick={() => setActiveScreen('new-proposal')} className="text-sm px-6" style={{ backgroundColor: 'hsl(36 60% 31%)', color: 'hsl(35 20% 95%)' }}>
                          <FiFilePlus className="w-4 h-4 mr-2" />
                          New Proposal
                        </Button>
                      </div>
                      <div className="w-full md:w-72 h-36 md:h-auto flex items-center justify-center p-6" style={{ background: 'linear-gradient(135deg, hsl(20 25% 10%) 0%, hsl(36 60% 20%) 100%)' }}>
                        <FiFileText className="w-16 h-16 opacity-30" style={{ color: 'hsl(36 60% 45%)' }} />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Stats Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Card className="bg-card border-border shadow-sm">
                    <CardContent className="p-5">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Proposals</p>
                      <p className="text-2xl font-serif font-bold text-foreground">{sampleMode ? 3 : history.length}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-card border-border shadow-sm">
                    <CardContent className="p-5">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">This Month</p>
                      <p className="text-2xl font-serif font-bold text-foreground">{sampleMode ? 2 : thisMonthCount}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-card border-border shadow-sm">
                    <CardContent className="p-5">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Agent Status</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-sm text-foreground">Ready</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Proposals */}
                <div>
                  <h3 className="text-lg font-serif font-semibold text-foreground mb-4">Recent Proposals</h3>
                  {displayHistory.length === 0 ? (
                    <Card className="bg-card border-border shadow-sm">
                      <CardContent className="p-8 text-center">
                        <FiFileText className="w-10 h-10 mx-auto text-muted-foreground mb-3 opacity-40" />
                        <p className="text-sm text-muted-foreground mb-4">No proposals yet -- get started by creating your first technical proposal.</p>
                        <Button variant="outline" size="sm" onClick={() => setActiveScreen('new-proposal')} className="text-xs">
                          <FiFilePlus className="w-3.5 h-3.5 mr-1.5" />
                          Create Proposal
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {displayHistory.slice(0, 6).map((proposal) => (
                        <Card key={proposal.id} className="bg-card border-border shadow-sm hover:shadow-md transition-shadow cursor-pointer group" onClick={() => openSavedProposal(proposal)}>
                          <CardContent className="p-5">
                            <div className="flex items-start justify-between gap-2 mb-3">
                              <h4 className="font-medium text-sm text-foreground group-hover:underline truncate">{proposal.title ?? 'Untitled'}</h4>
                              <Badge variant="outline" className={cn('text-xs flex-shrink-0 border', proposal.status === 'Final' ? 'border-green-700/50 text-green-400' : 'border-yellow-700/50 text-yellow-400')}>{proposal.status}</Badge>
                            </div>
                            <p className="text-xs text-muted-foreground truncate mb-2">{proposal.repoUrl ?? 'No URL'}</p>
                            <p className="text-xs text-muted-foreground">{proposal.createdAt ? new Date(proposal.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Unknown date'}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ===== NEW PROPOSAL ===== */}
            {activeScreen === 'new-proposal' && (
              <div className="p-4 md:p-8 flex justify-center">
                {loading ? (
                  <LoadingOverlay statusText={loadingStatus} />
                ) : (
                  <Card className="bg-card border-border shadow-lg w-full max-w-xl">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-xl font-serif">Generate Technical Proposal</CardTitle>
                      <CardDescription className="text-sm text-muted-foreground">Enter a GitHub repository URL to extract requirements and generate a comprehensive technical proposal.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      {errorMessage && (
                        <div className="flex items-start gap-3 p-3 rounded-lg bg-red-900/20 border border-red-800/30">
                          <FiAlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm text-red-300">{errorMessage}</p>
                            <button onClick={() => setErrorMessage('')} className="text-xs text-red-400 hover:text-red-300 mt-1 underline">Dismiss</button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="repo-url" className="text-sm font-medium">Repository URL <span className="text-red-400">*</span></Label>
                        <Input
                          id="repo-url"
                          type="url"
                          placeholder="https://github.com/owner/repository"
                          value={formData.repoUrl}
                          onChange={(e) => setFormData(prev => ({ ...prev, repoUrl: e.target.value }))}
                          className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="labels" className="text-sm font-medium">Issue Labels <span className="text-muted-foreground text-xs">(optional, comma-separated)</span></Label>
                        <Input
                          id="labels"
                          type="text"
                          placeholder="bug, enhancement, feature-request"
                          value={formData.labels}
                          onChange={(e) => setFormData(prev => ({ ...prev, labels: e.target.value }))}
                          className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="issue-numbers" className="text-sm font-medium">Issue Numbers <span className="text-muted-foreground text-xs">(optional, comma-separated)</span></Label>
                        <Input
                          id="issue-numbers"
                          type="text"
                          placeholder="142, 156, 163, 178"
                          value={formData.issueNumbers}
                          onChange={(e) => setFormData(prev => ({ ...prev, issueNumbers: e.target.value }))}
                          className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="proposal-title" className="text-sm font-medium">Proposal Title <span className="text-muted-foreground text-xs">(optional)</span></Label>
                        <Input
                          id="proposal-title"
                          type="text"
                          placeholder="Platform Modernization Proposal"
                          value={formData.proposalTitle}
                          onChange={(e) => setFormData(prev => ({ ...prev, proposalTitle: e.target.value }))}
                          className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                        />
                      </div>

                      <Separator className="bg-border" />

                      <Button onClick={handleGenerate} disabled={!formData.repoUrl.trim() || loading} className="w-full text-sm py-5" style={{ backgroundColor: 'hsl(36 60% 31%)', color: 'hsl(35 20% 95%)' }}>
                        <FiFilePlus className="w-4 h-4 mr-2" />
                        Generate Proposal
                      </Button>

                      {sampleMode && (
                        <Button variant="outline" className="w-full text-xs" onClick={() => {
                          setCurrentProposal(SAMPLE_PROPOSAL)
                          setCurrentFiles(SAMPLE_FILES)
                          setCurrentSaved(false)
                          setCurrentRepoUrl('https://github.com/acme/ecommerce-platform')
                          setActiveScreen('viewer')
                        }}>
                          View Sample Proposal Instead
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* ===== PROPOSAL VIEWER ===== */}
            {activeScreen === 'viewer' && (
              currentProposal ? (
                <ProposalViewerContent
                  data={currentProposal}
                  files={currentFiles}
                  onSave={handleSaveToHistory}
                  isSaved={currentSaved}
                />
              ) : (
                <div className="p-8 flex flex-col items-center justify-center min-h-[60vh]">
                  <FiFileText className="w-12 h-12 text-muted-foreground mb-4 opacity-30" />
                  <h3 className="text-lg font-serif font-semibold text-foreground mb-2">No Proposal Loaded</h3>
                  <p className="text-sm text-muted-foreground mb-4 text-center max-w-sm">Generate a new proposal or select one from your history to view it here.</p>
                  <div className="flex gap-3">
                    <Button variant="outline" size="sm" className="text-xs" onClick={() => setActiveScreen('new-proposal')}>
                      <FiFilePlus className="w-3.5 h-3.5 mr-1.5" />
                      New Proposal
                    </Button>
                    <Button variant="outline" size="sm" className="text-xs" onClick={() => setActiveScreen('history')}>
                      <FiClock className="w-3.5 h-3.5 mr-1.5" />
                      View History
                    </Button>
                    {sampleMode && (
                      <Button variant="outline" size="sm" className="text-xs" onClick={() => {
                        setCurrentProposal(SAMPLE_PROPOSAL)
                        setCurrentFiles(SAMPLE_FILES)
                        setCurrentSaved(false)
                        setCurrentRepoUrl('https://github.com/acme/ecommerce-platform')
                      }}>
                        Load Sample
                      </Button>
                    )}
                  </div>
                </div>
              )
            )}

            {/* ===== HISTORY ===== */}
            {activeScreen === 'history' && (
              <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <h3 className="text-lg font-serif font-semibold text-foreground">Proposal History</h3>
                  <div className="relative w-full sm:w-64">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by title or repository..."
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      className="pl-9 bg-input border-border text-foreground text-sm placeholder:text-muted-foreground"
                    />
                  </div>
                </div>

                {(sampleMode ? [
                  { id: 'sample-1', title: 'E-Commerce Platform Modernization', repoUrl: 'https://github.com/acme/ecommerce-platform', createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'Final' as const, data: SAMPLE_PROPOSAL, files: SAMPLE_FILES },
                  { id: 'sample-2', title: 'API Gateway Migration Proposal', repoUrl: 'https://github.com/acme/api-gateway', createdAt: new Date(Date.now() - 172800000).toISOString(), status: 'Draft' as const, data: SAMPLE_PROPOSAL, files: [] },
                  { id: 'sample-3', title: 'Data Pipeline Optimization', repoUrl: 'https://github.com/acme/data-pipeline', createdAt: new Date(Date.now() - 345600000).toISOString(), status: 'Final' as const, data: SAMPLE_PROPOSAL, files: SAMPLE_FILES },
                ] : filteredHistory).length === 0 ? (
                  <Card className="bg-card border-border shadow-sm">
                    <CardContent className="p-8 text-center">
                      <FiClock className="w-10 h-10 mx-auto text-muted-foreground mb-3 opacity-40" />
                      <p className="text-sm text-muted-foreground mb-4">
                        {historySearch.trim() ? 'No proposals match your search.' : 'No proposals in history -- generate your first proposal to get started.'}
                      </p>
                      {!historySearch.trim() && (
                        <Button variant="outline" size="sm" className="text-xs" onClick={() => setActiveScreen('new-proposal')}>
                          <FiFilePlus className="w-3.5 h-3.5 mr-1.5" />
                          Create Your First Proposal
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="bg-card border-border shadow-sm overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-border">
                          <TableHead className="text-muted-foreground font-medium text-xs uppercase tracking-wider">Title</TableHead>
                          <TableHead className="text-muted-foreground font-medium text-xs uppercase tracking-wider hidden sm:table-cell">Repository</TableHead>
                          <TableHead className="text-muted-foreground font-medium text-xs uppercase tracking-wider">Date</TableHead>
                          <TableHead className="text-muted-foreground font-medium text-xs uppercase tracking-wider">Status</TableHead>
                          <TableHead className="text-muted-foreground font-medium text-xs uppercase tracking-wider w-16">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {(sampleMode ? [
                          { id: 'sample-1', title: 'E-Commerce Platform Modernization', repoUrl: 'https://github.com/acme/ecommerce-platform', createdAt: new Date(Date.now() - 86400000).toISOString(), status: 'Final' as const, data: SAMPLE_PROPOSAL, files: SAMPLE_FILES },
                          { id: 'sample-2', title: 'API Gateway Migration Proposal', repoUrl: 'https://github.com/acme/api-gateway', createdAt: new Date(Date.now() - 172800000).toISOString(), status: 'Draft' as const, data: SAMPLE_PROPOSAL, files: [] },
                          { id: 'sample-3', title: 'Data Pipeline Optimization', repoUrl: 'https://github.com/acme/data-pipeline', createdAt: new Date(Date.now() - 345600000).toISOString(), status: 'Final' as const, data: SAMPLE_PROPOSAL, files: SAMPLE_FILES },
                        ] : filteredHistory).map((proposal) => (
                          <TableRow key={proposal.id} className="border-border cursor-pointer hover:bg-secondary/50 transition-colors" onClick={() => openSavedProposal(proposal)}>
                            <TableCell className="font-medium text-sm text-foreground max-w-[200px] truncate">{proposal.title ?? 'Untitled'}</TableCell>
                            <TableCell className="text-xs text-muted-foreground max-w-[180px] truncate hidden sm:table-cell">{proposal.repoUrl ?? 'N/A'}</TableCell>
                            <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{proposal.createdAt ? new Date(proposal.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={cn('text-xs border', proposal.status === 'Final' ? 'border-green-700/50 text-green-400' : 'border-yellow-700/50 text-yellow-400')}>{proposal.status}</Badge>
                            </TableCell>
                            <TableCell>
                              {!sampleMode && (
                                <button
                                  onClick={(e) => { e.stopPropagation(); handleDeleteFromHistory(proposal.id) }}
                                  className="text-muted-foreground hover:text-red-400 transition-colors p-1"
                                  title="Delete proposal"
                                >
                                  <FiTrash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Card>
                )}
              </div>
            )}

            {/* ===== SETTINGS ===== */}
            {activeScreen === 'settings' && (
              <div className="p-4 md:p-8 max-w-2xl mx-auto space-y-6">
                <h3 className="text-lg font-serif font-semibold text-foreground">Settings</h3>
                <Card className="bg-card border-border shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-sm">Agent Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">Proposal Orchestrator</p>
                        <p className="text-xs text-muted-foreground">Coordinates requirements extraction, architecture analysis, and proposal composition</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-xs text-muted-foreground">Active</span>
                      </div>
                    </div>
                    <Separator className="bg-border" />
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p><span className="font-medium text-foreground">Agent ID:</span> {AGENT_ID}</p>
                      <p><span className="font-medium text-foreground">Type:</span> JSON (structured output)</p>
                      <p><span className="font-medium text-foreground">Output:</span> PDF/DOCX document generation</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-sm">Workflow Pipeline</CardTitle>
                    <CardDescription className="text-xs">The orchestrator coordinates three specialized sub-agents</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { name: 'Requirements Extractor', desc: 'Extracts and categorizes requirements from GitHub issues' },
                      { name: 'Architecture Advisor', desc: 'Analyzes architecture patterns, tech stack, and design decisions' },
                      { name: 'Proposal Composer', desc: 'Compiles all analyses into a cohesive technical proposal document' },
                    ].map((agent, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-secondary">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ backgroundColor: 'hsl(36 60% 31%)', color: 'hsl(35 20% 95%)' }}>
                          {idx + 1}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground">{agent.name}</p>
                          <p className="text-xs text-muted-foreground">{agent.desc}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-card border-border shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-sm">Data Management</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-foreground">{history.length} proposals saved locally</p>
                        <p className="text-xs text-muted-foreground">Proposals are stored in your browser's localStorage</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs text-red-400 border-red-800/30 hover:bg-red-900/20"
                        onClick={() => {
                          if (typeof window !== 'undefined' && window.confirm('Are you sure you want to clear all saved proposals? This cannot be undone.')) {
                            setHistory([])
                            saveHistory([])
                          }
                        }}
                      >
                        <FiTrash2 className="w-3.5 h-3.5 mr-1.5" />
                        Clear All
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}
