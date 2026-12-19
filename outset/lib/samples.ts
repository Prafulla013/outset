import { uid } from './id'
import type { Basics, ResumeDocument, Section, SectionFormat, SectionItem, SectionKind, TemplateCategory } from '@/types/resume'

type Entry = [string, string, string, string, string[]]

interface Persona {
  basics: Basics
  summary: string
  work: Entry[]
  education: Entry[]
  skills: [string, string][]
  projects: Entry[]
  certifications: Entry[]
  courses: Entry[]
  languages: [string, string][]
  awards: Entry[]
}

const person = (details: Partial<Basics>): Basics => ({
  name: '',
  label: '',
  email: '',
  phone: '',
  location: '',
  url: '',
  linkedin: '',
  github: '',
  twitter: '',
  birthDate: '',
  nationality: '',
  ...details
})

const ENGINEER: Persona = {
  basics: person({ name: 'John Smith', label: 'Senior Product Engineer', email: 'john.smith@example.com', phone: '+1 415 555 0142', location: 'San Francisco, CA', url: 'johnsmith.dev', linkedin: 'linkedin.com/in/johnsmith', github: 'github.com/johnsmith' }),
  summary:
    'Product-minded engineer with nine years of experience building reliable, high-traffic web platforms. Known for turning ambiguous goals into shipped features, mentoring engineers, and improving performance and developer workflow. Seeking a senior role where design quality and engineering rigor matter equally.',
  work: [
    ['Senior Product Engineer', 'Lumina Health', '03/2021 – Present', 'San Francisco, CA', [
      'Led a team of six to rebuild the patient scheduling platform, cutting booking time by 38 percent and growing weekly users to 420,000.',
      'Introduced a typed component library and visual regression tests, reducing UI defects reaching production by 52 percent.',
      'Partnered with design and data teams to launch an experimentation framework now running 40+ tests each quarter.'
    ]],
    ['Software Engineer', 'Northgate Systems', '06/2017 – 02/2021', 'Austin, TX', [
      'Built an event-driven billing service on Node.js and PostgreSQL that processed 2.1 billion dollars in annual transactions.',
      'Reduced average API latency from 480 ms to 140 ms through query tuning, caching and background job redesign.',
      'Mentored five junior engineers, three of whom were promoted within two years.'
    ]],
    ['Associate Engineer', 'Brightwave Labs', '07/2015 – 05/2017', 'Remote', [
      'Delivered customer analytics dashboards used by 120 enterprise accounts.',
      'Automated deployment pipelines, shortening release cycles from two weeks to two days.'
    ]]
  ],
  education: [
    ['B.S. in Computer Science', 'University of Texas at Austin', '2011 – 2015', 'Austin, TX', ['Graduated with honors; teaching assistant for Data Structures and Algorithms.']],
    ['Professional Certificate in Machine Learning', 'Stanford Online', '2019', 'Remote', []]
  ],
  skills: [
    ['Languages', 'TypeScript, Python, Go, SQL'],
    ['Frameworks', 'React, Next.js, Node.js, GraphQL'],
    ['Cloud and Data', 'AWS, Docker, PostgreSQL, Redis'],
    ['Testing', 'Playwright, Jest, contract testing'],
    ['Practices', 'System design, A/B testing, Mentoring'],
    ['Tools', 'Git, Terraform, Datadog, Figma']
  ],
  projects: [
    ['OpenQueue', 'Open-source job scheduler', '2022 – Present', 'github.com/johnsmith', ['Designed a lightweight scheduler with retries and observability, adopted by 300+ teams and 2,400 GitHub stars.']],
    ['PulseBoard', 'Internal analytics dashboard', '2020', 'Northgate Systems', ['Gave 90 product managers self-serve funnel analysis, replacing a weekly manual reporting process.']]
  ],
  certifications: [
    ['AWS Certified Solutions Architect, Associate', 'Amazon Web Services', '2023', '', []],
    ['Certified Kubernetes Application Developer', 'Cloud Native Computing Foundation', '2022', '', []],
    ['Professional Data Engineer', 'Google Cloud', '2021', '', []]
  ],
  courses: [
    ['Advanced System Design', 'Educative', '2023', '', []],
    ['Machine Learning Specialization', 'Coursera', '2022', '', []]
  ],
  languages: [['English', 'Native'], ['Spanish', 'Professional'], ['French', 'Conversational']],
  awards: [
    ['Engineering Excellence Award', 'Lumina Health', '2023', '', ['Recognised for leading the scheduling platform rebuild.']],
    ['Hackathon Winner', 'Northgate Systems', '2019', '', []]
  ]
}

