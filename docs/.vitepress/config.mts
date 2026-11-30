import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

const HOSTNAME = 'https://fde-sandy.vercel.app'
const DOCS_ROOT = path.resolve(process.cwd(), 'docs')
const AUTHOR_PERSON = {
  '@type': 'Person',
  name: 'Piyush Kashyap',
  url: `${HOSTNAME}/about`,
  sameAs: [
    'https://github.com/piyushkashyap07',
    'https://www.linkedin.com/in/piyush-kashyap-701062209/',
    'https://medium.com/@piyushkashyap045',
    'https://www.instagram.com/genaixpiyush',
  ],
}

function deriveMetaDescription(relativePath: string): string {
  try {
    const raw = fs.readFileSync(path.join(DOCS_ROOT, relativePath), 'utf8')
    const stripped = raw
      .replace(/^---[\s\S]*?---\r?\n/, '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/^#+\s.*$/gm, ' ')
      .replace(/^:::.*$/gm, ' ')
      .replace(/^\|.*$/gm, ' ')
      .replace(/^---+$/gm, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[*_`>#]/g, '')

    const rawLines = stripped
      .split(/\r?\n/)
      .map((line) => line.replace(/\s+/g, ' ').trim())
      .filter((line) => line.length >= 45 && !line.startsWith('Next:') && !line.startsWith('Back:'))

    const proseLines = rawLines.filter((line) => !/^([-*]|\d+\.)\s/.test(line))
    const candidate = proseLines[0] || rawLines[0] || ''
    if (!candidate) return ''
    if (candidate.length <= 155) return candidate
    return candidate.slice(0, 152).replace(/\s+\S*$/, '') + '...'
  } catch {
    return ''
  }
}

function buildCanonicalUrl(relativePath: string): string {
  if (relativePath === 'index.md') return `${HOSTNAME}/`
  const clean = relativePath.replace(/index\.md$/, '').replace(/\.md$/, '')
  return `${HOSTNAME}/${clean}`
}

function formatSegmentLabel(segment: string): string {
  return segment
    .replace(/^\d+-/, '')
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ')
}

export default withMermaid(
  defineConfig({
    title: 'FDE Roadmap',
    description:
      'Open-source 11-phase Forward Deployed Engineer curriculum: Python, FastAPI, PostgreSQL, RAG, LangGraph agents, MCP, security, Azure cloud, 150 DSA guides & system design.',
    cleanUrls: true,
    lastUpdated: true,

    sitemap: {
      hostname: HOSTNAME,
    },

    head: [
      ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      ['meta', { name: 'theme-color', content: '#1d4ed8' }],
      [
        'meta',
        {
          name: 'google-site-verification',
          content: 'pNfOiXAlOPlprWVh_E1OQAC3mIopDXgFEj8E2YnaYew',
        },
      ],
    ],

    transformPageData(pageData) {
      if (pageData.relativePath === '404.md') return
      if (!pageData.frontmatter.description) {
        const autoDesc = deriveMetaDescription(pageData.relativePath)
        if (autoDesc) {
          pageData.description = autoDesc
        }
      }
    },

    transformHead({ pageData, title, description }) {
      if (pageData.relativePath === '404.md') return []

      const url = buildCanonicalUrl(pageData.relativePath)
      const isHome = pageData.relativePath === 'index.md'
      const pageDesc =
        (pageData.frontmatter.description as string | undefined) ||
        pageData.description ||
        description
      const ogImage = `${HOSTNAME}/og-cover.png`

      const headTags: any[] = [
        ['link', { rel: 'canonical', href: url }],
        ['meta', { property: 'og:type', content: isHome ? 'website' : 'article' }],
        ['meta', { property: 'og:site_name', content: 'FDE Roadmap' }],
        ['meta', { property: 'og:title', content: title }],
        ['meta', { property: 'og:description', content: pageDesc }],
        ['meta', { property: 'og:url', content: url }],
        ['meta', { property: 'og:image', content: ogImage }],
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
        ['meta', { name: 'twitter:title', content: title }],
        ['meta', { name: 'twitter:description', content: pageDesc }],
        ['meta', { name: 'twitter:image', content: ogImage }],
      ]

      if (isHome) {
        headTags.push([
          'script',
          { type: 'application/ld+json' },
          JSON.stringify([
            {
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'FDE Roadmap',
              url: `${HOSTNAME}/`,
              description: pageDesc,
              inLanguage: 'en-US',
              author: AUTHOR_PERSON,
            },
            {
              '@context': 'https://schema.org',
              '@type': 'Course',
              name: 'Forward Deployed Engineer (FDE) Learning Roadmap',
              description: pageDesc,
              url: `${HOSTNAME}/roadmap/`,
              inLanguage: 'en-US',
              isAccessibleForFree: true,
              license: 'https://opensource.org/licenses/MIT',
              provider: AUTHOR_PERSON,
            },
          ]),
        ])
      } else {
        const parts = pageData.relativePath
          .replace(/index\.md$/, '')
          .replace(/\.md$/, '')
          .split('/')
          .filter(Boolean)

        const breadcrumbs = [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${HOSTNAME}/` },
          ...parts.map((seg, idx) => ({
            '@type': 'ListItem',
            position: idx + 2,
            name: idx === parts.length - 1 ? pageData.title || formatSegmentLabel(seg) : formatSegmentLabel(seg),
            item:
              idx === parts.length - 1
                ? url
                : `${HOSTNAME}/${parts.slice(0, idx + 1).join('/')}/`,
          })),
        ]

        headTags.push([
          'script',
          { type: 'application/ld+json' },
          JSON.stringify([
            {
              '@context': 'https://schema.org',
              '@type': 'LearningResource',
              name: pageData.title || title,
              description: pageDesc,
              url,
              inLanguage: 'en-US',
              isAccessibleForFree: true,
              author: AUTHOR_PERSON,
              isPartOf: {
                '@type': 'WebSite',
                name: 'FDE Roadmap',
                url: `${HOSTNAME}/`,
              },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: breadcrumbs,
            },
          ]),
        ])
      }

      return headTags
    },

    vite: {
      optimizeDeps: {
        include: ['mermaid'],
      },
    },

    themeConfig: {
      nav: [
        { text: 'Roadmap', link: '/roadmap/', activeMatch: '/roadmap/' },
        { text: 'DSA Practice', link: '/dsa/', activeMatch: '/dsa/' },
        { text: 'System Design & CS', link: '/system-design/', activeMatch: '/system-design/' },
        { text: 'Projects', link: '/projects/', activeMatch: '/projects/' },
        { text: 'About', link: '/about', activeMatch: '/about' },
      ],

      search: {
        provider: 'local',
      },

      outline: {
        level: [2, 3],
        label: 'On this page',
      },

      socialLinks: [
        {
          icon: 'github',
          link: 'https://github.com/piyushkashyap07/fde-roadmap',
          ariaLabel: 'GitHub Repository',
        },
        {
          icon: 'linkedin',
          link: 'https://www.linkedin.com/in/piyush-kashyap-701062209/',
          ariaLabel: 'LinkedIn Profile',
        },
        {
          icon: 'medium',
          link: 'https://medium.com/@piyushkashyap045',
          ariaLabel: 'Medium Articles',
        },
        {
          icon: 'instagram',
          link: 'https://www.instagram.com/genaixpiyush',
          ariaLabel: 'Instagram (@genaixpiyush)',
        },
      ],

      footer: {
        message:
          '<a href="/about">About</a> · <a href="https://docs.google.com/forms/d/e/1FAIpQLSfME-gOd6mwkdMUQt5IMR5j0KLE9afLFFgvI_oN7PjHTJp3JA/viewform" target="_blank" rel="noopener">Send Feedback</a> · Released under the MIT License · <a href="https://buymeacoffee.com/piyushkashv" target="_blank" rel="noopener">Support on Buy Me a Coffee</a>',
        copyright: 'Built for aspiring Forward Deployed Engineers.',
      },

      sidebar: {
        '/roadmap/': [
          {
            text: 'Overview',
            items: [{ text: 'Complete 11-Phase Map', link: '/roadmap/' }],
          },
          {
            text: 'Phase 1 — Foundations',
            collapsed: false,
            items: [
              { text: 'Overview & Project', link: '/roadmap/phase-01-foundations/' },
              {
                text: '1.1 Python Fundamentals',
                link: '/roadmap/phase-01-foundations/01-python-fundamentals',
              },
              {
                text: '1.2 Intermediate Python & OOP',
                link: '/roadmap/phase-01-foundations/02-intermediate-python',
              },
              {
                text: '1.3 Data Structures & Big-O',
                link: '/roadmap/phase-01-foundations/03-data-structures-and-complexity',
              },
              {
                text: '1.4 Clean & Professional Code',
                link: '/roadmap/phase-01-foundations/04-clean-and-professional-code',
              },
              {
                text: '1.5 Testing with pytest',
                link: '/roadmap/phase-01-foundations/05-testing',
              },
              {
                text: '1.6 Git & GitHub',
                link: '/roadmap/phase-01-foundations/06-git-and-github',
              },
              {
                text: '1.7 Linux & Command Line',
                link: '/roadmap/phase-01-foundations/07-linux-and-command-line',
              },
            ],
          },
          {
            text: 'Phase 2 — Backend & Databases',
            collapsed: false,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-02-backend-apis-databases/',
              },
              {
                text: '2.1 HTTP & Networking Basics',
                link: '/roadmap/phase-02-backend-apis-databases/01-http-and-networking-basics',
              },
              {
                text: '2.2 API Development with FastAPI',
                link: '/roadmap/phase-02-backend-apis-databases/02-api-development-with-fastapi',
              },
              {
                text: '2.3 API Integration',
                link: '/roadmap/phase-02-backend-apis-databases/03-api-integration',
              },
              {
                text: '2.4 Databases & SQL',
                link: '/roadmap/phase-02-backend-apis-databases/04-databases-and-sql',
              },
              {
                text: '2.5 PostgreSQL & SQLAlchemy',
                link: '/roadmap/phase-02-backend-apis-databases/05-postgresql',
              },
              {
                text: '2.6 Redis & MongoDB',
                link: '/roadmap/phase-02-backend-apis-databases/06-other-databases',
              },
              {
                text: '2.7 Data Pipelines & Ingestion',
                link: '/roadmap/phase-02-backend-apis-databases/07-data-pipelines-and-ingestion',
              },
            ],
          },
          {
            text: 'Phase 3 — Classical ML & LLMs',
            collapsed: false,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-03-ml-and-llm-engineering/',
              },
              {
                text: '3.1 Classical ML & Evaluation',
                link: '/roadmap/phase-03-ml-and-llm-engineering/01-classical-ml-and-evaluation',
              },
              {
                text: '3.2 AI & LLM Basics',
                link: '/roadmap/phase-03-ml-and-llm-engineering/02-ai-and-llm-basics',
              },
              {
                text: '3.3 LLM API Usage',
                link: '/roadmap/phase-03-ml-and-llm-engineering/03-llm-api-usage',
              },
              {
                text: '3.4 Prompt Engineering',
                link: '/roadmap/phase-03-ml-and-llm-engineering/04-prompt-engineering',
              },
              {
                text: '3.5 Structured Outputs',
                link: '/roadmap/phase-03-ml-and-llm-engineering/05-structured-outputs',
              },
              {
                text: '3.6 Context Engineering',
                link: '/roadmap/phase-03-ml-and-llm-engineering/06-context-engineering',
              },
              {
                text: '3.7 LLM Application Design',
                link: '/roadmap/phase-03-ml-and-llm-engineering/07-llm-application-design',
              },
            ],
          },
          {
            text: 'Phase 4 — RAG Systems',
            collapsed: false,
            items: [
              { text: 'Overview & Syllabus', link: '/roadmap/phase-04-rag/' },
              {
                text: '4.1 RAG Fundamentals',
                link: '/roadmap/phase-04-rag/01-rag-fundamentals',
              },
              {
                text: '4.2 Document Processing',
                link: '/roadmap/phase-04-rag/02-document-processing',
              },
              {
                text: '4.3 Chunking Strategies',
                link: '/roadmap/phase-04-rag/03-chunking',
              },
              {
                text: '4.4 Embeddings',
                link: '/roadmap/phase-04-rag/04-embeddings',
              },
              {
                text: '4.5 Vector DBs (pgvector & Qdrant)',
                link: '/roadmap/phase-04-rag/05-vector-databases',
              },
              {
                text: '4.6 Retrieval & Reranking',
                link: '/roadmap/phase-04-rag/06-retrieval-techniques',
              },
              {
                text: '4.7 RAG Pipelines & Citations',
                link: '/roadmap/phase-04-rag/07-rag-pipelines',
              },
              {
                text: '4.8 Advanced RAG',
                link: '/roadmap/phase-04-rag/08-advanced-rag',
              },
              {
                text: '4.9 RAG Evaluation (RAGAS)',
                link: '/roadmap/phase-04-rag/09-rag-evaluation',
              },
            ],
          },
          {
            text: 'Phase 5 — Multimodal & KGs',
            collapsed: false,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-05-multimodal-and-knowledge-graphs/',
              },
              {
                text: '5.1 Multimodal AI Fundamentals',
                link: '/roadmap/phase-05-multimodal-and-knowledge-graphs/01-multimodal-ai-fundamentals',
              },
              {
                text: '5.2 Image Understanding',
                link: '/roadmap/phase-05-multimodal-and-knowledge-graphs/02-image-understanding',
              },
              {
                text: '5.3 Document Intelligence',
                link: '/roadmap/phase-05-multimodal-and-knowledge-graphs/03-document-intelligence',
              },
              {
                text: '5.4 Audio & Voice AI',
                link: '/roadmap/phase-05-multimodal-and-knowledge-graphs/04-audio',
              },
              {
                text: '5.5 Video Basics',
                link: '/roadmap/phase-05-multimodal-and-knowledge-graphs/05-video-basics',
              },
              {
                text: '5.6 Knowledge Graphs',
                link: '/roadmap/phase-05-multimodal-and-knowledge-graphs/06-knowledge-graphs',
              },
              {
                text: '5.7 Neo4j & Cypher',
                link: '/roadmap/phase-05-multimodal-and-knowledge-graphs/07-neo4j',
              },
              {
                text: '5.8 GraphRAG',
                link: '/roadmap/phase-05-multimodal-and-knowledge-graphs/08-graphrag',
              },
            ],
          },
          {
            text: 'Phase 6 — AI Agents',
            collapsed: false,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-06-ai-agents/',
              },
              {
                text: '6.1 Agent Fundamentals',
                link: '/roadmap/phase-06-ai-agents/01-agent-fundamentals',
              },
              {
                text: '6.2 Tool Calling',
                link: '/roadmap/phase-06-ai-agents/02-tool-calling',
              },
              {
                text: '6.3 Agent Design Patterns',
                link: '/roadmap/phase-06-ai-agents/03-agent-design-patterns',
              },
              {
                text: '6.4 LangGraph',
                link: '/roadmap/phase-06-ai-agents/04-langgraph',
              },
              {
                text: '6.5 Agent Memory',
                link: '/roadmap/phase-06-ai-agents/05-agent-memory',
              },
              {
                text: '6.6 Multi-Agent Systems',
                link: '/roadmap/phase-06-ai-agents/06-multi-agent-systems',
              },
              {
                text: '6.7 Agent Frameworks',
                link: '/roadmap/phase-06-ai-agents/07-agent-frameworks',
              },
              {
                text: '6.8 Human-in-the-Loop (HITL)',
                link: '/roadmap/phase-06-ai-agents/08-human-in-the-loop',
              },
              {
                text: '6.9 Agent Reliability & Eval',
                link: '/roadmap/phase-06-ai-agents/09-agent-reliability',
              },
            ],
          },
          {
            text: 'Phase 7 — MCP & Integrations',
            collapsed: false,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-07-mcp-and-enterprise-integrations/',
              },
              {
                text: '7.1 MCP Architecture',
                link: '/roadmap/phase-07-mcp-and-enterprise-integrations/01-mcp-architecture',
              },
              {
                text: '7.2 Building MCP Servers',
                link: '/roadmap/phase-07-mcp-and-enterprise-integrations/02-building-mcp-servers',
              },
              {
                text: '7.3 MCP Clients & Wiring',
                link: '/roadmap/phase-07-mcp-and-enterprise-integrations/03-mcp-clients',
              },
              {
                text: '7.4 Enterprise Integrations',
                link: '/roadmap/phase-07-mcp-and-enterprise-integrations/04-enterprise-integrations',
              },
              {
                text: '7.5 Integration Engineering',
                link: '/roadmap/phase-07-mcp-and-enterprise-integrations/05-integration-engineering',
              },
            ],
          },
          {
            text: 'Phase 8 — Security & Governance',
            collapsed: false,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-08-security-identity-governance/',
              },
              {
                text: '8.1 Security Fundamentals',
                link: '/roadmap/phase-08-security-identity-governance/01-security-fundamentals',
              },
              {
                text: '8.2 IAM, OIDC & Entra ID',
                link: '/roadmap/phase-08-security-identity-governance/02-identity-and-access-management',
              },
              {
                text: '8.3 AI Security & Threat Modeling',
                link: '/roadmap/phase-08-security-identity-governance/03-ai-security',
              },
              {
                text: '8.4 AI Data Security & PII',
                link: '/roadmap/phase-08-security-identity-governance/04-ai-data-security',
              },
              {
                text: '8.5 RAG Security & ACLs',
                link: '/roadmap/phase-08-security-identity-governance/05-rag-security',
              },
              {
                text: '8.6 Agent Security & Sandboxing',
                link: '/roadmap/phase-08-security-identity-governance/06-agent-security',
              },
              {
                text: '8.7 Guardrails & Safety',
                link: '/roadmap/phase-08-security-identity-governance/07-guardrails',
              },
              {
                text: '8.8 Enterprise Governance',
                link: '/roadmap/phase-08-security-identity-governance/08-enterprise-governance',
              },
            ],
          },
          {
            text: 'Phase 9 — Cloud & LLMOps',
            collapsed: false,
            items: [
              {
                text: 'Overview & Cloud Mapping',
                link: '/roadmap/phase-09-cloud-devops-llmops/',
              },
              {
                text: '9.1 Docker & Containers',
                link: '/roadmap/phase-09-cloud-devops-llmops/01-docker-and-containers',
              },
              {
                text: '9.2 Cloud Deployment (Azure/AWS/GCP)',
                link: '/roadmap/phase-09-cloud-devops-llmops/02-cloud-deployment-azure-aws-gcp',
              },
              {
                text: '9.3 CI/CD & GitHub Actions',
                link: '/roadmap/phase-09-cloud-devops-llmops/03-cicd-and-github-actions',
              },
              {
                text: '9.4 Terraform IaC',
                link: '/roadmap/phase-09-cloud-devops-llmops/04-terraform-iac',
              },
              {
                text: '9.5 Kubernetes Essentials',
                link: '/roadmap/phase-09-cloud-devops-llmops/05-kubernetes-basics',
              },
              {
                text: '9.6 Observability & Load Testing',
                link: '/roadmap/phase-09-cloud-devops-llmops/06-observability-and-reliability',
              },
              {
                text: '9.7 LLMOps & Langfuse',
                link: '/roadmap/phase-09-cloud-devops-llmops/07-llmops-and-langfuse',
              },
              {
                text: '9.8 LiteLLM, vLLM & Ollama',
                link: '/roadmap/phase-09-cloud-devops-llmops/08-model-gateways-and-self-hosting',
              },
            ],
          },
          {
            text: 'Phase 10 — FDE Consulting',
            collapsed: false,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-10-fde-consulting-and-delivery/',
              },
              {
                text: '10.1 Technical Discovery',
                link: '/roadmap/phase-10-fde-consulting-and-delivery/01-technical-discovery',
              },
              {
                text: '10.2 Problem Def. & AI Feasibility',
                link: '/roadmap/phase-10-fde-consulting-and-delivery/02-problem-definition-and-feasibility',
              },
              {
                text: '10.3 Scoping & Architecture',
                link: '/roadmap/phase-10-fde-consulting-and-delivery/03-solution-scoping-and-architecture',
              },
              {
                text: '10.4 BRD, SDD, TDD & SOW',
                link: '/roadmap/phase-10-fde-consulting-and-delivery/04-business-and-technical-docs',
              },
              {
                text: '10.5 Client Communication',
                link: '/roadmap/phase-10-fde-consulting-and-delivery/05-client-communication',
              },
              {
                text: '10.6 POCs, UAT, ROI & Delivery',
                link: '/roadmap/phase-10-fde-consulting-and-delivery/06-pocs-uat-roi-and-delivery',
              },
            ],
          },
          {
            text: 'Phase 11 — Portfolio & Interviews',
            collapsed: false,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-11-portfolio-and-interviews/',
              },
              {
                text: '11.1 Flagship Portfolio Blueprint',
                link: '/roadmap/phase-11-portfolio-and-interviews/01-flagship-portfolio-blueprint',
              },
              {
                text: '11.2 Coding, SQL & Debugging',
                link: '/roadmap/phase-11-portfolio-and-interviews/02-coding-sql-and-debugging-rounds',
              },
              {
                text: '11.3 AI & System Design Loops',
                link: '/roadmap/phase-11-portfolio-and-interviews/03-ai-and-system-design-rounds',
              },
              {
                text: '11.4 Client Sim & Behavioral',
                link: '/roadmap/phase-11-portfolio-and-interviews/04-fde-client-simulation-and-behavioral',
              },
            ],
          },
        ],

        '/dsa/': [
          {
            text: 'DSA 150 Question Bank',
            items: [{ text: 'All 18 Patterns (150 Problems)', link: '/dsa/' }],
          },
          {
            text: 'Arrays & Hashing (9/9)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/arrays-and-hashing/' },
              {
                text: '217. Contains Duplicate',
                link: '/dsa/arrays-and-hashing/01-contains-duplicate',
              },
              {
                text: '242. Valid Anagram',
                link: '/dsa/arrays-and-hashing/02-valid-anagram',
              },
              {
                text: '1. Two Sum',
                link: '/dsa/arrays-and-hashing/03-two-sum',
              },
              {
                text: '49. Group Anagrams',
                link: '/dsa/arrays-and-hashing/04-group-anagrams',
              },
              {
                text: '347. Top K Frequent Elements',
                link: '/dsa/arrays-and-hashing/05-top-k-frequent-elements',
              },
              {
                text: '238. Product of Array Except Self',
                link: '/dsa/arrays-and-hashing/06-product-of-array-except-self',
              },
              {
                text: '36. Valid Sudoku',
                link: '/dsa/arrays-and-hashing/07-valid-sudoku',
              },
              {
                text: '271. Encode and Decode Strings',
                link: '/dsa/arrays-and-hashing/08-encode-and-decode-strings',
              },
              {
                text: '128. Longest Consecutive Sequence',
                link: '/dsa/arrays-and-hashing/09-longest-consecutive-sequence',
              },
            ],
          },
          {
            text: 'Two Pointers (5/5)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/two-pointers/' },
              {
                text: '125. Valid Palindrome',
                link: '/dsa/two-pointers/10-valid-palindrome',
              },
              {
                text: '167. Two Sum II',
                link: '/dsa/two-pointers/11-two-sum-ii',
              },
              {
                text: '15. 3Sum',
                link: '/dsa/two-pointers/12-3sum',
              },
              {
                text: '11. Container With Most Water',
                link: '/dsa/two-pointers/13-container-with-most-water',
              },
              {
                text: '42. Trapping Rain Water',
                link: '/dsa/two-pointers/14-trapping-rain-water',
              },
            ],
          },
          {
            text: 'Sliding Window (6/6)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/sliding-window/' },
              {
                text: '121. Best Time to Buy & Sell Stock',
                link: '/dsa/sliding-window/15-best-time-to-buy-and-sell-stock',
              },
              {
                text: '3. Longest Substring Without Repeating',
                link: '/dsa/sliding-window/16-longest-substring-without-repeating-characters',
              },
              {
                text: '424. Longest Repeating Char Replacement',
                link: '/dsa/sliding-window/17-longest-repeating-character-replacement',
              },
              {
                text: '567. Permutation in String',
                link: '/dsa/sliding-window/18-permutation-in-string',
              },
              {
                text: '76. Minimum Window Substring',
                link: '/dsa/sliding-window/19-minimum-window-substring',
              },
              {
                text: '239. Sliding Window Maximum',
                link: '/dsa/sliding-window/20-sliding-window-maximum',
              },
            ],
          },
          {
            text: 'Stack (7/7)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/stack/' },
              {
                text: '20. Valid Parentheses',
                link: '/dsa/stack/21-valid-parentheses',
              },
              {
                text: '155. Min Stack',
                link: '/dsa/stack/22-min-stack',
              },
              {
                text: '150. Evaluate RPN',
                link: '/dsa/stack/23-evaluate-reverse-polish-notation',
              },
              {
                text: '22. Generate Parentheses',
                link: '/dsa/stack/24-generate-parentheses',
              },
              {
                text: '739. Daily Temperatures',
                link: '/dsa/stack/25-daily-temperatures',
              },
              {
                text: '853. Car Fleet',
                link: '/dsa/stack/26-car-fleet',
              },
              {
                text: '84. Largest Rectangle in Histogram',
                link: '/dsa/stack/27-largest-rectangle-in-histogram',
              },
            ],
          },
          {
            text: 'Binary Search (7/7)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/binary-search/' },
              {
                text: '704. Binary Search',
                link: '/dsa/binary-search/28-binary-search',
              },
              {
                text: '74. Search a 2D Matrix',
                link: '/dsa/binary-search/29-search-a-2d-matrix',
              },
              {
                text: '875. Koko Eating Bananas',
                link: '/dsa/binary-search/30-koko-eating-bananas',
              },
              {
                text: '33. Search in Rotated Sorted Array',
                link: '/dsa/binary-search/31-search-in-rotated-sorted-array',
              },
              {
                text: '153. Find Min in Rotated Sorted Array',
                link: '/dsa/binary-search/32-find-minimum-in-rotated-sorted-array',
              },
              {
                text: '981. Time Based Key-Value Store',
                link: '/dsa/binary-search/33-time-based-key-value-store',
              },
              {
                text: '4. Median of Two Sorted Arrays',
                link: '/dsa/binary-search/34-median-of-two-sorted-arrays',
              },
            ],
          },
          {
            text: 'Linked List (11/11)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/linked-list/' },
              {
                text: '206. Reverse Linked List',
                link: '/dsa/linked-list/35-reverse-linked-list',
              },
              {
                text: '21. Merge Two Sorted Lists',
                link: '/dsa/linked-list/36-merge-two-sorted-lists',
              },
              {
                text: '143. Reorder List',
                link: '/dsa/linked-list/37-reorder-list',
              },
              {
                text: '19. Remove Nth Node From End',
                link: '/dsa/linked-list/38-remove-nth-node-from-end-of-list',
              },
              {
                text: '138. Copy List with Random Pointer',
                link: '/dsa/linked-list/39-copy-list-with-random-pointer',
              },
              {
                text: '2. Add Two Numbers',
                link: '/dsa/linked-list/40-add-two-numbers',
              },
              {
                text: '141. Linked List Cycle',
                link: '/dsa/linked-list/41-linked-list-cycle',
              },
              {
                text: '287. Find the Duplicate Number',
                link: '/dsa/linked-list/42-find-the-duplicate-number',
              },
              {
                text: '146. LRU Cache',
                link: '/dsa/linked-list/43-lru-cache',
              },
              {
                text: '23. Merge K Sorted Lists',
                link: '/dsa/linked-list/44-merge-k-sorted-lists',
              },
              {
                text: '25. Reverse Nodes in K-Group',
                link: '/dsa/linked-list/45-reverse-nodes-in-k-group',
              },
            ],
          },
          {
            text: 'Trees (15/15)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/trees/' },
              {
                text: '226. Invert Binary Tree',
                link: '/dsa/trees/46-invert-binary-tree',
              },
              {
                text: '104. Maximum Depth of Binary Tree',
                link: '/dsa/trees/47-maximum-depth-of-binary-tree',
              },
              {
                text: '543. Diameter of Binary Tree',
                link: '/dsa/trees/48-diameter-of-binary-tree',
              },
              {
                text: '110. Balanced Binary Tree',
                link: '/dsa/trees/49-balanced-binary-tree',
              },
              {
                text: '100. Same Tree',
                link: '/dsa/trees/50-same-tree',
              },
              {
                text: '572. Subtree of Another Tree',
                link: '/dsa/trees/51-subtree-of-another-tree',
              },
              {
                text: '235. Lowest Common Ancestor of BST',
                link: '/dsa/trees/52-lowest-common-ancestor-of-a-bst',
              },
              {
                text: '102. Level Order Traversal',
                link: '/dsa/trees/53-binary-tree-level-order-traversal',
              },
              {
                text: '199. Binary Tree Right Side View',
                link: '/dsa/trees/54-binary-tree-right-side-view',
              },
              {
                text: '1448. Count Good Nodes',
                link: '/dsa/trees/55-count-good-nodes-in-binary-tree',
              },
              {
                text: '98. Validate Binary Search Tree',
                link: '/dsa/trees/56-validate-binary-search-tree',
              },
              {
                text: '230. Kth Smallest Element in BST',
                link: '/dsa/trees/57-kth-smallest-element-in-a-bst',
              },
              {
                text: '105. Construct Tree Preorder/Inorder',
                link: '/dsa/trees/58-construct-binary-tree-from-preorder-and-inorder',
              },
              {
                text: '124. Binary Tree Max Path Sum',
                link: '/dsa/trees/59-binary-tree-maximum-path-sum',
              },
              {
                text: '297. Serialize & Deserialize Tree',
                link: '/dsa/trees/60-serialize-and-deserialize-binary-tree',
              },
            ],
          },
          {
            text: 'Tries (3/3)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/tries/' },
              {
                text: '208. Implement Trie',
                link: '/dsa/tries/61-implement-trie',
              },
              {
                text: '211. Add & Search Words',
                link: '/dsa/tries/62-design-add-and-search-words',
              },
              {
                text: '212. Word Search II',
                link: '/dsa/tries/63-word-search-ii',
              },
            ],
          },
          {
            text: 'Heap / Priority Queue (7/7)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/heap-priority-queue/' },
              {
                text: '703. Kth Largest in a Stream',
                link: '/dsa/heap-priority-queue/64-kth-largest-element-in-a-stream',
              },
              {
                text: '1046. Last Stone Weight',
                link: '/dsa/heap-priority-queue/65-last-stone-weight',
              },
              {
                text: '973. K Closest Points to Origin',
                link: '/dsa/heap-priority-queue/66-k-closest-points-to-origin',
              },
              {
                text: '215. Kth Largest in an Array',
                link: '/dsa/heap-priority-queue/67-kth-largest-element-in-an-array',
              },
              {
                text: '621. Task Scheduler',
                link: '/dsa/heap-priority-queue/68-task-scheduler',
              },
              {
                text: '355. Design Twitter',
                link: '/dsa/heap-priority-queue/69-design-twitter',
              },
              {
                text: '295. Find Median from Data Stream',
                link: '/dsa/heap-priority-queue/70-find-median-from-data-stream',
              },
            ],
          },
          {
            text: 'Backtracking (9/9)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/backtracking/' },
              {
                text: '78. Subsets',
                link: '/dsa/backtracking/71-subsets',
              },
              {
                text: '39. Combination Sum',
                link: '/dsa/backtracking/72-combination-sum',
              },
              {
                text: '46. Permutations',
                link: '/dsa/backtracking/73-permutations',
              },
              {
                text: '90. Subsets II',
                link: '/dsa/backtracking/74-subsets-ii',
              },
              {
                text: '40. Combination Sum II',
                link: '/dsa/backtracking/75-combination-sum-ii',
              },
              {
                text: '79. Word Search',
                link: '/dsa/backtracking/76-word-search',
              },
              {
                text: '131. Palindrome Partitioning',
                link: '/dsa/backtracking/77-palindrome-partitioning',
              },
              {
                text: '17. Letter Combinations',
                link: '/dsa/backtracking/78-letter-combinations-of-a-phone-number',
              },
              {
                text: '51. N-Queens',
                link: '/dsa/backtracking/79-n-queens',
              },
            ],
          },
          {
            text: 'Graphs (13/13)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/graphs/' },
              {
                text: '200. Number of Islands',
                link: '/dsa/graphs/80-number-of-islands',
              },
              {
                text: '133. Clone Graph',
                link: '/dsa/graphs/81-clone-graph',
              },
              {
                text: '695. Max Area of Island',
                link: '/dsa/graphs/82-max-area-of-island',
              },
              {
                text: '417. Pacific Atlantic Water Flow',
                link: '/dsa/graphs/83-pacific-atlantic-water-flow',
              },
              {
                text: '130. Surrounded Regions',
                link: '/dsa/graphs/84-surrounded-regions',
              },
              {
                text: '994. Rotting Oranges',
                link: '/dsa/graphs/85-rotting-oranges',
              },
              {
                text: '286. Walls and Gates',
                link: '/dsa/graphs/86-walls-and-gates',
              },
              {
                text: '207. Course Schedule',
                link: '/dsa/graphs/87-course-schedule',
              },
              {
                text: '210. Course Schedule II',
                link: '/dsa/graphs/88-course-schedule-ii',
              },
              {
                text: '684. Redundant Connection',
                link: '/dsa/graphs/89-redundant-connection',
              },
              {
                text: '323. Connected Components',
                link: '/dsa/graphs/90-number-of-connected-components',
              },
              {
                text: '261. Graph Valid Tree',
                link: '/dsa/graphs/91-graph-valid-tree',
              },
              {
                text: '127. Word Ladder',
                link: '/dsa/graphs/92-word-ladder',
              },
            ],
          },
          {
            text: 'Advanced Graphs (6/6)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/advanced-graphs/' },
              {
                text: '332. Reconstruct Itinerary',
                link: '/dsa/advanced-graphs/93-reconstruct-itinerary',
              },
              {
                text: '1584. Min Cost to Connect Points',
                link: '/dsa/advanced-graphs/94-min-cost-to-connect-all-points',
              },
              {
                text: '743. Network Delay Time',
                link: '/dsa/advanced-graphs/95-network-delay-time',
              },
              {
                text: '778. Swim in Rising Water',
                link: '/dsa/advanced-graphs/96-swim-in-rising-water',
              },
              {
                text: '269. Alien Dictionary',
                link: '/dsa/advanced-graphs/97-alien-dictionary',
              },
              {
                text: '787. Cheapest Flights Within K Stops',
                link: '/dsa/advanced-graphs/98-cheapest-flights-within-k-stops',
              },
            ],
          },
          {
            text: '1-D Dynamic Programming (12/12)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/1d-dp/' },
              {
                text: '70. Climbing Stairs',
                link: '/dsa/1d-dp/99-climbing-stairs',
              },
              {
                text: '746. Min Cost Climbing Stairs',
                link: '/dsa/1d-dp/100-min-cost-climbing-stairs',
              },
              {
                text: '198. House Robber',
                link: '/dsa/1d-dp/101-house-robber',
              },
              {
                text: '213. House Robber II',
                link: '/dsa/1d-dp/102-house-robber-ii',
              },
              {
                text: '5. Longest Palindromic Substring',
                link: '/dsa/1d-dp/103-longest-palindromic-substring',
              },
              {
                text: '647. Palindromic Substrings',
                link: '/dsa/1d-dp/104-palindromic-substrings',
              },
              {
                text: '91. Decode Ways',
                link: '/dsa/1d-dp/105-decode-ways',
              },
              {
                text: '322. Coin Change',
                link: '/dsa/1d-dp/106-coin-change',
              },
              {
                text: '152. Maximum Product Subarray',
                link: '/dsa/1d-dp/107-maximum-product-subarray',
              },
              {
                text: '139. Word Break',
                link: '/dsa/1d-dp/108-word-break',
              },
              {
                text: '300. Longest Increasing Subsequence',
                link: '/dsa/1d-dp/109-longest-increasing-subsequence',
              },
              {
                text: '416. Partition Equal Subset Sum',
                link: '/dsa/1d-dp/110-partition-equal-subset-sum',
              },
            ],
          },
          {
            text: '2-D Dynamic Programming (11/11)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/2d-dp/' },
              {
                text: '62. Unique Paths',
                link: '/dsa/2d-dp/111-unique-paths',
              },
              {
                text: '1143. Longest Common Subsequence',
                link: '/dsa/2d-dp/112-longest-common-subsequence',
              },
              {
                text: '309. Stock with Cooldown',
                link: '/dsa/2d-dp/113-best-time-to-buy-and-sell-stock-with-cooldown',
              },
              {
                text: '518. Coin Change II',
                link: '/dsa/2d-dp/114-coin-change-ii',
              },
              {
                text: '494. Target Sum',
                link: '/dsa/2d-dp/115-target-sum',
              },
              {
                text: '97. Interleaving String',
                link: '/dsa/2d-dp/116-interleaving-string',
              },
              {
                text: '329. Longest Increasing Path',
                link: '/dsa/2d-dp/117-longest-increasing-path-in-a-matrix',
              },
              {
                text: '115. Distinct Subsequences',
                link: '/dsa/2d-dp/118-distinct-subsequences',
              },
              {
                text: '72. Edit Distance',
                link: '/dsa/2d-dp/119-edit-distance',
              },
              {
                text: '312. Burst Balloons',
                link: '/dsa/2d-dp/120-burst-balloons',
              },
              {
                text: '10. Regular Expression Matching',
                link: '/dsa/2d-dp/121-regular-expression-matching',
              },
            ],
          },
          {
            text: 'Greedy (8/8)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/greedy/' },
              {
                text: '53. Maximum Subarray',
                link: '/dsa/greedy/122-maximum-subarray',
              },
              {
                text: '55. Jump Game',
                link: '/dsa/greedy/123-jump-game',
              },
              {
                text: '45. Jump Game II',
                link: '/dsa/greedy/124-jump-game-ii',
              },
              {
                text: '134. Gas Station',
                link: '/dsa/greedy/125-gas-station',
              },
              {
                text: '846. Hand of Straights',
                link: '/dsa/greedy/126-hand-of-straights',
              },
              {
                text: '1899. Merge Triplets',
                link: '/dsa/greedy/127-merge-triplets-to-form-target-triplet',
              },
              {
                text: '763. Partition Labels',
                link: '/dsa/greedy/128-partition-labels',
              },
              {
                text: '678. Valid Parenthesis String',
                link: '/dsa/greedy/129-valid-parenthesis-string',
              },
            ],
          },
          {
            text: 'Intervals (6/6)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/intervals/' },
              {
                text: '57. Insert Interval',
                link: '/dsa/intervals/130-insert-interval',
              },
              {
                text: '56. Merge Intervals',
                link: '/dsa/intervals/131-merge-intervals',
              },
              {
                text: '435. Non-overlapping Intervals',
                link: '/dsa/intervals/132-non-overlapping-intervals',
              },
              {
                text: '252. Meeting Rooms',
                link: '/dsa/intervals/133-meeting-rooms',
              },
              {
                text: '253. Meeting Rooms II',
                link: '/dsa/intervals/134-meeting-rooms-ii',
              },
              {
                text: '1851. Minimum Interval for Query',
                link: '/dsa/intervals/135-minimum-interval-to-include-each-query',
              },
            ],
          },
          {
            text: 'Math & Geometry (8/8)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/math-and-geometry/' },
              {
                text: '48. Rotate Image',
                link: '/dsa/math-and-geometry/136-rotate-image',
              },
              {
                text: '54. Spiral Matrix',
                link: '/dsa/math-and-geometry/137-spiral-matrix',
              },
              {
                text: '73. Set Matrix Zeroes',
                link: '/dsa/math-and-geometry/138-set-matrix-zeroes',
              },
              {
                text: '202. Happy Number',
                link: '/dsa/math-and-geometry/139-happy-number',
              },
              {
                text: '66. Plus One',
                link: '/dsa/math-and-geometry/140-plus-one',
              },
              {
                text: '50. Pow(x, n)',
                link: '/dsa/math-and-geometry/141-pow-x-n',
              },
              {
                text: '43. Multiply Strings',
                link: '/dsa/math-and-geometry/142-multiply-strings',
              },
              {
                text: '2013. Detect Squares',
                link: '/dsa/math-and-geometry/143-detect-squares',
              },
            ],
          },
          {
            text: 'Bit Manipulation (7/7)',
            collapsed: false,
            items: [
              { text: 'Pattern Overview', link: '/dsa/bit-manipulation/' },
              {
                text: '136. Single Number',
                link: '/dsa/bit-manipulation/144-single-number',
              },
              {
                text: '191. Number of 1 Bits',
                link: '/dsa/bit-manipulation/145-number-of-1-bits',
              },
              {
                text: '338. Counting Bits',
                link: '/dsa/bit-manipulation/146-counting-bits',
              },
              {
                text: '190. Reverse Bits',
                link: '/dsa/bit-manipulation/147-reverse-bits',
              },
              {
                text: '268. Missing Number',
                link: '/dsa/bit-manipulation/148-missing-number',
              },
              {
                text: '371. Sum of Two Integers',
                link: '/dsa/bit-manipulation/149-sum-of-two-integers',
              },
              {
                text: '7. Reverse Integer',
                link: '/dsa/bit-manipulation/150-reverse-integer',
              },
            ],
          },
        ],

        '/system-design/': [
          {
            text: 'Overview',
            items: [{ text: 'CS Core, LLD & HLD Map', link: '/system-design/' }],
          },
          {
            text: 'CS Core Fundamentals',
            collapsed: false,
            items: [
              { text: 'Operating Systems', link: '/system-design/operating-systems' },
              { text: 'DBMS Internals & Scaling', link: '/system-design/dbms-internals' },
              { text: 'Computer Networking', link: '/system-design/computer-networking' },
            ],
          },
          {
            text: 'Low-Level Design (LLD)',
            collapsed: false,
            items: [
              { text: 'Design Patterns & Concurrency', link: '/system-design/lld-patterns' },
              { text: 'Machine Coding Problems', link: '/system-design/lld-problems' },
            ],
          },
          {
            text: 'High-Level Design (HLD)',
            collapsed: false,
            items: [
              { text: 'HLD Building Blocks', link: '/system-design/hld-fundamentals' },
              { text: 'Case Studies (Classic & AI)', link: '/system-design/hld-case-studies' },
            ],
          },
        ],

        '/projects/': [
          {
            text: 'Capstone Projects',
            items: [
              { text: 'Overview (Coming Soon)', link: '/projects/' },
            ],
          },
        ],
      },
    },

    mermaid: {},
  })
)
