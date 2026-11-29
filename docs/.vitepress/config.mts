import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

export default withMermaid(
  defineConfig({
    title: 'FDE Roadmap',
    description:
      'Free, open-source Forward Deployed Engineer (FDE) learning roadmap: Python, DSA, FastAPI, Classical ML, LLMs, RAG, Agents, MCP, AI Security, Azure/Cloud & Client Consulting.',
    cleanUrls: true,
    lastUpdated: true,

    vite: {
      optimizeDeps: {
        include: ['mermaid'],
      },
    },

    themeConfig: {
      nav: [
        { text: 'Roadmap', link: '/roadmap/', activeMatch: '/roadmap/' },
        { text: 'DSA Practice', link: '/dsa/', activeMatch: '/dsa/' },
        { text: 'Projects', link: '/projects/', activeMatch: '/projects/' },
      ],

      search: {
        provider: 'local',
      },

      outline: {
        level: [2, 3],
        label: 'On this page',
      },

      editLink: {
        pattern:
          'https://github.com/piyushkashyap07/fde-roadmap/edit/main/docs/:path',
        text: 'Edit this page on GitHub',
      },

      socialLinks: [
        {
          icon: 'github',
          link: 'https://github.com/piyushkashyap07/fde-roadmap',
        },
      ],

      footer: {
        message: 'MIT Licensed — Free & Open Source for Every Learner.',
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
            ],
          },
          {
            text: 'Phase 2 — Backend & Databases',
            collapsed: true,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-02-backend-apis-databases/',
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
            ],
          },
          {
            text: 'Phase 4 — RAG Systems',
            collapsed: true,
            items: [
              { text: 'Overview & Syllabus', link: '/roadmap/phase-04-rag/' },
            ],
          },
          {
            text: 'Phase 5 — Multimodal & KGs',
            collapsed: true,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-05-multimodal-and-knowledge-graphs/',
              },
            ],
          },
          {
            text: 'Phase 6 — AI Agents',
            collapsed: true,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-06-ai-agents/',
              },
            ],
          },
          {
            text: 'Phase 7 — MCP & Integrations',
            collapsed: true,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-07-mcp-and-enterprise-integrations/',
              },
            ],
          },
          {
            text: 'Phase 8 — Security & Governance',
            collapsed: true,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-08-security-identity-governance/',
              },
            ],
          },
          {
            text: 'Phase 9 — Cloud & LLMOps',
            collapsed: true,
            items: [
              {
                text: 'Overview & Cloud Mapping',
                link: '/roadmap/phase-09-cloud-devops-llmops/',
              },
            ],
          },
          {
            text: 'Phase 10 — FDE Consulting',
            collapsed: true,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-10-fde-consulting-and-delivery/',
              },
            ],
          },
          {
            text: 'Phase 11 — Portfolio & Interviews',
            collapsed: true,
            items: [
              {
                text: 'Overview & Syllabus',
                link: '/roadmap/phase-11-portfolio-and-interviews/',
              },
            ],
          },
        ],

        '/dsa/': [
          {
            text: 'DSA Question Bank',
            items: [{ text: 'How to Use This Bank', link: '/dsa/' }],
          },
          {
            text: 'Arrays & Hashing',
            collapsed: false,
            items: [
              { text: 'Pattern Overview (9 Problems)', link: '/dsa/arrays-and-hashing/' },
              {
                text: '217. Contains Duplicate',
                link: '/dsa/arrays-and-hashing/01-contains-duplicate',
              },
              {
                text: '1. Two Sum',
                link: '/dsa/arrays-and-hashing/03-two-sum',
              },
            ],
          },
          {
            text: 'Two Pointers',
            collapsed: true,
            items: [
              { text: 'Pattern Overview (5 Problems)', link: '/dsa/two-pointers/' },
            ],
          },
          {
            text: 'Sliding Window',
            collapsed: true,
            items: [
              { text: 'Pattern Overview (6 Problems)', link: '/dsa/sliding-window/' },
            ],
          },
          {
            text: 'Stack',
            collapsed: false,
            items: [
              { text: 'Pattern Overview (7 Problems)', link: '/dsa/stack/' },
              {
                text: '20. Valid Parentheses',
                link: '/dsa/stack/21-valid-parentheses',
              },
            ],
          },
          {
            text: 'Binary Search',
            collapsed: true,
            items: [
              { text: 'Pattern Overview (7 Problems)', link: '/dsa/binary-search/' },
            ],
          },
          {
            text: 'Linked List & Cache Design',
            collapsed: false,
            items: [
              { text: 'Pattern Overview (11 Problems)', link: '/dsa/linked-list/' },
              {
                text: '146. LRU Cache',
                link: '/dsa/linked-list/43-lru-cache',
              },
            ],
          },
          {
            text: 'Trees, Graphs & DP',
            collapsed: true,
            items: [
              { text: 'Overview (Coming Soon)', link: '/dsa/trees-graphs-dp/' },
            ],
          },
          {
            text: 'FDE Practical Coding',
            collapsed: true,
            items: [
              { text: 'Overview (Coming Soon)', link: '/dsa/fde-practical-coding/' },
            ],
          },
        ],

        '/projects/': [
          {
            text: 'Capstone Projects',
            items: [
              { text: '3 Flagship Projects (Coming Soon)', link: '/projects/' },
            ],
          },
        ],
      },
    },

    mermaid: {},
  })
)
