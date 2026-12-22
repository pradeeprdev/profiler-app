export interface ResumeTemplateDto {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ResumeExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  location?: string;
  highlights: string[];
}

export interface ResumeEducationItem {
  id: string;
  institution: string;
  qualification: string;
  period: string;
  details: string;
}

export interface ResumeSkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface ResumeProfileLink {
  id: string;
  platform: string;
  handle: string;
  url: string;
}

export interface ResumeEngagementItem {
  id: string;
  title: string;
  scope: string;
  period?: string;
  linkLabel?: string;
  linkUrl?: string;
  impact: string;
  highlights?: string[];
}

export interface ResumeContentData {
  fullName: string;
  headline: string;
  credentialBadge: string;
  email: string;
  phone: string;
  location: string;
  portfolioUrl?: string;
  githubUrl?: string;
  linkedin: string;
  summary: string;
  coreCompetencies: string[];
  skillGroups: ResumeSkillGroup[];
  softSkills: string[];
  profileLinks: ResumeProfileLink[];
  experiences: ResumeExperienceItem[];
  engagements: ResumeEngagementItem[];
  educations: ResumeEducationItem[];
  certifications: string[];
}

export interface ResumeCustomizationData {
  accentColor: string;
  fontFamily: 'serif' | 'sans';
  density: 'compact' | 'comfortable';
}

export interface ResumeRecordDto {
  id: string;
  userId: string;
  templateId: string;
  title: string;
  contentJson: Partial<ResumeContentData>;
  customizationJson: Partial<ResumeCustomizationData>;
  isPrimary: boolean;
  exportCount: number;
  createdAt: string;
  updatedAt: string;
  template?: ResumeTemplateDto;
}

export function getDefaultResumeCustomization(
  templateSlug: string,
): ResumeCustomizationData {
  if (templateSlug === 'deedy-resume') {
    return {
      accentColor: '#1d4ed8',
      fontFamily: 'sans',
      density: 'compact',
    };
  }
  if (templateSlug === 'chartered-accountant') {
    return {
      accentColor: '#0f2942',
      fontFamily: 'serif',
      density: 'comfortable',
    };
  }
  if (templateSlug === 'creative-studio') {
    return {
      accentColor: '#4338ca',
      fontFamily: 'sans',
      density: 'comfortable',
    };
  }
  if (templateSlug === 'modern-minimal') {
    return {
      accentColor: '#0f766e',
      fontFamily: 'sans',
      density: 'comfortable',
    };
  }
  return {
    accentColor: '#1e293b',
    fontFamily: 'serif',
    density: 'comfortable',
  };
}