const DESIGNER: Persona = {
  basics: person({ name: 'Maya Okafor', label: 'Senior Brand Designer', email: 'maya.okafor@example.com', phone: '+1 718 555 0188', location: 'Brooklyn, NY', url: 'mayaokafor.design', linkedin: 'linkedin.com/in/mayaokafor', twitter: '@mayaokafor' }),
  summary:
    'Brand and visual designer with eight years of experience shaping identity systems for consumer and technology companies. Skilled at translating strategy into memorable, scalable design languages and at leading cross-functional creative teams from first concept to launch.',
  work: [
    ['Senior Brand Designer', 'Fieldnote Studio', '01/2021 – Present', 'New York, NY', [
      'Led rebrands for 14 clients across retail, fintech and hospitality, growing repeat business by 45 percent.',
      'Built a modular design system adopted by 60 designers, cutting campaign production time by a third.',
      'Directed photo and motion shoots with budgets of up to 120,000 dollars.'
    ]],
    ['Visual Designer', 'Halcyon Goods', '05/2018 – 12/2020', 'Brooklyn, NY', [
      'Redesigned packaging for 30 products, lifting shelf conversion by 22 percent.',
      'Created the seasonal campaign system used across web, email and retail displays.',
      'Worked with copywriters and photographers to maintain a consistent brand voice.'
    ]],
    ['Junior Designer', 'Inkwell Agency', '06/2016 – 04/2018', 'Chicago, IL', [
      'Produced layouts, illustrations and social assets for more than 20 accounts.',
      'Introduced a shared asset library that saved the team ten hours each week.'
    ]]
  ],
  education: [
    ['BFA in Graphic Design', 'Rhode Island School of Design', '2012 – 2016', 'Providence, RI', ['Senior thesis exhibited at the RISD Museum.']],
    ['Typography Intensive', 'Cooper Union', '2019', 'New York, NY', []]
  ],
  skills: [
    ['Brand Identity', 'Logo systems, guidelines, naming support'],
    ['Layout', 'Typography, editorial, packaging'],
    ['Design Systems', 'Tokens, components, documentation'],
    ['Motion', 'After Effects, Blender, storyboarding'],
    ['Tools', 'Figma, Adobe Creative Cloud, Procreate'],
    ['Leadership', 'Creative direction, critique, mentoring']
  ],
  projects: [
    ['Common Ground Identity', 'Brand system for a community arts nonprofit', '2023', 'Pro bono', ['Created the visual identity and signage now used across eight neighborhood venues.']],
    ['Atlas Type Specimen', 'Open-source typeface specimen site', '2021', 'atlastype.example', ['Designed an interactive specimen viewed by more than 90,000 visitors in its first year.']]
  ],
  certifications: [
    ['Adobe Certified Professional, Visual Design', 'Adobe', '2022', '', []],
    ['Google UX Design Certificate', 'Coursera', '2021', '', []],
    ['Accessible Design Foundations', 'Deque University', '2020', '', []]
  ],
  courses: [
    ['Brand Strategy Foundations', 'Interaction Design Foundation', '2022', '', []],
    ['Motion Design Principles', 'School of Motion', '2020', '', []]
  ],
  languages: [['English', 'Native'], ['Igbo', 'Fluent'], ['French', 'Basic']],
  awards: [
    ['Brand Impact Award', 'Fieldnote Studio', '2023', '', ['Honored for the Common Ground rebrand.']],
    ['Gold Pentaward, Packaging', 'Halcyon Goods', '2019', '', []]
  ]
}

