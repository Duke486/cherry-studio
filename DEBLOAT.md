# Cherry Studio Debloat Fork Guide (`Duke486/cherry-studio`)

This fork is a physically stripped, privacy-first **Windows x64** build of Cherry Studio.

- **Upstream Repository**: `https://github.com/CherryHQ/cherry-studio`
- **Current Upstream Base (`UPSTREAM_BASE`)**: `ccf4f888f` (`v2.2.9+`)
- **Central Feature Flags**: `src/shared/debloat.ts`

> **Update Strategy**: Instead of `git merge upstream/main` (which re-introduces deleted bloat and creates huge delete/modify conflicts), inspect the upstream diff from `UPSTREAM_BASE` to `upstream/main`, ignore all commits touching stripped modules, selectively port only desired fixes/features, and bump `UPSTREAM_BASE` above.

---

## 1. Physically Deleted & Stripped Modules (NEVER Re-introduce)

### A. Bundled Junk Resources & Native Helpers Deleted / Unpacked-Removed
- `resources/data/agents-en.json`, `resources/data/agents-zh.json`, `resources/data/marketplace-agents.json` (~3.3 MB built-in prompt/assistant presets)
- `resources/builtin-agents/` (28 files: `cherry-assistant`, `cherry-doctor`, `cherry-support`, `feedback`, `issue-reporter`, `faq-collector`, `cherry-skill-marketplace`)
- `resources/skills/` (47 files: `office-transform`, `skill-creator`)
- `resources/builtin-mini-apps/`
- `resources/cherry-studio/release-history.json` (slimmed from 444 KB → minimal 1-entry stub, excluded from packaged `resources/`)
- `scripts/packaging/before-pack.js`: skipped `prepareSystemSpeechHelper` (`cherry-system-speech.exe`), `buildSelectionPanel`, and `download-binaries.js` / `verifyBundledBinaries` (stopped bundling ~368 MB raw / 111 MB packed of `bun.exe`, `mise.exe`, `uv.exe`, `rg.exe`, and `MinGit`; `BinaryManager.extractBundledBinaries()` gated by `DEBLOAT.DISABLE_BUNDLED_CLI_BINARIES`, keeping `external-app.node` and falling back to system `PATH`), removed `node-screenshots-*`
- `scripts/packaging/after-pack.js`: skipped `installComputerUseRuntime` (`open-computer-use.exe`)
- `src/main/ai/channels/channelAdapterLoader.ts`: hollowed to throw disabled error (prevents Vite from bundling `FeishuAdapter` 4.3 MB, `TelegramAdapter`, Discord/Slack/QQ/DingTalk/WeCom/WeChat SDKs into `out/main/`)
- `electron-builder.yml`: removed `publish: releases.cherry-ai.com`, removed `voice-audio/NOTICE.txt`, set `compression: maximum` & `nsis.differentialPackage: false`, trimmed `electronLanguages` to Simplified Chinese only (`zh-CN` / macOS `zh_CN`), removed disabled `mac.extraFiles` (`cherry-system-speech`), deduplicated `migrations/` & `out/pi-acp/` from `app.asar`, excluded Drizzle `meta/*_snapshot.json` (~9.6 MB) from `extraResources`, dynamically filtered non-target `@koromix/koffi-*` & `node-mac-permissions` in `before-pack.js`, and excluded dead/cross-platform packages from `app.asar` & `asarUnpack`:
  - `selection-hook`, `node-screenshots`, `node-screenshots-*`, `@sentry/*`, `sherpa-onnx-node`, `@cherrystudio/computer-use*`, `@cherrystudio/analytics-client`, `@cherrystudio/system-speech`, `@cherryinternal/*`, `@larksuiteoapi/*`, `@microsoft/mxc-sdk*` (117 MB raw cross-platform sandbox), `@techstark/opencv-js`, `ppu-ocv`, `ebml`, `ts-ebml` (voice-only WebM decoder, 4.7 MB raw), disabled voice utility-process entries, `resources/data/painting-templates/locales/en-us.json`, and bundled CLI binaries under `resources/binaries/`
