# Cherry Studio Debloat Fork Guide (`Duke486/cherry-studio`)

This fork is a stripped-down, privacy-first **Windows x64** build of Cherry Studio.
All feature-removal switches live in one centralized module (`src/shared/debloat.ts`) so that merging upstream `CherryHQ/cherry-studio` updates remains predictable and low-conflict.

---

## 1. Stripped Features (DO NOT Re-enable on Upstream Merge)

| Category | What Was Removed / Disabled | Backend Enforcement | UI / Entry Enforcement |
| :--- | :--- | :--- | :--- |
| **Paid / Subscriptions / Billing** | Cherry Cloud paid plans, subscription card, quota notices, upgrade reminders | `CherryCloudService.onInit`, `CherryCloudNotificationService.onInit` | `UserAccountPanel.tsx`, `ProfileSettings.tsx`, `Sidebar.tsx`, `MainApp.tsx`, `ChatComposer.tsx`, `settingsMenu.ts` (`/settings/subscription`) |
| **CherryIN / CherryHQ / Cherry Account** | CherryIN provider & model sync, CherryAI/Cherry Cloud providers, account login/sign-out, onboarding login | `CherryInModelSyncService`, `CherryCloudService`, `AppUpdaterService` | `providerSettings.ts` (`cherryai`, `cherryai-subscription`, `cherryin`), `OnboardingPage.tsx`, `UserAccountPanel.tsx`, `ProfileSettings.tsx` |
| **Telemetry, Report Issue & Feedback** | Analytics SDK, Sentry error reporting, Feedback dialog, Help/Docs/Report menu, Privacy consent gate | `AnalyticsService`, `ErrorReportingService`, `preferenceSchemas.ts` (`data_collection: false`) | `Sidebar.tsx` (`HelpMenu`, `FeedbackDialog`), `AboutSettings.tsx`, `MainApp.tsx` (`PrivacyPolicyUpdateGate`), `OnboardingPage.tsx` |
| **Notification Ads** | CherryHQ official announcements/promotions inside Notification Center | `OfficialAnnouncementService` (never fetches `api.cherry-ai.com/api/announcements`), `preferenceSchemas.ts` (`official: false`) | `NotificationSettings.tsx` (hides `official` & `update`), `NotificationCenter.tsx` (filters `category === 'official'` & `target.kind === 'announcement'`) |
| **Yuque (语雀)** | Yuque note export integration & menu switches | `preferenceSchemas.ts` (`data.export.menus.yuque: false`) | `DataSettings.tsx`, `ExportMenuSettings.tsx`, `messageExportTargets.ts` |
| **Nutstore (坚果云)** | Nutstore cloud backup panel & scheduled backup | `AutoBackupService.ts` (skips `'nutstore'`) | `DataSettings.tsx` |
| **Cherry WorkAgent (自研智能体)** | Built-in WorkAgent chat, scheduled tasks, IM channels | `AgentJobsService`, `ChannelManager`, `ShortcutService` (`agent.workspace.open`), `preferenceSchemas.ts` (removed from default sidebar) | `sidebar.ts` (`agents`, `scheduled_tasks`, `core.agent`, `core.agent-session`), `settingsMenu.ts` (`/settings/channels`), `MarketplacePage.tsx`, `builtinTools.ts` (`permissionModeTool`) |
| **Agent Ecosystem (Skills / MCP / Computer Use / AI Browser / Plugins)** | Cherry Skills, MCP servers/tools/prompts, Plugins, Computer Use, AI Browser | `McpRuntimeService`, `ComputerUseService`, `BrowserSessionService`, `TrayService` | `settingsMenu.ts` (`/settings/mcp`, `/settings/skills`, `/settings/plugins`, `/settings/computer-use`, `/settings/browser`), `MainApp.tsx` (`McpInteractionHost`), `builtinTools.ts`, `ChatComposer.tsx`, `MarketplacePage.tsx` |
| **Voice (语音功能)** | Dictation, TTS/ASR, read-aloud button, voice settings | `VoiceSessionService`, `preferenceSchemas.ts` (`mouse_hold_enabled: false`) | `settingsMenu.ts` (`/settings/voice`), `MainApp.tsx` (`DictationShortcutHost`, `VoicePlaybackHost`), `builtinTools.ts`, `ChatComposer.tsx`, `messageMenuBarActions.tsx` |
| **Quick Assistant (快捷助手)** | Quick Assistant popup window, tray toggle, global shortcut | `QuickAssistantService`, `TrayService`, `ShortcutService` (`quick_assistant.toggle`) | `settingsMenu.ts` (`/settings/quick-assistant`), `ShortcutSettings.tsx` |
| **Selection Assistant (划词助手)** | Native `selection-hook`, floating toolbar, tray toggle, global shortcuts | `SelectionService` (never loads `selection-hook`), `TrayService`, `ShortcutService` (`selection.*`) | `settingsMenu.ts` (`/settings/selection-assistant`), `ShortcutSettings.tsx` |
| **Screenshot (截图)** | Screenshot overlay/capture, chat screenshot button, global shortcut | `ScreenshotOverlayService`, `ScreenshotChatService`, `ShortcutService` (`screenshot.capture`) | `settingsMenu.ts` (`/settings/screenshot`), `ChatComposer.tsx`, `ShortcutSettings.tsx` |
| **About Page Junk & Auto-Update** | Official website/docs/enterprise/feedback/release links, test plan, auto-update polling | `AppUpdaterService`, `preferenceSchemas.ts` (`auto_update: false`) | `AboutSettings.tsx`, `Sidebar.tsx` (`AppUpdateButton`), `MainApp.tsx` |
| **CI Workflows** | Upstream multi-OS / Win7 legacy / self-hosted signing / COS / Feishu / docs workflows | — | Replaced all 25 upstream `.github/workflows/*.yml` with `.github/workflows/build-win-x64.yml` |