const ANALYST: Persona = {
  basics: person({ name: 'Daniel Hartmann', label: 'Senior Financial Analyst', email: 'daniel.hartmann@example.com', phone: '+1 312 555 0136', location: 'Chicago, IL', linkedin: 'linkedin.com/in/danielhartmann', birthDate: '8 November 1992', nationality: 'American' }),
  summary:
    'Detail-oriented financial analyst with seven years of experience in forecasting, budgeting and variance analysis for mid-market and enterprise businesses. Recognised for building clear financial models, automating reporting and presenting insight that leadership can act on.',
  work: [
    ['Senior Financial Analyst', 'Meridian Capital Partners', '04/2021 – Present', 'Chicago, IL', [
      'Built a driver-based forecasting model covering 12 business units, improving quarterly forecast accuracy from 86 to 96 percent.',
      'Automated monthly close reporting in Power BI and SQL, saving 180 analyst hours each year.',
      'Presented variance commentary to the CFO and board, informing a 14 million dollar budget reallocation.'
    ]],
    ['Financial Analyst', 'Crestline Foods', '07/2018 – 03/2021', 'Milwaukee, WI', [
      'Prepared annual budgets for three divisions with combined revenue of 310 million dollars.',
      'Identified 4.2 million dollars in procurement savings through cost-to-serve analysis.',
      'Partnered with operations to build weekly margin dashboards used by plant managers.'
    ]],
    ['Audit Associate', 'Grant and Doyle LLP', '09/2016 – 06/2018', 'Chicago, IL', [
      'Executed audits for 15 clients in manufacturing and healthcare, documenting control gaps and remediation plans.',
      'Trained four new associates on audit software and sampling methods.'
    ]]
  ],
  education: [
    ['M.B.A. in Finance', 'University of Illinois Chicago', '2019 – 2021', 'Chicago, IL', ['Graduated with distinction; president of the Finance Society.']],
    ['B.S. in Accounting', 'Marquette University', '2012 – 2016', 'Milwaukee, WI', []]
  ],
  skills: [
    ['Modelling', 'Three-statement, DCF, scenario analysis'],
    ['Reporting', 'Power BI, Tableau, SQL, Excel VBA'],
    ['Planning', 'Budgeting, forecasting, FP&A'],
    ['Systems', 'SAP, NetSuite, Hyperion'],
    ['Compliance', 'GAAP, SOX, internal controls'],
    ['Communication', 'Executive briefings, stakeholder training']
  ],
  projects: [
    ['Cost-to-Serve Analysis', 'Customer profitability study', '2020', 'Crestline Foods', ['Segmented 1,800 accounts by profitability, leading to revised pricing for the bottom decile.']],
    ['Capital Planning Dashboard', 'Investment tracking tool', '2022', 'Meridian Capital', ['Gave leadership a single view of 60 active projects, cutting approval time by 30 percent.']]
  ],
  certifications: [
    ['Certified Public Accountant', 'State of Illinois', '2019', '', []],
    ['CFA Level II, Passed', 'CFA Institute', '2022', '', []],
    ['Financial Modeling and Valuation Analyst', 'Corporate Finance Institute', '2020', '', []]
  ],
  courses: [
    ['Advanced Excel Modeling', 'Wall Street Prep', '2020', '', []],
    ['Data Visualization with Tableau', 'Coursera', '2021', '', []]
  ],
  languages: [['English', 'Native'], ['German', 'Professional'], ['Spanish', 'Basic']],
  awards: [
    ['Finance Team of the Year', 'Meridian Capital Partners', '2023', '', []],
    ['Top Performer Award', 'Crestline Foods', '2020', '', []]
  ]
}

