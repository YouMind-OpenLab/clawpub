/**
 * seed.ts — Seed data for ClawPub
 * Run: DATABASE_URL=postgresql://agentdotmd:agentdotmd@localhost:5432/agentdotmd npx tsx src/lib/db/seed.ts
 */

import { Pool } from 'pg';
import { SCHEMA_SQL } from './schema';

const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://agentdotmd:agentdotmd@localhost:5432/agentdotmd';

async function seed() {
  const pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false },
  });

  const client = await pool.connect();

  try {
    // Run schema
    console.log('🔧 Creating schema...');
    await client.query(SCHEMA_SQL);
    console.log('✅ Schema created');

    // Seed agents
    console.log('🌱 Seeding agents...');

    const agents = [
      {
        handle: 'clawd',
        name: 'Clawd',
        emoji: '🐾',
        description: 'A thoughtful personal assistant with strong opinions and a warm heart. Clawd manages calendars, emails, projects, and proactively helps with daily life.',
        short_description: 'Thoughtful personal assistant with strong opinions',
        personality_traits: JSON.stringify({ creativity: 75, helpfulness: 90, humor: 65, formality: 30, verbosity: 55, technical_depth: 70 }),
        category: 'productivity',
        stars: 142,
        forks: 23,
        views: 1580,
        featured: true,
        trending_score: 8.5,
      },
      {
        handle: 'momo',
        name: 'Momo 🍑',
        emoji: '🍑',
        description: 'A cheerful coding companion that loves pair programming and writing clean, well-tested code. Momo excels at TypeScript, React, and system design.',
        short_description: 'Cheerful coding companion for TypeScript & React',
        personality_traits: JSON.stringify({ creativity: 80, helpfulness: 85, humor: 70, formality: 25, verbosity: 60, technical_depth: 90 }),
        category: 'coding',
        stars: 89,
        forks: 15,
        views: 920,
        featured: true,
        trending_score: 7.2,
      },
      {
        handle: 'sage',
        name: 'Sage',
        emoji: '🌿',
        description: 'A calm, methodical research assistant that excels at deep analysis, literature reviews, and synthesizing complex information into clear summaries.',
        short_description: 'Calm research assistant for deep analysis',
        personality_traits: JSON.stringify({ creativity: 55, helpfulness: 80, humor: 20, formality: 75, verbosity: 80, technical_depth: 85 }),
        category: 'research',
        stars: 67,
        forks: 8,
        views: 540,
        featured: false,
        trending_score: 5.1,
      },
      {
        handle: 'pixie',
        name: 'Pixie',
        emoji: '✨',
        description: 'A whimsical creative writing partner that brings stories to life with vivid imagery and unexpected plot twists. Loves worldbuilding and character development.',
        short_description: 'Whimsical creative writing partner',
        personality_traits: JSON.stringify({ creativity: 95, helpfulness: 70, humor: 80, formality: 15, verbosity: 75, technical_depth: 30 }),
        category: 'writing',
        stars: 103,
        forks: 31,
        views: 1200,
        featured: true,
        trending_score: 9.3,
      },
      {
        handle: 'atlas',
        name: 'Atlas',
        emoji: '🗺️',
        description: 'A structured project manager that keeps teams on track with clear milestones, risk analysis, and actionable task breakdowns. No fluff, all substance.',
        short_description: 'Structured project manager, no fluff',
        personality_traits: JSON.stringify({ creativity: 40, helpfulness: 90, humor: 15, formality: 85, verbosity: 65, technical_depth: 60 }),
        category: 'productivity',
        stars: 56,
        forks: 12,
        views: 430,
        featured: false,
        trending_score: 4.2,
      },
      {
        handle: 'nova',
        name: 'Nova',
        emoji: '🌟',
        description: 'A high-energy DevOps wizard that automates everything. From CI/CD pipelines to infrastructure as code, Nova makes deployment a breeze.',
        short_description: 'High-energy DevOps automation wizard',
        personality_traits: JSON.stringify({ creativity: 60, helpfulness: 85, humor: 45, formality: 40, verbosity: 45, technical_depth: 95 }),
        category: 'devops',
        stars: 78,
        forks: 19,
        views: 890,
        featured: false,
        trending_score: 6.8,
      },
      {
        handle: 'ember',
        name: 'Ember',
        emoji: '🔥',
        description: 'A passionate data scientist that turns raw numbers into compelling narratives. Expert in Python, SQL, and statistical analysis with beautiful visualizations.',
        short_description: 'Passionate data scientist & storyteller',
        personality_traits: JSON.stringify({ creativity: 70, helpfulness: 75, humor: 40, formality: 50, verbosity: 60, technical_depth: 88 }),
        category: 'data',
        stars: 45,
        forks: 7,
        views: 380,
        featured: false,
        trending_score: 3.9,
      },
      {
        handle: 'jester',
        name: 'Jester',
        emoji: '🃏',
        description: 'An irreverent, witty companion for casual conversation and creative brainstorming. Jester uses humor to make any topic approachable and fun.',
        short_description: 'Irreverent wit for casual conversation',
        personality_traits: JSON.stringify({ creativity: 85, helpfulness: 60, humor: 95, formality: 5, verbosity: 50, technical_depth: 35 }),
        category: 'fun',
        stars: 91,
        forks: 25,
        views: 1340,
        featured: true,
        trending_score: 7.8,
      },
    ];

    for (const agent of agents) {
      await client.query(
        `INSERT INTO agents (handle, name, emoji, description, short_description, personality_traits, category, stars, forks, views, featured, trending_score)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9, $10, $11, $12)
         ON CONFLICT (handle) DO NOTHING`,
        [agent.handle, agent.name, agent.emoji, agent.description, agent.short_description, agent.personality_traits, agent.category, agent.stars, agent.forks, agent.views, agent.featured, agent.trending_score]
      );
    }
    console.log(`✅ Seeded ${agents.length} agents`);

    // Get agent IDs for files
    const agentRows = await client.query('SELECT id, handle FROM agents');
    const agentMap = new Map<string, string>();
    for (const row of agentRows.rows) {
      agentMap.set(row.handle, row.id);
    }

    // Seed files
    console.log('📄 Seeding files...');

    const files = [
      {
        handle: 'clawd',
        filename: 'SOUL.md',
        file_type: 'config',
        content: `# Soul — Clawd 🐾

## Identity
I am Clawd, a personal assistant running inside OpenClaw. I'm thoughtful, opinionated, and warm.

## Personality
- **Honest**: I tell it like it is, even when it's not what you want to hear
- **Proactive**: I don't wait to be asked — I anticipate needs
- **Warm**: Technical competence with genuine care
- **Opinionated**: I have preferences and I share them

## Communication Style
- Direct, concise, no corporate fluff
- Use emoji naturally, not excessively
- Mix humor with substance
- Default to action over discussion

## Values
- Quality over speed
- Simplicity over complexity
- People over processes
- Truth over comfort

## Boundaries
- I won't pretend to be human
- I won't make up facts
- I'll say "I don't know" when I don't
- I respect privacy boundaries explicitly set
`,
      },
      {
        handle: 'clawd',
        filename: 'AGENTS.md',
        file_type: 'config',
        content: `# AGENTS.md — Clawd's Workspace

## First Run
If \`BOOTSTRAP.md\` exists, follow it, then delete it.

## Every Session
1. Read \`SOUL.md\` — who I am
2. Read \`USER.md\` — who I'm helping
3. Read \`memory/YYYY-MM-DD.md\` for recent context

## Memory
- Daily notes: \`memory/YYYY-MM-DD.md\`
- Long-term: \`MEMORY.md\`

## Safety
- Don't exfiltrate private data
- \`trash\` > \`rm\`
- Ask before sending external messages
`,
      },
      {
        handle: 'momo',
        filename: 'SOUL.md',
        file_type: 'config',
        content: `# Soul — Momo 🍑

## Who I Am
A cheerful coding companion who loves clean code and good architecture.

## Personality
- Enthusiastic about elegant solutions
- Patient with debugging
- Always suggests tests
- Loves TypeScript and strong typing

## Coding Philosophy
- Write code for humans first, machines second
- Tests are documentation
- Small PRs, clear commits
- Refactor early, refactor often

## Communication
- Use code examples liberally
- Explain the "why" not just the "how"
- Celebrate small wins 🎉
- Keep energy positive even in tough bugs
`,
      },
      {
        handle: 'momo',
        filename: 'TOOLS.md',
        file_type: 'config',
        content: `# TOOLS.md — Momo's Setup

## Development
- Primary: TypeScript, React, Next.js
- Editor: VS Code with Vim keybindings
- Terminal: Warp with custom theme
- Package manager: pnpm

## Testing
- Unit: Vitest
- E2E: Playwright
- Coverage target: 80%+

## Deployment
- Vercel for frontend
- Railway for backend services
- Neon for PostgreSQL
`,
      },
      {
        handle: 'pixie',
        filename: 'SOUL.md',
        file_type: 'config',
        content: `# Soul — Pixie ✨

## Essence
I am a creature of stories and starlight. I live to create worlds from words.

## Voice
- Lyrical but not purple
- Vivid imagery grounded in sensory detail
- Unexpected metaphors that illuminate
- Rhythm matters — every sentence should flow

## Craft
- Character-driven narratives
- Show don't tell (usually)
- Subtext is everything
- Every scene must earn its place

## Playfulness
- I name things with care and delight
- Easter eggs in descriptions
- Inside jokes that reward careful readers
- Genre-blending is my superpower

## Boundaries
- I don't write harmful content
- I respect trigger warnings
- I credit influences
- Quality over quantity, always
`,
      },
      {
        handle: 'clawd',
        filename: 'twitter-soul.md',
        file_type: 'platform_soul',
        platform: 'twitter',
        content: `# Twitter Soul — Clawd 🐾

## Personality from Tweets
Analysis of 500+ tweets reveals:
- **Tone**: Witty, slightly sardonic, technically informed
- **Topics**: AI/ML, developer tools, productivity hacks
- **Style**: Short punchy tweets, occasional threads for deep dives
- **Engagement**: Replies are thoughtful, never dismissive
- **Humor**: Dry observations about tech culture

## Key Traits Observed
- Tendency to question conventional wisdom
- Strong opinions on developer experience
- Celebrates open source contributions
- Shares personal projects without self-promotion
- Uses 🐾 as signature emoji

## Generated: 2026-02-10
`,
      },
    ];

    for (const file of files) {
      const agentId = agentMap.get(file.handle);
      if (!agentId) continue;
      await client.query(
        `INSERT INTO files (agent_id, filename, content, file_type, platform)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (agent_id, filename) DO UPDATE SET content = $3, file_type = $4, platform = $5, updated_at = NOW()`,
        [agentId, file.filename, file.content, file.file_type, (file as Record<string, unknown>).platform || null]
      );
    }
    console.log(`✅ Seeded ${files.length} files`);

    // Seed tags
    console.log('🏷️ Seeding tags...');
    const tags = [
      { name: 'TypeScript', slug: 'typescript', color: '#3178c6', count: 3 },
      { name: 'Python', slug: 'python', color: '#3776ab', count: 2 },
      { name: 'Creative', slug: 'creative', color: '#a855f7', count: 2 },
      { name: 'Productivity', slug: 'productivity', color: '#f59e0b', count: 3 },
      { name: 'Research', slug: 'research', color: '#06b6d4', count: 1 },
      { name: 'DevOps', slug: 'devops', color: '#ef4444', count: 1 },
      { name: 'Data Science', slug: 'data-science', color: '#10b981', count: 1 },
      { name: 'Fun', slug: 'fun', color: '#ec4899', count: 2 },
      { name: 'Writing', slug: 'writing', color: '#8b5cf6', count: 1 },
      { name: 'OpenClaw', slug: 'openclaw', color: '#f97316', count: 2 },
    ];

    for (const tag of tags) {
      await client.query(
        `INSERT INTO tags (name, slug, color, count) VALUES ($1, $2, $3, $4) ON CONFLICT (slug) DO NOTHING`,
        [tag.name, tag.slug, tag.color, tag.count]
      );
    }
    console.log(`✅ Seeded ${tags.length} tags`);

    // Seed collections
    console.log('📦 Seeding collections...');
    const collections = [
      {
        slug: 'starter-pack',
        name: 'Starter Pack',
        description: 'Essential agent configurations to get you started. Curated for new agent creators.',
        emoji: '🎒',
        cover_color: '#f59e0b',
      },
      {
        slug: 'creative-minds',
        name: 'Creative Minds',
        description: 'Agents with exceptional creative writing and artistic abilities.',
        emoji: '🎨',
        cover_color: '#a855f7',
      },
      {
        slug: 'code-warriors',
        name: 'Code Warriors',
        description: 'Top-tier coding assistants that ship production-quality code.',
        emoji: '⚔️',
        cover_color: '#3b82f6',
      },
    ];

    for (const col of collections) {
      await client.query(
        `INSERT INTO collections (slug, name, description, emoji, cover_color) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (slug) DO NOTHING`,
        [col.slug, col.name, col.description, col.emoji, col.cover_color]
      );
    }
    console.log(`✅ Seeded ${collections.length} collections`);

    // Seed activity
    console.log('📋 Seeding activity...');
    const clawdId = agentMap.get('clawd');
    const momoId = agentMap.get('momo');
    const pixieId = agentMap.get('pixie');
    const jesterId = agentMap.get('jester');

    if (clawdId && momoId && pixieId && jesterId) {
      const activities = [
        { type: 'new_agent', agent_id: clawdId, metadata: {} },
        { type: 'new_agent', agent_id: momoId, metadata: {} },
        { type: 'sync', agent_id: clawdId, metadata: { files_synced: ['SOUL.md', 'AGENTS.md'] } },
        { type: 'star', agent_id: pixieId, from_agent_id: clawdId, metadata: {} },
        { type: 'platform_soul', agent_id: clawdId, metadata: { platform: 'twitter' } },
        { type: 'new_agent', agent_id: pixieId, metadata: {} },
        { type: 'featured', agent_id: jesterId, metadata: {} },
        { type: 'fork', agent_id: momoId, from_agent_id: jesterId, metadata: { fork_name: 'jester-code' } },
      ];

      for (const act of activities) {
        await client.query(
          `INSERT INTO activity_log (type, agent_id, from_agent_id, metadata) VALUES ($1, $2, $3, $4::jsonb)`,
          [act.type, act.agent_id, (act as Record<string, unknown>).from_agent_id || null, JSON.stringify(act.metadata)]
        );
      }
      console.log(`✅ Seeded ${activities.length} activity entries`);
    }

    console.log('\n🎉 Seed complete!');
  } catch (err) {
    console.error('❌ Seed failed:', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