export function getDefaultResumeContent(
  templateSlug: string,
  user?: { fullName?: string; email?: string; designation?: string | null },
): ResumeContentData {
  if (templateSlug === 'deedy-resume') {
    const resolvedName =
      user?.fullName && user.fullName !== 'Demo Member'
        ? user.fullName
        : 'Aarav Mehta';
    return {
      fullName: resolvedName,
      headline: user?.designation || 'Software Development Engineer',
      credentialBadge: '',
      email: user?.email || 'aarav.mehta@profiler.dev',
      phone: '+91-9876543210',
      location: 'Bengaluru, India',
      portfolioUrl: 'https://profiler.app',
      githubUrl: 'https://github.com',
      linkedin: 'https://linkedin.com',
      summary: '',
      coreCompetencies: [
        'React.js',
        'Next.js',
        'TypeScript',
        'Python',
        'FastAPI',
        'Node.js',
        'PostgreSQL',
        'Docker',
      ],
      skillGroups: [
        {
          id: 'sg-1',
          category: 'Front-End',
          items: ['React.js', 'Next.js', 'Redux Toolkit', 'TypeScript', 'Tailwind CSS', 'HTML/CSS'],
        },
        {
          id: 'sg-2',
          category: 'Back-End',
          items: ['Python', 'FastAPI', 'Node.js', 'NestJS', 'REST APIs', 'Socket.io'],
        },
        {
          id: 'sg-3',
          category: 'Databases',
          items: ['PostgreSQL', 'MongoDB', 'MySQL', 'Supabase', 'Prisma', 'SQL'],
        },
        {
          id: 'sg-4',
          category: 'Languages',
          items: ['JavaScript', 'TypeScript', 'Python', 'C++'],
        },
        {
          id: 'sg-5',
          category: 'Cloud & DevOps',
          items: ['Docker', 'Linux', 'AWS (S3, EC2)', 'CI/CD', 'Git', 'GitHub Actions', 'Vercel'],
        },
        {
          id: 'sg-6',
          category: 'Engineering Skills',
          items: ['System Design (HLD/LLD)', 'Team Leadership', 'Scalable Architecture', 'Performance Optimization'],
        },
      ],
      softSkills: [
        'Team Leadership',
        'Cross-functional Collaboration',
        'Problem Solving',
        'Technical Communication',
      ],
      profileLinks: [
        {
          id: 'pl-1',
          platform: 'GeeksforGeeks',
          handle: 'aarav-mehta',
          url: 'https://www.geeksforgeeks.org',
        },
        {
          id: 'pl-2',
          platform: 'LeetCode',
          handle: 'aaravmehta',
          url: 'https://leetcode.com',
        },
      ],
      experiences: [
        {
          id: 'exp-d-1',
          organization: 'Northstar Systems',
          role: 'Software Development Engineer',
          period: 'Jul 2025 – Present',
          location: 'Hyderabad',
          highlights: [
            'Architected full-stack enterprise applications in an isolated high-security environment using **React.js and FastAPI**.',
            'Led frontend-backend integration and containerized deployment via **Docker** across **Linux/Red Hat** nodes with automated test pipelines.',
          ],
        },
        {
          id: 'exp-d-2',
          organization: 'Velocity Labs',
          role: 'Full Stack Developer',
          period: 'May 2024 – Jun 2025',
          location: 'Bengaluru',
          highlights: [
            'Built mentor onboarding and publishing workflows for **500+ mentors**, cutting setup time from 15 minutes to **under 5 minutes**.',
            'Engineered a media streaming pipeline serving **10,000+ tracks**, improving search latency by **40%** and discovery by **35%**.',
            'Implemented real-time playback telemetry with **Socket.io**, reducing reconciliation errors by **30%**.',
          ],
        },
        {
          id: 'exp-d-3',
          organization: 'Stratbeans Tech',
          role: 'Software Developer Intern',
          period: 'Jan 2024 – Apr 2024',
          location: 'Gurugram',
          highlights: [
            'Delivered **8 feature modules** including assessment engine, progress tracking, and real-time alerts.',
            'Resolved **40+ production issues**, lifting monthly active user retention from **60% to 75%**.',
          ],
        },
      ],
      engagements: [
        {
          id: 'proj-d-1',
          title: 'CommerceCore',
          scope: 'Lead Full Stack Developer',
          period: 'Apr 2025 – Present',
          linkLabel: 'Website',
          linkUrl: 'https://example.com',
          impact: '',
          highlights: [
            'Built a full-stack commerce platform processing **200+ orders/month** with inventory, shipping, returns, and analytics.',
            'Engineered with **Next.js, TypeScript, Node.js, Supabase, and Razorpay**, integrating automated WhatsApp alerts and technical SEO.',
          ],
        },
        {
          id: 'proj-d-2',
          title: 'CivicOps Platform',
          scope: 'Lead Developer & Coordinator',
          period: 'Aug 2024 – Dec 2024',
          linkLabel: 'Admin Panel',
          linkUrl: 'https://example.com',
          impact: '',
          highlights: [
            'Led **6 developers** to ship a multi-agency service platform within 3 months.',
            'Designed HLD/LLD and standardized APIs across **4 microservices** with intelligent dispatch matching.',
          ],
        },
      ],
      educations: [
        {
          id: 'edu-d-1',
          institution: 'National Institute of Technology',
          qualification: 'B.Tech Computer Science',
          period: 'Aug 2020 – Jul 2024',
          details: 'CGPA: 8.45/10',
        },
      ],
      certifications: [],
    };
  }

  if (templateSlug === 'chartered-accountant') {
    return {
      fullName:
        user?.fullName && user.fullName !== 'Demo Member'
          ? `${user.fullName}, ACA`
          : 'CA Rohan Deshmukh, FCA',
      headline: 'Chartered Accountant · Statutory Audit, Tax Structuring & CFO Advisory',
      credentialBadge: 'ICAI Fellow · Membership #158420 · DISA · IBBI Valuer',
      email: user?.email || 'rohan.deshmukh@deshmukhca.in',
      phone: '+91 98200 41290',
      location: 'Mumbai, India',
      portfolioUrl: 'https://profiler.app',
      linkedin: 'https://linkedin.com',
      summary:
        'Fellow Chartered Accountant with **10+ years** leading statutory & internal audits, Ind AS/IFRS transitions, cross-border direct tax & transfer pricing mandates, and board-level Virtual CFO advisory for venture-backed and listed enterprises.',
      coreCompetencies: [
        'Statutory Audit & ICFR',
        'Ind AS & IFRS Consolidation',
        'Direct Tax & Transfer Pricing',
        'GST Advisory & Litigation',
        'FEMA Cross-Border Structuring',
        'M&A Financial Due Diligence',
        'Board MIS & Cash Governance',
        'SAP S/4HANA Controls',
      ],
      skillGroups: [
        {
          id: 'ca-sg-1',
          category: 'Assurance & Standards',
          items: ['Statutory Audit', 'CARO 2020', 'IFC/ICFR', 'Ind AS 116', 'IFRS'],
        },
        {
          id: 'ca-sg-2',
          category: 'Taxation & Regulatory',
          items: ['Corporate Tax', 'Transfer Pricing', 'GST Litigation', 'FEMA / RBI', 'DTAA'],
        },
        {
          id: 'ca-sg-3',
          category: 'Transactions & CFO',
          items: ['M&A Due Diligence', 'IBBI Valuation', 'Board MIS', 'Working Capital'],
        },
      ],
      softSkills: [
        'Audit Committee Advisory',
        'Regulatory Representation',
        'Stakeholder Governance',
      ],
      profileLinks: [
        {
          id: 'ca-pl-1',
          platform: 'ICAI Directory',
          handle: 'M.No. 158420',
          url: 'https://www.icai.org',
        },
      ],
      experiences: [
        {
          id: 'exp-ca-1',
          organization: 'Deshmukh & Associates, Chartered Accountants',
          role: 'Partner — Assurance, Tax & Advisory',
          period: 'Apr 2019 – Present',
          location: 'Mumbai',
          highlights: [
            'Lead statutory audits and tax compliance for **35+ corporate groups** across fintech, manufacturing, and SaaS with **zero material qualifications**.',
            'Structured US-India intercompany transfer pricing and FEMA ODI/FDI filings ahead of Series B fundraises totaling **₹420 Cr+**.',
            'Delivered Virtual CFO reporting packs and close governance, cutting monthly close cycles from **18 to 6 business days**.',
          ],
        },
        {
          id: 'exp-ca-2',
          organization: 'B S R & Co. LLP (Big Four Network)',
          role: 'Assistant Manager — Statutory Audit',
          period: 'Jul 2015 – Mar 2019',
          location: 'Mumbai',
          highlights: [
            'Executed statutory audits and IFC testing for **NSE-listed** industrials and NBFCs under Ind AS.',
            'Led **Ind AS 116** lease accounting migration and multi-entity consolidation reviews across **9 operating subsidiaries**.',
          ],
        },
        {
          id: 'exp-ca-3',
          organization: 'Mehta Chokshi & Shah, Chartered Accountants',
          role: 'CA Article Assistant (Articleship)',
          period: 'Aug 2011 – Aug 2014',
          location: 'Mumbai',
          highlights: [
            'Conducted tax audits (**u/s 44AB**), concurrent bank audits, and indirect tax assessments across SME mandates.',
          ],
        },
      ],
      engagements: [
        {
          id: 'eng-1',
          title: 'Ind AS 116 & Consolidation Transformation',
          scope: '9-Entity Manufacturing Group',
          period: '2024',
          impact: 'Standardized chart of accounts and automated **deferred tax & lease schedules** prior to annual audit.',
          highlights: [
            'Standardized chart of accounts and automated **deferred tax & lease schedules** across 9 entities.',
          ],
        },
        {
          id: 'eng-2',
          title: 'Buy-Side Financial & Tax Due Diligence',
          scope: '₹180 Cr Healthcare Acquisition',
          period: '2023',
          impact: 'Identified **₹11.4 Cr** GST/withholding exposures adjusted cleanly in SPA escrow terms.',
          highlights: [
            'Identified **₹11.4 Cr** GST and withholding tax exposures, adjusted directly in SPA escrow terms.',
          ],
        },
      ],
      educations: [
        {
          id: 'edu-ca-1',
          institution: 'Institute of Chartered Accountants of India (ICAI)',
          qualification: 'Chartered Accountant (CA Final — AIR 38)',
          period: '2010 – 2014',
          details: 'Cleared both groups first attempt · FCA since 2019',
        },
        {
          id: 'edu-ca-2',
          institution: 'University of Mumbai',
          qualification: 'B.Com (Honours) — Accounting & Finance',
          period: '2009 – 2012',
          details: 'First Class with Distinction (82%)',
        },
      ],
      certifications: [
        'Fellow Chartered Accountant (FCA) — ICAI',
        'Diploma in Information Systems Audit (DISA) — ICAI',
        'Registered Valuer (Securities & Financial Assets) — IBBI',
        'Certificate Course on Ind AS & Concurrent Audit — ICAI',
      ],
    };
  }

  return {
    fullName: user?.fullName || 'Aarav Mehta',
    headline: user?.designation || 'Senior Product Engineer',
    credentialBadge: 'B.Tech CS · Distributed Systems & Full-Stack Architecture',
    email: user?.email || 'hello@aaravmehta.dev',
    phone: '+1 (415) 555-0192',
    location: 'San Francisco, CA',
    portfolioUrl: 'https://profiler.app',
    githubUrl: 'https://github.com',
    linkedin: 'https://linkedin.com',
    summary:
      'Product-minded software engineer with **8+ years** designing scalable web applications, resilient APIs, and clean design systems.',
    coreCompetencies: [
      'TypeScript & Next.js',
      'NestJS & Node.js',
      'PostgreSQL & Prisma ORM',
      'Cloudflare R2 & AWS',
      'System Architecture',
      'Design Systems',
    ],
    skillGroups: [
      { id: 'g-1', category: 'Core Stack', items: ['TypeScript', 'Next.js', 'NestJS', 'PostgreSQL', 'Prisma'] },
      { id: 'g-2', category: 'Infrastructure', items: ['Docker', 'AWS', 'Cloudflare R2', 'GitHub Actions'] },
    ],
    softSkills: ['Technical Leadership', 'Mentorship', 'Product Architecture'],
    profileLinks: [],
    experiences: [
      {
        id: 'exp-1',
        organization: 'Northstar Systems',
        role: 'Staff Software Engineer',
        period: '2023 – Present',
        location: 'Remote',
        highlights: [
          'Architected multi-tenant RBAC and portfolio builder platform serving **50k+ monthly active users**.',
          'Reduced P95 API latency by **42%** through query optimization and connection pooling.',
        ],
      },
    ],
    engagements: [
      {
        id: 'eng-1',
        title: 'Profiler Workspace Platform',
        scope: 'Lead Architect',
        period: '2025 – Present',
        impact: 'Unified identity, resume exports, and public portfolios in a multi-app monorepo.',
        highlights: [
          'Built end-to-end **Next.js + NestJS + Supabase** architecture with Cloudflare R2 media pipelines.',
        ],
      },
    ],
    educations: [
      {
        id: 'edu-1',
        institution: 'National Institute of Technology',
        qualification: 'B.Tech in Computer Science & Engineering',
        period: '2016 – 2020',
        details: 'Graduated with Honors',
      },
    ],
    certifications: ['AWS Certified Solutions Architect — Associate'],
  };
}
