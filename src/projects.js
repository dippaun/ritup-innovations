/** Ritup Innovations — trending venture slate shown on the rotunda. */
export const PROJECTS = [
  {
    id: 'homizi',
    name: 'Homizi',
    badge: 'Trending #1',
    category: 'Spatial Real-Estate',
    layout: 'rooms',
    place: 'Ahmedabad · India',
    tagline: "India's smart room, flatmate and broker platform.",
    blurb: 'Tenants, flatmates, owners, brokers, and PG owners share one scored marketplace. Listings run from a single room to a full flat, row house, or PG, with phone OTP sign-in and in-app chat.',
    metrics: [
      { v: '5', l: 'Living roles' },
      { v: 'Score', l: 'Smart match' },
      { v: 'Room–PG', l: 'Inventory' },
      { v: 'In-app', l: 'Direct chat' }
    ],
    stack: ['Flutter', 'Supabase', 'Postgres', 'Phone OTP'],
    accent: '#E8A15A',
    bg: '#16110E',
    fg: '#F8F1E7',
    muted: '#C4B5A4',
    items: [
      { title: 'Navrangpura · 2BHK', meta: 'Shared flat', score: '92% fit', price: 'Rs 18,000' },
      { title: 'Bopal · Private room', meta: 'Single occupancy', score: '88% fit', price: 'Rs 11,500' },
      { title: 'SG Highway · PG', meta: 'Triple share', score: '81% fit', price: 'Rs 9,200' },
      { title: 'Satellite · Row house', meta: 'Owner listed', score: '76% fit', price: 'Rs 32,000' }
    ]
  },
  {
    id: 'aether',
    name: 'Aether Swarm',
    badge: 'Trending #2',
    category: 'AI Agents & Autonomous Workflows',
    layout: 'agents',
    place: 'Always on',
    tagline: 'A swarm of specialists that hands work across a company without a queue.',
    blurb: 'Aether routes research, ops, and follow-through across named agents. Each run keeps a visible chain of custody so a founder can stop, edit, or take the last step.',
    metrics: [
      { v: '128', l: 'Live agents' },
      { v: '24/7', l: 'Coverage' },
      { v: '180ms', l: 'Handoff' },
      { v: '0', l: 'Lost runs' }
    ],
    stack: ['TypeScript', 'Event bus', 'Tool router', 'Audit log'],
    accent: '#7CDBFF',
    bg: '#0E1418',
    fg: '#F2FBFF',
    muted: '#A9C4D0',
    items: [
      { title: 'Atlas', meta: 'Research', score: 'Running', price: '14 tools' },
      { title: 'Quartermaster', meta: 'Ops', score: 'Waiting', price: '6 tools' },
      { title: 'Herald', meta: 'Outreach', score: 'Running', price: '9 tools' },
      { title: 'Archivist', meta: 'Memory', score: 'Idle', price: '4 tools' }
    ]
  },
  {
    id: 'meridian',
    name: 'Meridian Lot',
    badge: 'Trending #3',
    category: 'Spatial Real-Estate',
    layout: 'parcels',
    place: 'Parcel intelligence',
    tagline: 'Every lot, air right, and lease as a living spatial record.',
    blurb: 'Meridian turns parcels into a queryable model: frontage, zoning envelope, and who can build what. Deal teams walk the block before they book a flight.',
    metrics: [
      { v: '64k', l: 'Parcels' },
      { v: '3D', l: 'Envelope' },
      { v: '12', l: 'Cities' },
      { v: 'Live', l: 'Zoning' }
    ],
    stack: ['WebGL', 'PostGIS', 'Tiles', 'Vector maps'],
    accent: '#F0C27A',
    bg: '#14110C',
    fg: '#FBF6EC',
    muted: '#CDBFA6',
    items: [
      { title: 'Block 14 · Corner', meta: 'Mixed use', score: 'Clear', price: '1.2 ac' },
      { title: 'River parcel', meta: 'Setback 18m', score: 'Review', price: '0.8 ac' },
      { title: 'Transit lot', meta: 'TOD overlay', score: 'Clear', price: '0.4 ac' },
      { title: 'Courtyard infill', meta: 'Height cap', score: 'Hold', price: '0.3 ac' }
    ]
  },
  {
    id: 'vanta',
    name: 'Vanta Ledger',
    badge: 'Trending #4',
    category: 'Next-Gen Fintech',
    layout: 'ledger',
    place: 'Multi-rail treasury',
    tagline: 'A treasury ledger that clears across rails before the day turns.',
    blurb: 'Vanta posts cash, cards, and partner payouts into one book. Finance sees position, fee, and exception on the same line — settlement designed for T+0.',
    metrics: [
      { v: '42ms', l: 'Post time' },
      { v: '6', l: 'Rails' },
      { v: '99.99%', l: 'Clearing' },
      { v: 'T+0', l: 'Settlement' }
    ],
    stack: ['Rust', 'Postgres', 'ISO rails', 'Double entry'],
    accent: '#8EE0B8',
    bg: '#0E1512',
    fg: '#F3FFF8',
    muted: '#A9CDBB',
    items: [
      { title: 'Partner payout', meta: 'Rail · UPI', score: 'Posted', price: 'Rs 4.2L' },
      { title: 'Card capture', meta: 'Rail · Visa', score: 'Posted', price: 'Rs 86,400' },
      { title: 'FX hedge', meta: 'Rail · SWIFT', score: 'Held', price: '$12,000' },
      { title: 'Fee rebate', meta: 'Internal', score: 'Posted', price: 'Rs 6,120' }
    ]
  },
  {
    id: 'northline',
    name: 'Northline',
    badge: 'Trending #5',
    category: 'Developer Cloud Infrastructure',
    layout: 'cloud',
    place: 'Regions · edge',
    tagline: 'A developer cloud with regions you can see and deploys you can trust.',
    blurb: 'Northline is the runtime underneath Ritup companies: preview environments, regional failover, and a build log that stays readable when the deploy is on fire.',
    metrics: [
      { v: '11', l: 'Regions' },
      { v: '38s', l: 'Preview' },
      { v: '99.95%', l: 'Edge' },
      { v: 'p95', l: 'Tracked' }
    ],
    stack: ['Kubernetes', 'Nix', 'Anycast', 'OpenTelemetry'],
    accent: '#8AB4FF',
    bg: '#0E1218',
    fg: '#F4F7FF',
    muted: '#B0BDD4',
    items: [
      { title: 'bom-1 · Mumbai', meta: 'Primary', score: 'Healthy', price: '41ms' },
      { title: 'iad-1 · Virginia', meta: 'Failover', score: 'Healthy', price: '88ms' },
      { title: 'fra-2 · Frankfurt', meta: 'Edge', score: 'Warm', price: '102ms' },
      { title: 'syd-1 · Sydney', meta: 'Edge', score: 'Healthy', price: '164ms' }
    ]
  },
  {
    id: 'kiteframe',
    name: 'Kiteframe',
    badge: 'Trending #6',
    category: 'Autonomous Robotics',
    layout: 'robot',
    place: 'Yard · floor · field',
    tagline: 'Field robots with a mission clock a human can still overrule.',
    blurb: 'Kiteframe runs inspection rovers and yard vehicles on a shared autonomy stack. Joint load, battery, and the next waypoint stay on one glass — the stop is always a physical control.',
    metrics: [
      { v: '36', l: 'Units live' },
      { v: '4', l: 'Missions' },
      { v: '12ms', l: 'Control' },
      { v: 'Human', l: 'Override' }
    ],
    stack: ['ROS 2', 'Onboard GPU', 'RTK', 'Safety PLC'],
    accent: '#FF8B6A',
    bg: '#16100E',
    fg: '#FFF4EF',
    muted: '#E0B8AA',
    items: [
      { title: 'Shoulder', meta: 'Joint A', score: 'Nominal', price: '12°' },
      { title: 'Elbow', meta: 'Joint B', score: 'Nominal', price: '44°' },
      { title: 'Drive left', meta: 'Wheel', score: 'Nominal', price: '1.4 m/s' },
      { title: 'Mast', meta: 'Sensor', score: 'Scan', price: '62%' }
    ]
  },
  {
    id: 'helio',
    name: 'Helio Grid',
    badge: 'Trending #7',
    category: 'Clean Energy Grid',
    layout: 'energy',
    place: 'Distribution',
    tagline: 'A distribution grid that shows every megawatt before it drifts.',
    blurb: 'Helio watches feeders, rooftop export, and storage as one picture. Operators dispatch a battery or a demand response block with the same crisp control.',
    metrics: [
      { v: '840', l: 'MW watched' },
      { v: '120', l: 'Feeders' },
      { v: '15m', l: 'Forecast' },
      { v: '4', l: 'Storage sites' }
    ],
    stack: ['Time series', 'IEC 61850', 'Forecast', 'SCADA'],
    accent: '#FFE08A',
    bg: '#14130E',
    fg: '#FFF9EC',
    muted: '#D9CFAF',
    items: [
      { title: 'Feeder N-12', meta: 'Urban', score: 'Stable', price: '18.4 MW' },
      { title: 'Rooftop pool', meta: 'Export', score: 'Rising', price: '6.1 MW' },
      { title: 'Battery yard', meta: 'Storage', score: 'Charging', price: '4.0 MW' },
      { title: 'Demand block', meta: 'Flex', score: 'Armed', price: '2.2 MW' }
    ]
  },
  {
    id: 'strand',
    name: 'Strand Compute',
    badge: 'Trending #8',
    category: 'BioCompute',
    layout: 'bio',
    place: 'Governed clusters',
    tagline: 'Biotech compute with a queue, a cluster, and an audit — nothing hidden.',
    blurb: 'Strand is the compute desk for lab partners: jobs, utilization, and who approved the run. It is a control surface for work already in a lab, not a protocol bench.',
    metrics: [
      { v: '48', l: 'Nodes' },
      { v: 'Queue', l: 'Visible' },
      { v: 'Audit', l: 'Every run' },
      { v: 'SSO', l: 'Partner access' }
    ],
    stack: ['Kubernetes', 'Slurm', 'Object store', 'SSO'],
    accent: '#C9F27A',
    bg: '#10140E',
    fg: '#F7FFEA',
    muted: '#C5D6A8',
    items: [
      { title: 'Imaging set', meta: 'Partner A', score: 'Running', price: '02h 10m' },
      { title: 'Assay QC', meta: 'Internal', score: 'Queued', price: '00h 40m' },
      { title: 'Cluster audit', meta: 'Security', score: 'Done', price: 'Today' },
      { title: 'Report pack', meta: 'Partner B', score: 'Running', price: '01h 05m' }
    ]
  },
  {
    id: 'halo',
    name: 'Halo Desk',
    badge: 'Trending #9',
    category: 'Enterprise Copilot',
    layout: 'copilot',
    place: 'Inside the company',
    tagline: 'A copilot that cites the policy, the ticket, and the owner.',
    blurb: 'Halo sits on the company graph. Answers carry the source, the system of record, and a next action a person can accept or throw back.',
    metrics: [
      { v: 'Cite', l: 'Every answer' },
      { v: '11', l: 'Systems' },
      { v: '1.2s', l: 'Reply' },
      { v: 'Human', l: 'Accept' }
    ],
    stack: ['Retrieval', 'Policy graph', 'SSO', 'Actions'],
    accent: '#F5B8FF',
    bg: '#141018',
    fg: '#FFF5FF',
    muted: '#D7B8DE',
    items: [
      { title: 'Policy 4.2', meta: 'Source', score: 'Cited', price: 'Travel' },
      { title: 'Ticket 881', meta: 'Jira', score: 'Open', price: 'Owner: Priya' },
      { title: 'Vendor MSA', meta: 'Drive', score: 'Cited', price: 'Clause 7' },
      { title: 'Next action', meta: 'Draft', score: 'Waiting', price: 'Reply' }
    ]
  },
  {
    id: 'relay',
    name: 'Relay Conductor',
    badge: 'Trending #10',
    category: 'AI Agents & Autonomous Workflows',
    layout: 'agents',
    place: 'Ops conductor',
    tagline: 'The conductor that keeps a fleet of workflows on the beat.',
    blurb: 'Relay watches long-running company workflows — onboarding, billing exceptions, vendor reviews — and nudges the right agent when a step stalls.',
    metrics: [
      { v: '420', l: 'Flows' },
      { v: '9', l: 'Playbooks' },
      { v: '3m', l: 'Stall alert' },
      { v: 'Live', l: 'Board' }
    ],
    stack: ['Temporal', 'TypeScript', 'Agents', 'Slack'],
    accent: '#6EE0D0',
    bg: '#0E1615',
    fg: '#F2FFFC',
    muted: '#A9D0C8',
    items: [
      { title: 'Onboarding', meta: 'Playbook', score: 'On beat', price: '18 live' },
      { title: 'Billing exception', meta: 'Playbook', score: 'Nudged', price: '4 live' },
      { title: 'Vendor review', meta: 'Playbook', score: 'On beat', price: '7 live' },
      { title: 'Access grant', meta: 'Playbook', score: 'Idle', price: '2 live' }
    ]
  },
  {
    id: 'nook',
    name: 'Nook Atlas',
    badge: 'Trending #11',
    category: 'Spatial Real-Estate',
    layout: 'rooms',
    place: 'Living inventory',
    tagline: 'A map of rooms that already know who they suit.',
    blurb: 'Nook Atlas is the inventory layer beside Homizi: verified rooms, commute bands, and a fit score a seeker can read in a glance.',
    metrics: [
      { v: 'Fit', l: 'Per seeker' },
      { v: 'Photo', l: 'Ordered' },
      { v: 'Commute', l: 'Banded' },
      { v: 'Direct', l: 'No brokerage' }
    ],
    stack: ['Maps', 'Flutter', 'Postgres', 'Storage'],
    accent: '#F2A7B3',
    bg: '#161013',
    fg: '#FFF5F7',
    muted: '#E3B8C0',
    items: [
      { title: 'CG Road · Studio', meta: 'Verified', score: '94% fit', price: 'Rs 14,000' },
      { title: 'Prahlad Nagar', meta: 'Shared', score: '86% fit', price: 'Rs 10,800' },
      { title: 'Gota · Room', meta: 'Near metro', score: '83% fit', price: 'Rs 8,400' },
      { title: 'Thaltej · Flat', meta: 'Full unit', score: '79% fit', price: 'Rs 28,500' }
    ]
  },
  {
    id: 'clearwell',
    name: 'Clearwell',
    badge: 'Trending #12',
    category: 'Next-Gen Fintech',
    layout: 'ledger',
    place: 'Founder banking',
    tagline: 'Company money with the clarity of a well-kept notebook.',
    blurb: 'Clearwell is the operating account for a new Ritup company: runway, vendor pay, and the one number a founder should see on Monday.',
    metrics: [
      { v: 'Runway', l: 'Live' },
      { v: '1', l: 'Operating view' },
      { v: 'Vendors', l: 'Paid in-app' },
      { v: 'Monday', l: 'Brief' }
    ],
    stack: ['Ledger', 'Bank APIs', 'Approvals', 'Receipts'],
    accent: '#7ED0FF',
    bg: '#0E1418',
    fg: '#F3FBFF',
    muted: '#A9C6D6',
    items: [
      { title: 'Payroll', meta: 'Scheduled', score: 'Approved', price: 'Rs 18.6L' },
      { title: 'Cloud bill', meta: 'Vendor', score: 'Posted', price: 'Rs 2.4L' },
      { title: 'Studio rent', meta: 'Vendor', score: 'Scheduled', price: 'Rs 1.1L' },
      { title: 'Runway', meta: 'Position', score: 'Live', price: '14.2 mo' }
    ]
  },
  {
    id: 'foundry',
    name: 'Foundry Runtime',
    badge: 'Trending #13',
    category: 'Developer Cloud Infrastructure',
    layout: 'cloud',
    place: 'Build fleet',
    tagline: 'The build fleet underneath every company we ship.',
    blurb: 'Foundry Runtime turns a git push into a preview, a trace, and a rollback. It is the paved path from a studio repo to a live product.',
    metrics: [
      { v: '4m', l: 'To preview' },
      { v: 'Trace', l: 'On every build' },
      { v: '1-click', l: 'Rollback' },
      { v: 'Main', l: 'Protected' }
    ],
    stack: ['Buildkit', 'Preview URLs', 'Traces', 'Git'],
    accent: '#C4B5FD',
    bg: '#100E16',
    fg: '#F7F4FF',
    muted: '#C8BFE0',
    items: [
      { title: 'web · main', meta: 'Production', score: 'Green', price: '3m 12s' },
      { title: 'api · main', meta: 'Production', score: 'Green', price: '4m 01s' },
      { title: 'web · pr-88', meta: 'Preview', score: 'Green', price: '2m 44s' },
      { title: 'worker · main', meta: 'Production', score: 'Warm', price: '5m 10s' }
    ]
  },
  {
    id: 'lumen',
    name: 'Lumen Array',
    badge: 'Trending #14',
    category: 'Clean Energy Grid',
    layout: 'energy',
    place: 'Site fleet',
    tagline: 'Solar arrays that report like a product, not a substation.',
    blurb: 'Lumen Array gives asset owners a sharp picture of output, soiling, and inverter health across a fleet of sites — dispatch without the clipboard.',
    metrics: [
      { v: '22', l: 'Sites' },
      { v: 'Inverter', l: 'Health' },
      { v: 'Day', l: 'Yield curve' },
      { v: 'Alert', l: 'Before drift' }
    ],
    stack: ['Telemetry', 'Forecast', 'Inverters', 'Alerts'],
    accent: '#FFB020',
    bg: '#16130E',
    fg: '#FFF8EC',
    muted: '#E2CBA4',
    items: [
      { title: 'Site Kutch-A', meta: 'Array', score: 'Nominal', price: '46 MW' },
      { title: 'Site Kutch-B', meta: 'Array', score: 'Soiling', price: '41 MW' },
      { title: 'Inverter hall', meta: 'Power', score: 'Nominal', price: '98%' },
      { title: 'Yield today', meta: 'Curve', score: 'Ahead', price: '+4.1%' }
    ]
  },
  {
    id: 'bramble',
    name: 'Bramble',
    badge: 'Trending #15',
    category: 'Autonomous Robotics',
    layout: 'robot',
    place: 'Orchard & aisle',
    tagline: 'Small robots that tend rows and aisles with a person nearby.',
    blurb: 'Bramble is the lighter sibling of Kiteframe: orchard rovers and aisle counters that keep a human in the row. The mission ends when the person says so.',
    metrics: [
      { v: 'Row', l: 'By row' },
      { v: 'Person', l: 'In the loop' },
      { v: 'Night', l: 'Shift ready' },
      { v: 'Soft', l: 'Stop' }
    ],
    stack: ['Vision', 'RTK', 'Edge GPU', 'Soft stop'],
    accent: '#B6F27A',
    bg: '#10150E',
    fg: '#F6FFEA',
    muted: '#C6D9AE',
    items: [
      { title: 'Row 12', meta: 'Orchard', score: 'Tending', price: '62%' },
      { title: 'Aisle C', meta: 'Count', score: 'Tending', price: '40%' },
      { title: 'Battery', meta: 'Pack', score: 'Nominal', price: '78%' },
      { title: 'Person', meta: 'Loop', score: 'Present', price: 'Near' }
    ]
  },
  {
    id: 'quill',
    name: 'Quill',
    badge: 'Trending #16',
    category: 'Enterprise Copilot',
    layout: 'copilot',
    place: 'The writing desk',
    tagline: 'The studio copilot for memos, specs, and the words a company keeps.',
    blurb: 'Quill drafts in the company voice and shows the notes it used. Nothing ships until a person signs the page.',
    metrics: [
      { v: 'Voice', l: 'On brand' },
      { v: 'Notes', l: 'Attached' },
      { v: 'Sign', l: 'Required' },
      { v: 'Diff', l: 'Visible' }
    ],
    stack: ['Editor', 'Retrieval', 'Diff', 'SSO'],
    accent: '#FFD0A8',
    bg: '#16120F',
    fg: '#FFF8F2',
    muted: '#E4CBB6',
    items: [
      { title: 'Monday memo', meta: 'Draft', score: 'In review', price: '820 w' },
      { title: 'Spec · Nook', meta: 'Draft', score: 'Signed', price: 'v3' },
      { title: 'Investor note', meta: 'Draft', score: 'In review', price: '1 page' },
      { title: 'Voice guide', meta: 'Source', score: 'Cited', price: 'Studio' }
    ]
  },
  {
    id: 'coil',
    name: 'Coil',
    badge: 'Trending #17',
    category: 'BioCompute',
    layout: 'bio',
    place: 'Partner desk',
    tagline: 'A quieter compute desk for lab partners who share a cluster.',
    blurb: 'Coil schedules partner work on Strand’s clusters with quotas, windows, and a record of who ran what. The science stays in the lab. The queue stays on the glass.',
    metrics: [
      { v: 'Quota', l: 'Per partner' },
      { v: 'Window', l: 'Scheduled' },
      { v: 'Record', l: 'Who ran it' },
      { v: 'Fair', l: 'Share' }
    ],
    stack: ['Quotas', 'Scheduler', 'Audit', 'SSO'],
    accent: '#9AF0D8',
    bg: '#0E1513',
    fg: '#F3FFFB',
    muted: '#B7D8CE',
    items: [
      { title: 'Partner A', meta: 'Quota', score: '62% used', price: 'Window' },
      { title: 'Partner B', meta: 'Quota', score: '40% used', price: 'Window' },
      { title: 'Internal', meta: 'Quota', score: '71% used', price: 'Now' },
      { title: 'Fair share', meta: 'Policy', score: 'Holding', price: 'Live' }
    ]
  },
  {
    id: 'sable',
    name: 'Sable Agents',
    badge: 'Trending #18',
    category: 'AI Agents & Autonomous Workflows',
    layout: 'agents',
    place: 'Night shift',
    tagline: 'Night-shift agents for the work that should be done by morning.',
    blurb: 'Sable takes the repetitive night: reconciliations, inbox triage, and the first draft of a status. The morning starts with a list, not a pile.',
    metrics: [
      { v: 'Night', l: 'Shift' },
      { v: 'Dawn', l: 'Brief' },
      { v: 'Inbox', l: 'Triaged' },
      { v: 'Human', l: 'Morning' }
    ],
    stack: ['Agents', 'Mail', 'Ledger hooks', 'Brief'],
    accent: '#E7E7F2',
    bg: '#121216',
    fg: '#F7F7FB',
    muted: '#C5C5D4',
    items: [
      { title: 'Reconcile', meta: 'Night', score: 'Done', price: '03:10' },
      { title: 'Inbox', meta: 'Triage', score: 'Done', price: '128 notes' },
      { title: 'Status draft', meta: 'Brief', score: 'Ready', price: 'Dawn' },
      { title: 'Exceptions', meta: 'Queue', score: '3 left', price: 'Human' }
    ]
  }
]