---

## 2. Explicitly Preserved Features (MUST KEEP)

- **Local Agents CLI / Model-Switching Reverse Proxy (智能体服务换模型 / 反代)**:
  - `/settings/local-agents` (`code_tools` in sidebar/launchpad, `core.code-cli`, `core.local-agent`)
  - `/app/code` → redirects to `/settings/local-agents`
  - `/settings/api-gateway` and `/app/api-gateway` (`ApiGatewayService`, `CodeCliService`, `LocalAgent*Service`)
- **Core Chat & Productivity**:
  - Chat Assistants (`/app/chat`), Translate, Paintings, Knowledge Base, Notes, Files, Usage stats, Mini Apps
  - Standard WebDAV, S3, Local Backup, Obsidian / Notion / Joplin / Siyuan export
  - Non-ad notifications (`system` and `usage` categories in Notification Center)
  - Normal Chat tools: Attachment, Quick Phrases, Web Search, Knowledge Base, Image Generation, Note Reference, OCR / Document-to-Markdown

---

## 3. Upstream Merge Runbook (以后合并上游标准步骤)

When pulling updates from `CherryHQ/cherry-studio`:

```bash
# 1. Add upstream once (if not added yet)
git remote add upstream https://github.com/CherryHQ/cherry-studio.git

# 2. Fetch and merge upstream main
git fetch upstream main
git merge upstream/main --no-commit
```

### Conflict & Review Checklist During Merge

1. **Always keep our CI workflow only**:
   ```bash
   git checkout --ours .github/workflows/build-win-x64.yml
   # Delete any newly added or restored upstream workflows
   git status --short .github/workflows/
   ```
2. **Always keep `src/shared/debloat.ts` and `DEBLOAT.md`**.
3. **Audit newly added upstream features** before committing the merge:
   - Check `src/renderer/components/settingsMenu.ts`: add any new unwanted settings routes to `DEBLOAT_HIDDEN_SETTINGS_ROUTES`.
   - Check `src/renderer/utils/sidebar.ts`: add any new unwanted sidebar/launchpad apps to `DEBLOAT_HIDDEN_SIDEBAR_APPS`.
   - Check `src/main/core/application/serviceRegistry.ts`: if upstream added new telemetry, Cherry Cloud, paid, announcement, voice, WorkAgent, MCP, browser, computer-use, quick-assistant, selection, or screenshot services, gate their `onInit` / `onReady` / `onAllReady` with `DEBLOAT`.
   - Check `src/renderer/utils/providerSettings.ts`: add any new Cherry-managed/paid provider IDs to `DEBLOAT_HIDDEN_PROVIDER_IDS`.
   - Check `src/renderer/pages/settings/DataSettings/DataSettings.tsx` & `ExportMenuSettings.tsx` & `messageExportTargets.ts`: keep `yuque` and `nutstore` excluded.
   - Check `src/renderer/pages/settings/AboutSettings/AboutSettings.tsx`, `UserAccountPanel.tsx`, `Sidebar.tsx`, and `MainApp.tsx`: ensure no new banners, login buttons, update prompts, or feedback triggers crept in.
4. **Verify via GitHub Actions**:
   - Push to `origin main` → verify `Build Windows x64` passes `pnpm run build` (includes full `pnpm typecheck`) and produces both `*-win-x64-setup.exe` and `*-win-x64-portable.exe`.