const OPERATIONS: Persona = {
  basics: person({ name: 'Jane Doe', label: 'Operations Manager', email: 'jane.doe@example.com', phone: '+1 416 555 0174', location: 'Toronto, ON', linkedin: 'linkedin.com/in/janedoe', twitter: '@janedoe' }),
  summary:
    'Operations manager with ten years of experience improving process, cost and customer outcomes across logistics and retail. Combines data-driven planning with hands-on team leadership to deliver reliable service at scale.',
  work: [
    ['Operations Manager', 'Northbridge Logistics', '02/2020 – Present', 'Toronto, ON', [
      'Oversee four distribution centres and 180 staff, sustaining 99.2 percent on-time delivery.',
      'Introduced lean workflows that cut order-processing time by 27 percent and saved 1.4 million dollars annually.',
      'Negotiated carrier contracts that reduced freight spend by 11 percent.'
    ]],
    ['Supply Chain Supervisor', 'Maple and Co Retail', '08/2016 – 01/2020', 'Mississauga, ON', [
      'Managed inventory for 60 stores, reducing stock-outs by 35 percent through improved demand planning.',
      'Rolled out a new warehouse management system across two sites with no service disruption.',
      'Coached 25 team members and built a cross-training programme that lowered turnover by 18 percent.'
    ]],
    ['Logistics Coordinator', 'Harbourline Freight', '06/2013 – 07/2016', 'Hamilton, ON', [
      'Coordinated more than 400 shipments each month across road and rail partners.',
      'Resolved customs and documentation issues, reducing delays by 20 percent.'
    ]]
  ],
  education: [
    ['B.Comm. in Supply Chain Management', 'Toronto Metropolitan University', '2009 – 2013', 'Toronto, ON', ['Dean’s list; co-op placement in distribution planning.']],
    ['Diploma in Project Management', 'McMaster University', '2015', 'Hamilton, ON', []]
  ],
  skills: [
    ['Process', 'Lean Six Sigma, Kaizen, 5S'],
    ['Planning', 'Demand planning, inventory control, S&OP'],
    ['Systems', 'SAP, Oracle WMS, Power BI'],
    ['Leadership', 'Coaching, hiring, performance management'],
    ['Finance', 'Budgeting, cost modelling, vendor negotiation'],
    ['Compliance', 'Workplace safety, ISO 9001, audit readiness']
  ],
  projects: [
    ['Warehouse Slotting Redesign', 'Layout and flow optimisation', '2022', 'Northbridge Logistics', ['Re-slotted 12,000 locations by velocity, increasing picks per hour by 19 percent.']],
    ['Peak Season Playbook', 'Seasonal staffing and capacity plan', '2021', 'Northbridge Logistics', ['Standardised surge planning, eliminating overtime penalties during the holiday peak.']]
  ],
  certifications: [
    ['Project Management Professional', 'Project Management Institute', '2018', '', []],
    ['Lean Six Sigma Green Belt', 'ASQ', '2017', '', []],
    ['Certified Supply Chain Professional', 'ASCM', '2021', '', []]
  ],
  courses: [
    ['Negotiation Mastery', 'Coursera', '2021', '', []],
    ['Advanced Inventory Analytics', 'MIT Open Learning', '2022', '', []]
  ],
  languages: [['English', 'Native'], ['Hindi', 'Fluent'], ['French', 'Intermediate']],
  awards: [
    ['Operational Excellence Award', 'Northbridge Logistics', '2022', '', []],
    ['Safety Leadership Award', 'Maple and Co Retail', '2018', '', []]
  ]
}

const PERSONAS: Record<Exclude<TemplateCategory, 'special'>, Persona> = {
  modern: ENGINEER,
  creative: DESIGNER,
  classic: ANALYST,
  simple: OPERATIONS
}

const item = ([title, subtitle, date, location, bullets]: Entry): SectionItem => ({ id: uid(), title, subtitle, date, location, bullets })

const pair = ([title, subtitle]: [string, string]): SectionItem => ({ id: uid(), title, subtitle, date: '', location: '', bullets: [] })

const section = (kind: SectionKind, heading: string, columns: Section['columns'], items: SectionItem[], text = '', format?: SectionFormat): Section => ({
  id: uid(),
  kind,
  heading,
  columns,
  text,
  items,
  ...(format ? { format } : {})
})

export interface SampleContent {
  basics: Basics
  sections: Section[]
}

