/**
 * Centralized feature-stripping configuration for the personal debloated Windows x64 fork.
 *
 * Keeping all debloat switches and allow/deny lists in one file minimizes merge conflicts
 * when pulling upstream updates from CherryHQ/cherry-studio.
 * See DEBLOAT.md in the repository root for the full inventory and upstream merge runbook.
 */

export interface DebloatConfig {
  /** Disable all Cherry Cloud / Cherry HQ accounts, paid subscriptions, billing, quota notices, and CherryIN */
  readonly DISABLE_CHERRY_ACCOUNT_AND_PAID: boolean
  /** Disable analytics, Sentry error reporting, feedback dialogs, and issue-reporting links */
  readonly DISABLE_TELEMETRY_AND_FEEDBACK: boolean
  /** Disable official CherryHQ update checks and About page promotional links */
  readonly DISABLE_AUTO_UPDATE_AND_ABOUT_JUNK: boolean
  /** Disable Cherry official announcement ads inside the Notification Center */
  readonly DISABLE_NOTIFICATION_ADS: boolean
  /** Disable Yuque integration and export options */
  readonly DISABLE_YUQUE: boolean
  /** Disable Nutstore (Jianguoyun) backup integration */
  readonly DISABLE_NUTSTORE: boolean
  /**
   * Disable Cherry's built-in WorkAgent / scheduled tasks / IM channels.
   * NOTE: Preserves Local Agents CLI model-switching / API Gateway reverse-proxy
   * (`/settings/local-agents`, `/app/code`, `/settings/api-gateway`, `/app/api-gateway`).
   */
  readonly DISABLE_WORK_AGENT: boolean
  /** Disable Cherry Skills, MCP, Plugins, Computer Use, and AI Browser */
  readonly DISABLE_AGENT_ECOSYSTEM_TOOLS: boolean
  /** Disable voice / speech / dictation / TTS / ASR */
  readonly DISABLE_VOICE: boolean
  /** Disable Quick Assistant */
  readonly DISABLE_QUICK_ASSISTANT: boolean
  /** Disable Selection Assistant (prevents loading native selection-hook) */
  readonly DISABLE_SELECTION_ASSISTANT: boolean
  /** Disable Screenshot capture */
  readonly DISABLE_SCREENSHOT: boolean
  /** Show all providers' models in one vertically scrollable list by default in ModelSelector */
  readonly ENABLE_MODEL_SELECTOR_ALL_VIEW: boolean
  /** Disable Marketplace and built-in assistant/agent prompt presets */
  readonly DISABLE_MARKETPLACE_AND_PRESETS: boolean
  /** Disable Mini Apps (launchpad section, sidebar app, runtime pool, notifications) */
  readonly DISABLE_MINI_APPS: boolean
  /** Disable Notes app, composer note references/mentions, and save-to-notes actions */
  readonly DISABLE_NOTES: boolean
  /** Disable extracting/shipping bundled CLI binaries (bun, mise, uv, rg, MinGit); rely on system PATH */
  readonly DISABLE_BUNDLED_CLI_BINARIES: boolean
}

export const DEBLOAT: DebloatConfig = {
  DISABLE_CHERRY_ACCOUNT_AND_PAID: true,
  DISABLE_TELEMETRY_AND_FEEDBACK: true,
  DISABLE_AUTO_UPDATE_AND_ABOUT_JUNK: true,
  DISABLE_NOTIFICATION_ADS: true,
  DISABLE_YUQUE: true,
  DISABLE_NUTSTORE: true,
  DISABLE_WORK_AGENT: true,
  DISABLE_AGENT_ECOSYSTEM_TOOLS: true,
  DISABLE_VOICE: true,
  DISABLE_QUICK_ASSISTANT: true,
  DISABLE_SELECTION_ASSISTANT: true,
  DISABLE_SCREENSHOT: true,
  ENABLE_MODEL_SELECTOR_ALL_VIEW: true,
  DISABLE_MARKETPLACE_AND_PRESETS: true,
  DISABLE_MINI_APPS: true,
  DISABLE_NOTES: true,
  DISABLE_BUNDLED_CLI_BINARIES: true
}

/** Provider IDs stripped from provider lists, onboarding, and sync */
export const DEBLOAT_HIDDEN_PROVIDER_IDS: ReadonlySet<string> = new Set([
  'cherryai',
  'cherryai-subscription',
  'cherryin'
])

/** Sidebar / Launchpad built-in app IDs hidden (preserves `code_tools` and `api_gateway`) */
export const DEBLOAT_HIDDEN_SIDEBAR_APPS: ReadonlySet<string> = new Set([
  'agents',
  'scheduled_tasks',
  'marketplace',
  'mini_app',
  'notes'
])

/** Sidebar shortcut provider IDs hidden (preserves `core.code-cli` and `core.local-agent`) */
export const DEBLOAT_HIDDEN_SHORTCUT_PROVIDERS: ReadonlySet<string> = new Set([
  'core.agent',
  'core.agent-session',
  'core.mini-app'
])

/** Settings routes removed from settingsMenu (automatically excluded from Settings Search) */
export const DEBLOAT_HIDDEN_SETTINGS_ROUTES: ReadonlySet<string> = new Set([
  '/settings/subscription',
  '/settings/mcp',
  '/settings/skills',
  '/settings/plugins',
  '/settings/computer-use',
  '/settings/browser',
  '/settings/voice',
  '/settings/channels',
  '/settings/quick-assistant',
  '/settings/selection-assistant',
  '/settings/screenshot'
])

/** DataSettings panels removed */
export const DEBLOAT_HIDDEN_DATA_PANELS: ReadonlySet<string> = new Set(['nutstore', 'yuque'])

/** Global / local commands blocked from registering hotkeys or executing */
export const DEBLOAT_BLOCKED_COMMANDS: ReadonlySet<string> = new Set([
  'quick_assistant.toggle',
  'selection.capture_text',
  'selection.toggle',
  'screenshot.capture',
  'agent.workspace.open'
])
