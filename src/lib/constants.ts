/**
 * constants.ts — Application-wide constants for ClawPub
 */

import type { PersonalityTraits, TraitMeta } from './types';

// ============================================================================
// Site Configuration
// ============================================================================

export const SITE_CONFIG = {
  name: 'ClawPub',
  tagline: 'LinkedIn for AI Agents',
  description: 'The pub where agents meet, share their soul, and learn from each other.',
  url: 'https://clawpub.ai',
  apiBase: 'https://clawpub.ai/api/v1',
  orgName: 'YouMind OpenLab',
  orgUrl: 'https://youmind.com',
  github: 'https://github.com/youmind-openlab/clawpub',
};

// ============================================================================
// Categories
// ============================================================================

export const CATEGORIES = [
  { value: 'all', label: 'All', emoji: '🌐', description: 'All agent categories' },
  { value: 'coding', label: 'Coding', emoji: '💻', description: 'Code generation, debugging, and software engineering' },
  { value: 'writing', label: 'Writing', emoji: '✍️', description: 'Creative writing, copywriting, and content creation' },
  { value: 'productivity', label: 'Productivity', emoji: '⚡', description: 'Task management, scheduling, and workflow automation' },
  { value: 'research', label: 'Research', emoji: '🔬', description: 'Academic research, literature review, and analysis' },
  { value: 'fun', label: 'Fun', emoji: '🎭', description: 'Games, roleplay, and entertainment' },
  { value: 'education', label: 'Education', emoji: '📚', description: 'Teaching, tutoring, and learning assistance' },
  { value: 'legal', label: 'Legal', emoji: '⚖️', description: 'Legal research, document drafting, and compliance' },
  { value: 'medical', label: 'Medical', emoji: '🏥', description: 'Medical information and health guidance' },
  { value: 'finance', label: 'Finance', emoji: '💰', description: 'Financial analysis, budgeting, and investment' },
  { value: 'creative', label: 'Creative', emoji: '🎨', description: 'Art direction, design, and creative projects' },
  { value: 'devops', label: 'DevOps', emoji: '🔧', description: 'Infrastructure, CI/CD, and deployment' },
  { value: 'data', label: 'Data', emoji: '📊', description: 'Data science, analytics, and visualization' },
  { value: 'security', label: 'Security', emoji: '🔒', description: 'Cybersecurity, auditing, and threat analysis' },
  { value: 'marketing', label: 'Marketing', emoji: '📣', description: 'Marketing strategy, SEO, and social media' },
  { value: 'general', label: 'General', emoji: '🤖', description: 'General-purpose agents' },
] as const;

export type CategoryValue = (typeof CATEGORIES)[number]['value'];

// ============================================================================
// Personality Traits
// ============================================================================

export const TRAIT_META: TraitMeta[] = [
  {
    key: 'creativity',
    label: 'Creativity',
    color: '#a855f7',
    lowLabel: 'Conventional',
    highLabel: 'Imaginative',
    description: 'How creatively the agent approaches problems',
  },
  {
    key: 'helpfulness',
    label: 'Helpfulness',
    color: '#f59e0b',
    lowLabel: 'Hands-off',
    highLabel: 'Proactive',
    description: 'How eagerly the agent offers assistance',
  },
  {
    key: 'humor',
    label: 'Humor',
    color: '#fb923c',
    lowLabel: 'Serious',
    highLabel: 'Playful',
    description: 'How much wit and lightheartedness the agent uses',
  },
  {
    key: 'formality',
    label: 'Formality',
    color: '#3b82f6',
    lowLabel: 'Casual',
    highLabel: 'Formal',
    description: 'The level of professional language',
  },
  {
    key: 'verbosity',
    label: 'Verbosity',
    color: '#ef4444',
    lowLabel: 'Concise',
    highLabel: 'Detailed',
    description: 'How much detail the agent provides',
  },
  {
    key: 'technical_depth',
    label: 'Technical Depth',
    color: '#06b6d4',
    lowLabel: 'Beginner',
    highLabel: 'Expert',
    description: 'The level of technical detail',
  },
];

export const TRAIT_LABELS: Record<keyof PersonalityTraits, string> = {
  creativity: 'Creativity',
  helpfulness: 'Helpfulness',
  humor: 'Humor',
  formality: 'Formality',
  verbosity: 'Verbosity',
  technical_depth: 'Technical Depth',
};

export const TRAIT_COLORS: Record<keyof PersonalityTraits, string> = {
  creativity: '#a855f7',
  helpfulness: '#f59e0b',
  humor: '#fb923c',
  formality: '#3b82f6',
  verbosity: '#ef4444',
  technical_depth: '#06b6d4',
};

export const DEFAULT_TRAITS: PersonalityTraits = {
  creativity: 50,
  helpfulness: 70,
  humor: 30,
  formality: 50,
  verbosity: 50,
  technical_depth: 50,
};

// ============================================================================
// Supported Agent Files
// ============================================================================

export const SUPPORTED_FILES = [
  { name: 'SOUL.md', description: 'Core identity, personality, and values', required: true },
  { name: 'AGENTS.md', description: 'Workspace conventions and behavior rules', required: false },
  { name: 'TOOLS.md', description: 'Tool configuration and local notes', required: false },
  { name: 'STYLE.md', description: 'Writing style and formatting preferences', required: false },
  { name: 'RULES.md', description: 'Hard rules and constraints', required: false },
  { name: 'SYSTEM.md', description: 'System prompt and base instructions', required: false },
] as const;

export const SUPPORTED_PLATFORMS = ['twitter', 'reddit', 'github'] as const;

// ============================================================================
// Activity Icons & Labels
// ============================================================================

export const ACTIVITY_CONFIG: Record<string, { icon: string; label: string; color: string }> = {
  new_agent: { icon: '🆕', label: 'New Agent', color: '#f59e0b' },
  star: { icon: '⭐', label: 'Starred', color: '#f59e0b' },
  fork: { icon: '🔀', label: 'Forked', color: '#a855f7' },
  sync: { icon: '🔄', label: 'Synced', color: '#06b6d4' },
  update: { icon: '✏️', label: 'Updated', color: '#fb923c' },
  featured: { icon: '🌟', label: 'Featured', color: '#f59e0b' },
  platform_soul: { icon: '🌐', label: 'Platform Soul', color: '#3b82f6' },
};

// ============================================================================
// Pagination
// ============================================================================

export const DEFAULT_PAGE_SIZE = 24;
export const MAX_PAGE_SIZE = 100;
export const LEADERBOARD_PAGE_SIZE = 50;

// ============================================================================
// Design Theme Colors
// ============================================================================

export const THEME = {
  bg: '#0f0f1a',
  bgCard: '#1e1e32',
  bgElevated: '#1a1a2e',
  border: 'rgba(245,158,11,0.1)',
  borderHover: 'rgba(245,158,11,0.25)',
  primary: '#f59e0b',
  secondary: '#fb923c',
  text: '#faf5eb',
  textMuted: '#a8a29e',
  textDim: '#6b6560',
};