const academicContent = (): SampleContent => {
  const meta: SectionFormat = { entryLayout: 'metaRight', bullet: 'none' }
  const lines: SectionFormat = { entryLayout: 'lines', bullet: 'none' }
  return {
    basics: person({
      name: 'Alina Morgan',
      label: 'Associate Professor',
      email: 'alina.morgan@example.com',
      phone: '(212) 555-0147',
      location: '45 Park Avenue, New York, NY',
      linkedin: 'linkedin.com/in/alinamorgan'
    }),
    sections: [
      section(
        'education',
        'Education',
        '1',
        [
          item(['Ph.D. in International Business', 'Northfield University', '2012 – 2016', 'New York, NY', ['Dissertation: How trade policy shapes cross-border supply chain coordination']]),
          item(['M.B.A., Dean’s List', 'Lakeshore School of Business', '2008 – 2010', 'Chicago, IL', ['Thesis: Supply chain resilience in theory and practice']]),
          item(['B.B.A., summa cum laude', 'Westbrook University', '2004 – 2008', 'Philadelphia, PA', []])
        ],
        '',
        meta
      ),
      section(
        'custom',
        'Publications',
        '1',
        [
          item(['“Digital Investment and National Growth: Lessons from Small Economies”', 'Morgan, A., and Reyes, G.', '', '', ['Journal of Global Finance 20(5), 2020: 5–26']]),
          item(['“Why Expansion Stalls: Team Performance Across Borders”', 'Okafor, J., Lindqvist, H., and Morgan, A.', '', '', ['Journal of International Business Studies 19(2), 2018: 12–37'] ])
        ],
        '',
        lines
      ),
      section(
        'experience',
        'Teaching Experience',
        '1',
        [
          item(['Associate Professor', 'Northfield University', '2019 – Present', 'New York, NY', [
            'Teach weekly lectures on business ethics and entrepreneurship in practice',
            'Redesigned the core curriculum, increasing student enrollment by 150 percent over two years',
            'Invite industry experts in accounting and supply chain management to guest lecture'
          ]]),
          item(['Graduate Instructor', 'Northfield University', '2014 – 2016', 'New York, NY', [
            'Taught face-to-face sections of International Business',
            'Designed course materials, organized lectures and set project deadlines'
          ]])
        ],
        '',
        { entryLayout: 'metaRight' }
      ),
      section(
        'experience',
        'Research Experience',
        '1',
        [item(['Research Assistant', 'Lakeshore School of Business', '2009 – 2010', 'Chicago, IL', ['Assisted the Dean of Accounting with research on global accounting firm expansion and its effect on corporate hierarchy.']])],
        '',
        meta
      ),
      section(
        'custom',
        'Invited Talks',
        '1',
        [
          item(['Supply Chain Management: how global disruption reshapes trade and what comes next', 'Anderson School of Management, University of California', 'Mar 2022', '', []]),
          item(['Are international firms losing their workplace culture? How rapid expansion erodes identity', 'Booth School of Business, University of Chicago', 'Jun 2021', '', []])
        ],
        '',
        lines
      ),
      section(
        'custom',
        'Conferences',
        '1',
        [
          item(['Hiring freezes during global shocks: how international workforces are affected', 'Annual conference on world events, University of Toronto, Toronto, Canada', 'Nov 2022', '', []]),
          item(['Human Resource Management: the growing disconnect with the workforce', 'Conference on workplace harmony, Georgetown University', 'Jul 2021', '', []])
        ],
        '',
        lines
      ),
      section(
        'custom',
        'Awards',
        '1',
        [
          item(['Class President, Lakeshore School of Business', '', 'Mar 2010', '', []]),
          item(['Westbrook University Business Proposal Fair, 1st place', '', 'May 2008', '', []])
        ],
        '',
        lines
      ),
      section('skills', 'Skills', '2', [pair(['Spanish', 'Limited business proficiency']), pair(['French', 'Limited business proficiency'])]),
      section(
        'custom',
        'References',
        '3',
        [
          item(['Brady Bender', 'brady.bender@example.com', '', '555 Main Street, Detroit, MI 34525', []]),
          item(['Prof. John Willborow', 'j.willborow@example.com', '', '52 Jackson Street, Rochester, NY 17109', []]),
          item(['Charles Robinson', 'c.robinson@example.com', '', '1677 Schultz Mountains, TN 85192', []])
        ],
        '',
        lines
      )
    ]
  }
}

export function sampleContent(category: TemplateCategory): SampleContent {
  if (category === 'special') return academicContent()
  const persona = PERSONAS[category]
  return {
    basics: { ...persona.basics },
    sections: [
      section('summary', 'Profile', '1', [], persona.summary),
      section('experience', 'Work Experience', '1', persona.work.map(item)),
      section('education', 'Education', '1', persona.education.map(item)),
      section('skills', 'Skills', '2', persona.skills.map(pair)),
      section('projects', 'Key Projects', '1', persona.projects.map(item)),
      section('custom', 'Certifications', '1', persona.certifications.map(item)),
      section('courses', 'Courses', '2', persona.courses.map(item)),
      section('languages', 'Languages', '3', persona.languages.map(pair)),
      section('custom', 'Awards', '1', persona.awards.map(item))
    ]
  }
}

export function contentSignature(content: { basics: Basics; sections: Section[] }) {
  const text = JSON.stringify({ basics: content.basics, sections: content.sections })
  let hash = 5381
  for (let index = 0; index < text.length; index += 1) hash = ((hash << 5) + hash + text.charCodeAt(index)) | 0
  return String(hash >>> 0)
}

export const isPristineSample = (doc: ResumeDocument) => Boolean(doc.meta.contentHash) && doc.meta.contentHash === contentSignature(doc)