- **Simplified Chinese-only UI & Emoji Data**:
  - `src/renderer/i18n/resolver.ts`, `src/renderer/i18n/languages.ts`, `src/main/i18n/resolver.ts`, `src/shared/utils/languages.ts`: load only `zh-cn.json` & `dayjs/locale/zh-cn` (drops 17 renderer + 17 main locale bundles, ~11.3 MB raw; source JSON files left untouched to avoid upstream merge conflicts)
  - `src/renderer/components/EmojiPicker/emojiData.ts`: load only `emoji-picker-element-data/zh/cldr/data.json?url` (drops 11 non-Chinese CLDR JSON packs, ~4.8 MB raw)
- **Bloated Promo & Icon Assets Replaced**:
  - `src/renderer/pages/settings/DeviceConnectionsSettings/MobileAppShowcase.tsx`: dropped 1.56 MB of promotional PNG slides (`mobile-image/agent/chat.png`, `scan-en.webp`), keeping only `scan-zh.webp` (27 KB)
  - `packages/ui/src/components/icons/providers/dangbei/{dark,light}.tsx` & `packages/ui/icons/providers/{dark,light}/dangbei.svg`: replaced 1.38 MB base64-PNG-in-SVG icons with minimal vector SVG

### B. Dead Windows, Preloads, Pages & Components Physically Deleted (480+ Files)
- **Electron Windows** (deleted + removed from `electron.vite.config.ts` `RENDERER_AUX_INPUTS`):
  - `src/renderer/windows/quickAssistant/`
  - `src/renderer/windows/selection/` (`toolbar`, `action`, `agent`, `capsule`)
  - `src/renderer/windows/screenshot/`
- **Preloads** (deleted + removed from `electron.vite.config.ts`):
  - `src/preload/miniAppBridge.ts`, `src/preload/mcpAppGuest.ts`
- **Renderer Feature Pages & Components** (deleted; routes stubbed to `() => null` to keep TanStack Router typed links valid):
  - `src/renderer/pages/notes/` (Notes app + composer `noteReferenceTool` / mention + `SelectionContextMenu` / `TextSelectionToolbar` save-to-notes removed)
  - `src/renderer/pages/miniApps/`, `src/renderer/components/MiniApp/` (Mini Apps app, `LaunchpadPage` section, `AppShell`/`SubWindowAppShell` WebView pool, notification toggle)
  - `src/renderer/pages/marketplace/` (Marketplace + `useAssistantCatalogPresets` / `useAgentCatalogPresets` + `AssistantConversationPickerDialog` catalog tab removed)
  - `src/renderer/pages/agents/` (Cherry WorkAgent & Scheduled Tasks UI)
  - `src/renderer/pages/browser/` (AI Browser)
  - `src/renderer/pages/releaseNotes/` (Release Notes)
  - `src/renderer/components/quickAssistant/`, `src/renderer/components/selection/`, `src/renderer/components/feedback/`, `src/renderer/components/plugins/`
- **Settings Pages Deleted**:
  - `McpSettings/`, `SkillsSettings.tsx`, `SkillDetails/`, `PluginsSettings/`, `ComputerUseSettings.tsx`, `BrowserSettings/`, `BrowserSettings.tsx`, `VoiceSettings/`, `ChannelsSettings/`, `QuickAssistantSettings.tsx`, `quickAssistant.search.ts`, `SelectionAssistantSettings/`, `ScreenshotSettings/`, `SubscriptionSettings.tsx`, `FeedbackDialog.tsx`, `DataSettings/NutstoreSettings.tsx`, `DataSettings/YuqueSettings.tsx`

### C. Telemetry, Cloud, Accounts & Privacy Leaks Physically Gutted
- **Sentry (Main & Renderer)**: `src/main/services/errorReporting/sentry.ts`, `ErrorReportingService.ts`, `src/renderer/services/sentry.ts` hollowed to zero-import no-ops (hardcoded Sentry DSN & preload injection removed).
- **Analytics**: `src/main/services/AnalyticsService.ts` hollowed to zero-import no-op (`@cherrystudio/analytics-client` removed).
- **Machine Code Fingerprinting**: `src/main/services/cherryCloud/machineCode.ts` returns `''` (never reads OS machine UUID).
- **Diagnostic Upload to CherryHQ**: `src/main/services/diagnostics/CherryDiagnosticUploadClient.ts` gutted (zero `net.fetch` uploads); `DoctorDialog.tsx` stripped down to local checks only.
- **Official Cherry Relay**: `src/main/services/remoteAccess/OfficialRelayAccessService.ts` gutted (never connects to `cherry-studio-relay.cherryai.com`).
- **Native Capture**: `src/main/services/screenshot/nativeCaptureBackend.ts` gutted (never loads `node-screenshots`).
- **CherryAI / CherryIN / Cherry Cloud**:
  - Stripped from `providerSettings.ts`, `useModelSelectorData.ts`, `useCherryCloudModelSelectorData.ts`, `CherryCloudModelSelector.tsx` (`CherryAI` / `Qwen 免费` completely eradicated from all Model Selectors).
  - Services gated in `CherryCloudService`, `CherryCloudNotificationService`, `CherryInModelSyncService`, `OfficialAnnouncementService`, `AppUpdaterService`, `MiniAppRuntimeService`, `QuickAssistantService`, `SelectionService`, `ScreenshotOverlayService`, `ScreenshotChatService`, `ComputerUseService`, `VoiceSessionService`, `McpRuntimeService`, `AgentJobsService`, `ChannelManager`, `BrowserSessionService`, `AutoBackupService` (skips `nutstore`), `TrayService`, `ShortcutService`.

### D. UX Customizations (KEEP)
- **Model Selector All-Models Scrollable View** (`DEBLOAT.ENABLE_MODEL_SELECTOR_ALL_VIEW` in `src/renderer/components/ModelSelector/ModelSelector.tsx`):
  - Defaults to showing **all** enabled providers' models in a single vertically scrollable virtual list with sticky provider headers (auto-scrolling to the selected model on open).
  - Prepends an **All (`Layers`)** icon to the left provider rail; clicking a provider filters to it, and clicking it again or clicking **All** returns to the full scrollable list.

### E. CI Workflows
- Replaced all 25 upstream `.github/workflows/*.yml` with `.github/workflows/build-win-x64.yml` (runs on free `windows-latest`, produces both `*-win-x64-setup.exe` and `*-win-x64-portable.exe`).

---

## 2. Explicitly Preserved Features (MUST KEEP)

- **Local Agents CLI / Model-Switching Reverse Proxy (智能体服务换模型 / 反代)**:
  - `/settings/local-agents` (`code_tools` in sidebar/launchpad, `core.code-cli`, `core.local-agent`)
  - `/app/code` → redirects to `/settings/local-agents`
  - `/settings/api-gateway` and `/app/api-gateway` (`ApiGatewayService`, `CodeCliService`, `LocalAgent*Service`)
  - `resources/code-cli-skills/`
- **Core Chat & Productivity**:
  - Chat Assistants (`/app/chat`), user's own custom Prompts (`/settings/prompts`), Translate, Paintings, Knowledge Base, Files, Usage stats
  - Standard WebDAV, S3, Local Backup, Obsidian / Notion / Joplin / Siyuan / Markdown / Word export
  - Non-ad notifications (`system` and `usage` categories in Notification Center)
  - SQLite DB schemas & Drizzle migrations (`src/main/data/db/schemas/*`, `migrations/sqlite-drizzle/*`) kept intact for 100% database/backup compatibility

---

## 3. Upstream Update Runbook (基线 Diff 挑拣移植流程)

When a new upstream version (e.g. `v2.3.0`) is released on `CherryHQ/cherry-studio`:

```bash
# 1. Add upstream remote once (if not present)
git remote add upstream https://github.com/CherryHQ/cherry-studio.git

# 2. Fetch upstream WITHOUT merging
git fetch upstream main --tags

# 3. Inspect what changed since our UPSTREAM_BASE (currently ccf4f888f)
git log ccf4f888f..upstream/main --oneline
git diff ccf4f888f..upstream/main --stat
```

### Selective Porting Rules
1. **Ignore** all upstream commits/hunks touching any module listed in Section 1 (WorkAgent, MCP, Skills, Plugins, CherryCloud, CherryIN, Voice, MiniApps, Notes, Marketplace, QuickAssistant, Selection, Screenshot, ComputerUse, Browser, Yuque, Nutstore, Sentry, Analytics, Official Relay, CI workflows).
2. **Port** only desirable upstream changes (e.g. new model providers in `packages/provider-registry` / `packages/aiCore`, chat UX fixes, Electron/security updates, API Gateway / Local Agents CLI improvements, DB migrations) cleanly onto our `main`.
3. **Update `UPSTREAM_BASE`** at the top of `DEBLOAT.md` to the new upstream commit hash.
4. **Push to `origin main`** and verify `.github/workflows/build-win-x64.yml` passes `pnpm run build` (full `typecheck` + `electron-vite build`) and packages both `.exe` artifacts.
