# Claude Code project configuration: files, settings and practice

Researched 2026-12-16 from first-party pages downloaded that day (raw page copies are not included). Current release in the CHANGELOG: 2.1.351 ([CHANGELOG][cl]). Each line cites its page through a reference link; the link list is at the end. Recommendations are for a solo developer on native Windows who runs in auto mode, and are tagged `[doc]` (the page says so) or `[judgement]` (my call).

---

## 1. File tree

### 1.1 Project files

| Path | Purpose | Written by | Commit? | When it loads | Context cost | Source |
| :- | :- | :- | :- | :- | :- | :- |
| `CLAUDE.md` or `.claude/CLAUDE.md` | Project instructions | You, or `/init` | Commit | Session start; files above the cwd load top-down at launch | Every request, in full | [memory][mem], [claude-directory][cd], [features-overview][fo] |
| `<subdir>/CLAUDE.md` | Instructions for one area | You | Commit | On demand, when Claude reads files in that directory | Only after it loads | [memory][mem] |
| `CLAUDE.local.md` | Personal project instructions | You (create by hand) | Gitignore | Session start, after `CLAUDE.md` | Every request | [memory][mem], [claude-directory][cd] |
| `AGENTS.md` | Instructions shared with other agents | You | Commit | Read only when no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` exists at or above the cwd (v2.1.277+); on Windows import it with `@AGENTS.md` rather than a symlink | Every request | [memory][mem] |
| `.claude/rules/*.md` (recursive) | Topic rules | You | Commit | No `paths:` → session start; with `paths:` → when Read/Write/Edit touches a matching file | Unscoped: every request; scoped: after load | [memory][mem], [claude-directory][cd] |
| `.claude/settings.json` | Shared settings | You, `/permissions`, `claude mcp`, `/plugin` | Commit | Session start; most keys hot-reload, `model` and `effortLevel` read once | None (not sent to the model) | [settings][set], [claude-directory][cd] |
| `.claude/settings.local.json` | Personal project settings; "don't ask again" rules, `/config` output style, `/skills` overrides | Claude Code and you | Gitignore (gitignored when Claude Code saves to it) | Session start | None | [claude-directory][cd], [permissions][perm], [output-styles][os], [skills][sk] |
| `.mcp.json` (repo root) | Project-scoped MCP servers | `claude mcp add --scope project`, or you | Commit | Session start after per-server approval; tool schemas deferred through tool search | Tool names and server instructions only | [mcp][mcp], [claude-directory][cd] |
| `.worktreeinclude` | Gitignored files to copy into new worktrees (gitignore syntax; only files both matched and gitignored) | You | Commit | On `--worktree`, `EnterWorktree`, or subagent `isolation: worktree` | None | [claude-directory][cd], [worktrees][wt] |
| `.claude/skills/<name>/SKILL.md` (+ supporting files) | Skills: procedures and `/name` commands | You | Commit | Name + description listed at start; body loads when invoked; nested skill folders load when files there are touched | Description in the skill listing (≈1% of context window budget) unless `disable-model-invocation: true` | [skills][sk], [features-overview][fo] |
| `.claude/commands/*.md` | Legacy single-file commands; prefer skills | You | Commit | As skills | As skills | [claude-directory][cd] |
| `.claude/agents/**/*.md` | Subagents (scanned recursively; walked up to repo root) | You, or Claude | Commit | Watched; edits apply within seconds, no restart | Description only, in the Agent tool listing | [sub-agents][sa] |
| `.claude/output-styles/*.md` | Custom output styles | You | Commit | Startup | The active style's text is sent with every request | [claude-directory][cd], [output-styles][os] |
| `.claude/workflows/*.js` | Saved workflow scripts, each runs as `/<name>`; project beats user on name clash | `/workflows` → `s`, or you | Commit | Startup, when workflows are on | Listing only | [workflows][wf], [claude-directory][cd] |
| `.claude/agent-memory/<agent>/MEMORY.md` | Memory for a subagent with `memory: project` | The subagent | Commit | First 200 lines / 25 KB injected into that subagent's prompt | That subagent only | [sub-agents][sa], [claude-directory][cd] |
| `.claude/agent-memory-local/<agent>/` | Memory for `memory: local` | The subagent | Gitignore | As above | That subagent only | [sub-agents][sa] |
| `.claude/worktrees/<name>/` | Worktrees Claude creates | Claude Code | Gitignore (docs: add `.claude/worktrees/` to `.gitignore`) | n/a | n/a | [worktrees][wt] |
| `.claude/loop.md` | Default prompt for bare `/loop`; beats `~/.claude/loop.md` | You | Commit | When `/loop` runs | Only then | [scheduled-tasks][st] |
| `.claude/scheduled_tasks.json` | Session scheduled tasks kept across sessions when feature-flag fetching is off; errors if it is a symlink | Claude Code | Gitignore [judgement] | On start | n/a | [scheduled-tasks][st] |
| `.claude/hooks/*` | NOT an official folder; docs only use it by convention for hook scripts | You | Commit | When a hook runs the script | None | [claude-directory][cd], [hooks][hk] |
| `.claude/plugins/` | NOT scanned: Claude Code doesn't read a project's `.claude/plugins/`; share plugins via `enabledPlugins` or `.claude/skills/` | — | — | — | — | [claude-directory][cd] |
| `.github/workflows/claude.yml` | GitHub Action workflow (copied from `anthropics/claude-code-action` examples) | You | Commit | On GitHub events; the Action reads `CLAUDE.md` every run | — | [github-actions][gha] |
| `.claude/launch.json` | Not mentioned in any code.claude.com page downloaded | — | — | — | — | (absence checked by grep of all 46 pages) |

Notes:
- Imports: `@path` resolves relative to the containing file, up to 4 hops; use forward slashes on Windows; imports in code spans/blocks are skipped; external imports ask for approval; imports don't reduce context cost ([memory][mem]).
- Block HTML comments in CLAUDE.md are stripped from context ([memory][mem]).
- Size limits: a CLAUDE.md over 4 MiB is skipped; `/status` warns at 40,000 characters per file on a 200K window ([memory][mem]). Skill/command/agent frontmatter over 64 KB stops the file loading (v2.1.340) ([CHANGELOG][cl]).
- The project-root CLAUDE.md is re-injected after `/compact`; CLAUDE.md is delivered as a user message after the system prompt ([memory][mem]).
- `.claude/settings.local.json` is normally stored at the repo root, but stays next to `.claude/settings.json` on Windows and in some other cases ([settings][set]); `permissions.md` says "don't ask again" rules save at the git repository root ([permissions][perm]). The two pages differ on Windows; not verified on a machine.
- Protected paths: writes to `.claude` (with exceptions such as `.claude/worktrees/` and `.claude/agent-memory/` Markdown), `.git`, `.vscode`, `.idea`, `.husky` and others are routed to the classifier in auto mode and are not pre-approved by allow rules ([permission-modes][pm]).

### 1.2 User-level counterparts (`~/.claude/` and `~/.claude.json`)

| Path | Purpose | Loads | Source |
| :- | :- | :- | :- |
| `~/.claude/CLAUDE.md` | Personal instructions, all projects | Session start | [memory][mem], [claude-directory][cd] |
| `~/.claude/rules/` | Personal rules; load before project rules | As project rules | [memory][mem] |
| `~/.claude/settings.json` | User settings; the only non-managed home for `autoMode` | Session start | [settings][set], [auto-mode-config][amc] |
| `~/.claude/skills/`, `commands/`, `agents/`, `output-styles/`, `workflows/` | Personal counterparts. Same-name precedence: a personal skill beats a project skill; a project subagent beats a personal one; a project output style and project workflow beat personal ones | As project versions | [features-overview][fo], [claude-directory][cd], [sub-agents][sa], [workflows][wf] |
| `~/.claude/agent-memory/<agent>/` | Subagent memory for `memory: user` | That subagent | [sub-agents][sa] |
| `~/.claude/projects/<project>/memory/MEMORY.md` + topic files | Auto memory; shared across a repo's worktrees; first 200 lines / 25 KB of `MEMORY.md` load, topic files on demand | Session start | [memory][mem] |
| `~/.claude/keybindings.json` | Key bindings (hot-reload) | — | [claude-directory][cd] |
| `~/.claude/themes/*.json` | Custom themes | — | [claude-directory][cd] |
| `~/.claude/loop.md` | Default `/loop` prompt (project file wins) | On `/loop` | [scheduled-tasks][st] |
| `~/.claude/plans/` | Default `plansDirectory` | — | [settings-reference][sref] |
| `~/.claude/plugins/` | Installed plugins; managed by `claude plugin`; `data/<id>/` holds `${CLAUDE_PLUGIN_DATA}` | — | [claude-directory][cd], [plugins manifest][pmr] |
| `~/.claude.json` | Trust decisions, local- and user-scope MCP servers, "Global config" keys | — | [claude-directory][cd], [mcp][mcp] |
| Managed policy `C:\Program Files\ClaudeCode\CLAUDE.md` (Windows) | Org instructions; can't be excluded | Session start | [memory][mem] |

With `CLAUDE_CONFIG_DIR` set, `~/.claude` instructions stop loading (breaking, v2.1.347); add `@~/.claude/CLAUDE.md` to that directory's CLAUDE.md to keep them ([CHANGELOG][cl]).

---

## 2. `settings.json`: every key

Source for every row: [settings-reference][sref] (index table, plus the per-key Scope/Type/Default lines). File rules ([settings][set]):
- Start the file with `"$schema": "https://json.schemastore.org/claude-code-settings.json"`; strict JSON, no comments.
- Precedence: managed > `--settings` > local > project > user. Arrays merge across scopes, except `fallbackModel`, `modelPicker`, `availableModels` and `modelSettings`.
- The shared file is read from the primary working directory only, not from parent directories.
- `permissions.allow`, `additionalDirectories`, `extraKnownMarketplaces` and most `env` wait for workspace trust; `deny` and `ask` apply at once.
- `/status` → "Setting sources" shows what loaded; `claude doctor` lists rejected entries. `/status` also lists ignored permission settings and hook matchers that never match (v2.1.327) ([CHANGELOG][cl]).

Scope column: keys tagged `Managed`, `User or managed`, `User`, or `Global config` are ignored in project files; `User, local, or managed` keys work in `.claude/settings.local.json` but not the committed file. `autoMode` in project or local settings is ignored by the classifier ([auto-mode-config][amc]). Types and defaults are shortened (…); the reference page has the full text.

Recommended starting `.claude/settings.json` for the target user [judgement, built from the `[doc]` rows below]:

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": ["Bash(npm run test *)", "Bash(npm run build)", "Bash(npm run lint *)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./.env.local)", "Read(./secrets/**)"]
  },
  "enabledPlugins": { "typescript-lsp@claude-plugins-official": true }
}
```
Swap the commands and LSP plugin for the project's stack. Keep `autoMode` and `"defaultMode": "auto"` in `~/.claude/settings.json` ([permission-modes][pm], [auto-mode-config][amc]). Leave out `sandbox` on native Windows ([settings-reference][sref]).

| Key | Type | Default | Scopes | What it does | Project recommendation |
| :- | :- | :- | :- | :- | :- |
| `advisorModel` | string, one of the aliases `"fable"`, `"opus"`, or `"sonnet"`, which… | unset, so the advisor is off | Any file | Pick which model answers when Claude asks the advisor tool | Leave unset [judgement] |
| `agent` | string, the name of a built-in or custom agent | unset | Any file | Start sessions as a named subagent with its prompt, tools, and model | Leave unset [judgement] |
| `agentPushNotifEnabled` | Boolean | unset, so Claude Code uses the value saved to your account,… | Any file | Let Claude send a push notification to your phone when it decides to | Leave unset [judgement] |
| `allowAllClaudeAiMcps` | Boolean [`true`; `false`] | `false`, so a deployed `managed-mcp.json` suppresses the cl… | Managed | Load the claude.ai connectors Claude Code fetches itself alongside a deployed `managed-mcp.json` | n/a: ignored outside managed settings [doc] |
| `allowClaudeInChromeWithManagedMcp` | Boolean [`true`; `false`] | `false`, so a deployed `managed-mcp.json` blocks Claude in… | Managed | Let the built-in Claude in Chrome server run alongside a deployed `managed-mcp.json` | n/a: ignored outside managed settings [doc] |
| `allowedAdminConsoleOrgUUIDs` | string, one UUID, or array of strings, several UUIDs | unset | Managed | List the Enterprise Admin Console organizations whose settings a machine accepts | n/a: ignored outside managed settings [doc] |
| `allowedChannelPlugins` | array of objects, each with `marketplace` and `plugin` strings. An en… | unset, so Claude Code uses the default Anthropic allowlist | Managed | Replace the default allowlist of channel plugins that can push messages | n/a: ignored outside managed settings [doc] |
| `allowedHttpHookUrls` | array of URL patterns, with `*` as a wildcard | unset, so any URL is allowed | Any file | Limit which URLs HTTP hooks can target | Leave unset [judgement] |
| `allowedMcpServers` | array of objects, each with exactly one key. Use `serverName`, a stri… | unset, so the [`deniedMcpServers`] setting and [other MCP r… | Any file | Allowlist which MCP servers users can add | Leave unset [judgement] |
| `allowedProviders` | array of strings, each one of: [`"anthropic"`; `"bedrock"`; `"vertex"… | unset, so any provider can be used | Managed | Limit which API providers a machine may use | n/a: ignored outside managed settings [doc] |
| `allowManagedHooksOnly` | Boolean [`true`; `false`] | unset, so hooks from every settings scope and plugin run | Managed | Run only the hooks your organization deploys | n/a: ignored outside managed settings [doc] |
| `allowManagedMcpServersOnly` | Boolean [`true`; `false`] | `false` | Managed | Make the managed MCP allowlist the only one that applies | n/a: ignored outside managed settings [doc] |
| `allowManagedPermissionRulesOnly` | Boolean [`true`; `false`] | unset, so Claude Code applies permission rules from user, p… | Managed | Make managed settings the only settings source of permission rules | n/a: ignored outside managed settings [doc] |
| `allowNestedModelAccessUnderForceLogin` | Boolean | unset | Managed | Allow `--nested-model-access` on a self-hosted runner host that restricts login | n/a: ignored outside managed settings [doc] |
| `alwaysThinkingEnabled` | Boolean [`true`; `false`] | unset, so thinking is on for models that support it | Any file | Turn extended thinking off for every session | Leave unset [judgement] |
| `apiKeyHelper` | string, a shell command line | unset, so Claude Code doesn't run a helper | Any file | Generate the API credential with your own command | Leave unset [judgement] |
| `askUserQuestionTimeout` | string, one of `"60s"`, `"5m"`, `"10m"`, or `"never"` | `"never"` | User or managed | Let an unanswered question auto-continue after idle time | n/a: ignored in project files [doc] |
| `appendPlugins` | array of `plugin-name@marketplace-name` strings | unset | User or managed | Run your organization's mods after every mod a user installs | n/a: ignored in project files [doc] |
| `attribution` | object with `commit` and `pr` strings and a `sessionUrl` Boolean, or… | unset, so Claude Code uses the standard attribution shown u… | Any file | Customize the attribution Claude Code adds to commits and pull requests | Leave default unless the repo has a commit-trailer policy [judgement] |
| `attribution.commit` | string | unset, so Claude Code adds `Co-Authored-By: <name> <noreply… | Any file | Change or hide the trailer Claude Code adds to commits | Leave unset [judgement] |
| `attribution.pr` | string | unset, so Claude Code adds `🤖 Generated with [Claude Code]` | Any file | Change or hide the attribution line in pull request descriptions | Leave unset [judgement] |
| `attribution.sessionUrl` | Boolean [`true`; `false`] | `true` | Any file | Omit the claude.ai session link from cloud and Remote Control commits | Leave unset [judgement] |
| `attributionProject` | string, a Project UUID or a Project ID, or a billing group on a Claud… | unset, so your usage is reported under your organization's… | Any file | Name the claude.ai Project your usage is reported under | Leave unset [judgement] |
| `attributionProjectPolicy` | object with one field: [`default`] | none | Managed | Set your organization's default Project for usage reports | n/a: ignored outside managed settings [doc] |
| `autoCompactEnabled` | Boolean [`true`; `false`] | `true` | Any file | Turn automatic compaction off or on | Leave unset [judgement] |
| `autoCompactWindow` | number of tokens, at least `100000`. Claude Code caps the value at yo… | unset, so Claude Code picks a [window tuned for your model] | Any file | Set how full the context gets before Claude Code compacts | Unset [judgement] |
| `autoConnectIde` | Boolean [`true`; `false`] | `false` | Global config | Connect to a running VS Code or JetBrains IDE automatically from an external terminal | n/a: lives in `~/.claude.json` [doc] |
| `autoContinueAtUsageLimit` | Boolean [`true`; `false`] | `true` | User or managed | Wait in the open session and continue the task automatically after a claude.ai usage limit resets | n/a: ignored in project files [doc] |
| `autoInstallIdeExtension` | Boolean [`true`; `false`] | `true` | Global config | Let `/ide` install the IDE extension from an external terminal | n/a: lives in `~/.claude.json` [doc] |
| `autoMemoryDirectory` | string, an absolute or `~/`-prefixed directory path | unset, so Claude Code uses `~/.claude/projects/<project>/me… | Any file | Store auto memory in a directory you choose | Unset in the project; pin it in user settings if wanted [judgement] |
| `autoMemoryEnabled` | Boolean [`true`; `false`] | `true` | Any file | Turn auto memory off or on | Leave default (on) [judgement] |
| `autoMode` | object with `environment`, `allow`, `soft_deny`, and `hard_deny` arra… | unset, so the classifier uses only its built-in rules | User or managed | Add your own allow and deny rules to the auto mode classifier | n/a: ignored in project files [doc] |
| `autoMode.classifyAllShell` | Boolean [`true`; `false`] | `false` | User or managed | Send every shell command through the auto mode classifier, even ones a narrow allow rule matches | n/a: ignored in project files [doc] |
| `autoScrollEnabled` | Boolean [`true`; `false`] | `true` | Any file | Follow new output to the bottom in fullscreen rendering | Leave unset [judgement] |
| `autoUpdatesChannel` | string, one of: [`"latest"`; `"stable"`] | unset, so Claude Code follows `"latest"` | Any file | Follow the stable release channel instead of latest | Leave unset [judgement] |
| `availableModels` | array of model aliases or IDs | unset, so every model is available | Any file | Restrict which models people can pick | Leave unset [judgement] |
| `availableModelsMatch` | string, one of: [`"prefix"`; `"exact"`] | `"prefix"` | Managed | Make each `availableModels` model ID entry permit only the version it names | n/a: ignored outside managed settings [doc] |
| `awaySummaryEnabled` | Boolean [`true`; `false`] | unset, so the recap is on | Any file | Turn off the session recap shown when you come back to the terminal | Leave unset [judgement] |
| `awsAuthRefresh` | string, a shell command line | unset, so Claude Code doesn't refresh AWS credentials for y… | Any file | Refresh expired Bedrock credentials in `.aws` with your own command | Leave unset [judgement] |
| `awsCredentialExport` | string, a shell command line | unset, so Claude Code uses the ambient AWS credential chain | Any file | Supply Bedrock credentials as JSON from your own command | Leave unset [judgement] |
| `axScreenReader` | Boolean [`true`; `false`] | unset, so screen-reader mode is off | User or managed | Render screen-reader friendly output | n/a: ignored in project files [doc] |
| `bashEditDiffEnabled` | Boolean | unset, so Claude Code records changes in auto mode and `byp… | User or managed | Record the files that changed while a Bash command ran in every permission mode | n/a: ignored in project files [doc] |
| `bashOutputMaxChars` | number of characters, a positive integer. Claude Code clamps the valu… | unset, so Claude receives up to 30,000 characters inline | Any file | Set how much of a successful command's output Claude receives inline | Leave unset [judgement] |
| `blockedMarketplaces` | array of marketplace source objects, in the same forms as [`strictKno… | unset, so no marketplace is blocked | Managed | Block plugin marketplace sources for your organization | n/a: ignored outside managed settings [doc] |
| `browserExternalPageTools` | string, `"disabled"`; the desktop app also accepts `"disable"`, in ei… | unset, so Claude's tools work on external pages | Managed | Keep Claude's tools off external pages in the desktop Browser pane | n/a: ignored outside managed settings [doc] |
| `channelsEnabled` | Boolean [`true`; `false`] | unset; channels are blocked on Team and Enterprise plans an… | Managed | Allow channels for your organization | n/a: ignored outside managed settings [doc] |
| `claudeInChromeDefaultEnabled` | Boolean [`true`; `false`] | unset, so Chrome integration is off and Claude Code can sti… | Global config | Turn on Chrome integration when a session starts, in the interactive CLI and the VS Code extension | n/a: lives in `~/.claude.json` [doc] |
| `claudeMd` | string, the text of a CLAUDE.md file; write it as you would the file,… | unset | Managed | Inject organization-wide CLAUDE.md instructions from managed settings | n/a: ignored outside managed settings [doc] |
| `claudeMdExcludes` | array of strings, each a glob pattern or absolute path | unset, so Claude Code loads every CLAUDE.md it finds | Any file | Skip specific CLAUDE.md files when memory loads | In `.claude/settings.local.json` for monorepos with unrelated CLAUDE.md files [doc: large-codebases.md] |
| `cleanupPeriodDays` | number of days, a whole number, minimum `1` | `30` | Any file | Choose how many days Claude Code keeps transcripts before deleting them | User-level choice; unset in project [judgement] |
| `companyAnnouncements` | array of strings | unset, so no announcement shows | Any file | Show your organization's announcements at startup | Leave unset [judgement] |
| `copyFullResponse` | Boolean [`true`; `false`] | `false` | Global config | Make `/copy` copy the full response without showing the picker | n/a: lives in `~/.claude.json` [doc] |
| `copyOnSelect` | Boolean [`true`; `false`] | `true` | Global config | Turn off automatic copying of text you select with the mouse in fullscreen rendering and agent view | n/a: lives in `~/.claude.json` [doc] |
| `crossSessionInbound` | string, one of: [`"accept"`; `"hold"`; `"refuse"`] | unset, so Claude Code [decides per message] | Any file | Choose whether Claude Code delivers messages from your other sessions, shows a notice without delivering them, or refuses them | Leave unset [judgement] |
| `customHeadersHelper` | string, an absolute executable path or a shell command line | unset | User or managed | Generate rotating HTTP headers for a gateway with your own command | n/a: ignored in project files [doc] |
| `defaultShell` | string, one of: [`"bash"`; `"powershell"`] | `"bash"`, or `"powershell"` on Windows when Bash isn't avai… | Any file | Choose whether Bash or PowerShell runs the shell commands you type with the `!` prefix | Unset: defaults to bash, or PowerShell on Windows without Git Bash [doc] [judgement] |
| `defaultToAgentsView` | Boolean [`true`; `false`] | `false` | Global config | Open agent view instead of a new conversation when you run `claude` with no arguments | n/a: lives in `~/.claude.json` [doc] |
| `deniedMcpServers` | array of objects, each with exactly [one key]: `serverName`, `serverC… | unset, so no server is blocked; an empty array also blocks… | Any file | Block specific MCP servers by URL, command, or name | Leave unset [judgement] |
| `deniedModels` | array of model aliases or IDs [A family alias such as `"opus"` blocks… | unset, so no model is blocked | Managed | Block specific models, even ones `availableModels` permits | n/a: ignored outside managed settings [doc] |
| `desktopMcpServersListScope` | string [`"code"`; `"all"`; `"off"`] | unset, which counts as `"code"` | Managed | Choose where the managed MCP lists apply to servers added in the desktop app | n/a: ignored outside managed settings [doc] |
| `desktopSessionCleanupPeriodDays` | number of days, a whole number, minimum `0` | `0`, which sets no age limit | User or managed | Set an age limit in days for Claude Desktop and Cowork transcripts | n/a: ignored in project files [doc] |
| `dialogExpiry` | string, one of `"60s"`, `"5m"`, `"10m"`, or `"never"`, which disables… | `"5m"` | User or managed | Set how long Claude Code waits for Remote Control or an SDK host to answer a forwarded dialog before it cancels the dialog | n/a: ignored in project files [doc] |
| `diffTool` | string, one of: [`"auto"`; `"terminal"`] | `"auto"` | Global config | Choose whether Claude's proposed file changes open in the VS Code or JetBrains diff viewer or stay in the terminal | n/a: lives in `~/.claude.json` [doc] |
| `disableAgentView` | Boolean [`true`; `false`] | unset, so agent view is available | Any file | Turn off background agents and agent view | Leave unset [judgement] |
| `disableAllHooks` | Boolean [`true`; `false`] | unset, so hooks run | Any file | Turn off hooks, a custom status line, and a custom `@` file suggestion command at once | Never commit `true` [judgement] |
| `disableArtifact` | Boolean [`true`; `false`] | unset, so the tool follows your account's [availability] | Any file | Deprecated; use `enableArtifact` to turn the Artifact tool off | Leave unset [judgement] |
| `disableAutoMode` | the string `"disable"` | unset | Any file | Remove auto mode from the permission mode cycle | Unset (keeps auto mode available) [judgement] |
| `disableBrowserExternalNavigation` | Boolean; only the JSON Boolean `true` takes effect [`true`; `false`] | unset, so external browsing is on | Managed | Limit the desktop Browser pane to localhost for people and Claude | n/a: ignored outside managed settings [doc] |
| `disableBundledSkills` | Boolean [`true`; `false`] | unset, so bundled skills load | Any file | Turn off the skills and workflows included with Claude Code | Leave unset [judgement] |
| `disableClaudeAiConnectors` | Boolean [`true`; `false`] | `false`, so Claude Code fetches your connectors | Any file | Turn off claude.ai connectors so Claude Code doesn't fetch them | Leave unset [judgement] |
| `disableCommandPluginSources` | Boolean [`true`; `false`] | unset, so Claude Code follows [`allowManagedHooksOnly`]: an… | Managed | Block plugins that install by running a marketplace-declared command | n/a: ignored outside managed settings [doc] |
| `disableDeepLinkRegistration` | the string `"disable"` | unset, so Claude Code registers the handler | Any file | Stop Claude Code from registering the `claude-cli://` handler | Leave unset [judgement] |
| `disableDesktopLocalSessions` | Boolean. Use the JSON Boolean `true`. [`true`; `false`] | unset, so local sessions are available | Managed | Turn off Desktop Code sessions that run on the device, leaving SSH to other hosts and cloud | n/a: ignored outside managed settings [doc] |
| `disableDirectMcpSkills` | Boolean [`true`; `false`; `false` on a cloud provider] | unset. These skills are off on cloud providers and for Team… | Managed | Turn skills from MCP servers other than connectors on or off for your organization | n/a: ignored outside managed settings [doc] |
| `disabledMcpjsonServers` | array of strings, the server names as they appear in `.mcp.json` | unset | Any file | Reject specific servers from a project's `.mcp.json` | Use to block a `.mcp.json` server in every mode [doc: mcp.md] |
| `disableMobileSimulatorTools` | Boolean; only the JSON Boolean `true` takes effect [`true`; `false`] | unset, so Claude's simulator tools follow each person's set… | Managed | Block Claude's tools in the desktop iOS Simulator pane | n/a: ignored outside managed settings [doc] |
| `disableRemoteControl` | Boolean [`true`; `false`] | `false` | Any file | Turn off Remote Control everywhere it can start | Leave unset [judgement] |
| `disableRemotePreviewScripts` | Boolean; only the JSON Boolean `true` takes effect [`true`; `false`] | unset, so the key has no effect | Managed | Turn off scripts in HTML files that people open in the desktop app's SSH and WSL sessions | n/a: ignored outside managed settings [doc] |
| `disableSideloadFlags` | Boolean [`true`; `false`] | `false` | Managed | Reject the CLI flags that sideload plugins, subagents, and MCP servers | n/a: ignored outside managed settings [doc] |
| `disableSkillShellExecution` | Boolean [`true`; `false`] | unset, so inline shell can run | Any file | Stop skills and custom commands from running inline shell | Leave unset [judgement] |
| `disableWindowsBashCommandSplit` | Boolean [`true`; `false`] | `false` | Managed | On Windows, stop Claude Code from splitting a long Bash command into multiple arguments | n/a: ignored outside managed settings [doc] |
| `disableWorkflows` | Boolean [`true`; `false`] | `false` | Any file | Turn dynamic workflows off for everyone; use `enableWorkflows` for yourself | Leave unset [judgement] |
| `editorMode` | string, one of: [`"normal"`; `"vim"`] | `"normal"` | Any file | Use vim key bindings in the input prompt | Leave unset [judgement] |
| `effortLevel` | string, one of: [`"low"`; `"medium"`; `"high"`; `"xhigh"`] | unset | Any file | Set a default effort level for models without a saved level of their own | Unset unless the project needs one; honored from project settings for 5.5-generation models where user settings are ignored [doc] |
| `emojiCompletionEnabled` | Boolean [`true`; `false`] | `true` | Any file | Turn off `:shortcode:` emoji suggestions and replacement in the prompt input | Leave unset [judgement] |
| `enableAllProjectMcpServers` | Boolean [`true`; `false`] | unset, so interactive terminal sessions ask the same way | Any file | Approve every server in project `.mcp.json` files without a prompt | Don't commit; ignored in an untrusted folder anyway [doc: mcp.md]. Approve servers per name instead [judgement] |
| `enableArtifact` | Boolean [`false`; `true`] | unset, so the tool follows your account's [availability] | Any file | Turn the Artifact tool off with a `false` in any file; no file can turn it back on | Leave unset [judgement] |
| `enabledMcpjsonServers` | array of strings, the server names as they appear in `.mcp.json` | unset | Any file | Approve specific servers from a project's `.mcp.json` | Put in `.claude/settings.local.json`, not the committed file [doc: mcp.md — committed value ignored when untrusted] [judgement] |
| `enabledPlugins` | object mapping `plugin-name@marketplace-name` to a Boolean | unset | Any file | Turn individual plugins on or off per scope | The language's code-intelligence plugin, e.g. `{"typescript-lsp@claude-plugins-official": true}` [doc: large-codebases.md] |
| `enableWorkflows` | Boolean [`true`; `false`] | unset, so workflows are on unless you're on the Pro plan, w… | Any file | Turn dynamic workflows on or off against your plan's default | Leave unset [judgement] |
| `enforceAnthropicSignIn` | Boolean | unset | Managed | Require a claude.ai login on Anthropic's API, or an Enterprise Admin Console sign-in | n/a: ignored outside managed settings [doc] |
| `enforceAvailableModels` | Boolean [`true`; `false`] | `false` | Any file | Keep the `/model` Default choice inside your `availableModels` allowlist | Leave unset [judgement] |
| `env` | object mapping variable names to string values | unset | Any file | Set environment variables for every session and its subprocesses | Only non-secret, project-wide variables; this file is committed [judgement]. Most `env` waits for trust [doc: settings.md] |
| `externalEditorContext` | Boolean [`true`; `false`] | `false` | Global config | Show Claude's last response as comments when you press Ctrl+G to edit | n/a: lives in `~/.claude.json` [doc] |
| `extraKnownMarketplaces` | object mapping a marketplace name to an object with a `source` object… | unset | Any file | Register marketplaces for a repository or an organization | Only if the project needs a non-official marketplace [judgement]; waits for trust [doc: settings.md] |
| `fallbackModel` | array of model aliases or IDs; `"default"` expands to the default mod… | unset, so a failed request isn't retried on another model | Any file | Name backup models for when the primary is overloaded | Leave unset [judgement] |
| `fastMode` | Boolean [`true`; `false`] | unset, so fast mode is off | Any file | Turn fast mode on for sessions where it's available | Leave unset [judgement] |
| `fastModePerSessionOptIn` | Boolean [`true`; `false`] | `false` | Any file | Require people to turn fast mode on each session | Leave unset [judgement] |
| `feedbackDrafts` | string, one of `"notify"`, `"quiet"`, or `"off"` [`"notify"`; `"quiet… | `"notify"` | User or managed | Control whether Claude queues feedback drafts for you to review | n/a: ignored in project files [doc] |
| `feedbackSurveyRate` | number between `0` and `1` | unset, so Claude Code uses the rate Anthropic sets remotely… | Any file | Change how often the session quality survey appears | Leave unset [judgement] |
| `fileCheckpointingEnabled` | Boolean [`true`; `false`] | `true` | Any file | Turn off or on the file snapshots that `/rewind` restores | Leave default [judgement] |
| `fileSuggestion` | object with `type`, always `"command"`, and `command`, the shell comm… | unset, so Claude Code uses the built-in file suggestion | Any file | Supply `@` file autocomplete from your own command | Leave unset [judgement] |
| `footerLinksRegexes` | array of objects, each with `type` set to `"regex"`, a `pattern` rege… | unset, so no badges render | User or managed | Make issue or review IDs in output into clickable links below the input box | n/a: ignored in project files [doc] |
| `forceLoginGatewayUrl` | string, a full URL including the scheme | unset, so the Cloud gateway screen shows an error telling p… | User or managed | Set the gateway URL the login screen connects to | n/a: ignored in project files [doc] |
| `forceLoginMethod` | string, one of: [`"claudeai"`; `"console"`; `"gateway"`] | unset, so people pick a login method | Any file | Restrict login to claude.ai, Claude Console, or a cloud gateway | Leave unset [judgement] |
| `forceLoginOrgUUID` | string, one UUID, or array of strings, several UUIDs | unset, so any organization can log in | Any file | Pin claude.ai logins to your organization; only managed settings enforce it | Leave unset [judgement] |
| `forceRemoteSettingsRefresh` | Boolean [`true`; `false`] | `false` | Managed | Block startup until server-managed settings are freshly fetched | n/a: ignored outside managed settings [doc] |
| `gatewayInternalNetworks` | array of strings, at most four IPv4 CIDR blocks, each `/8` to `/32`,… | unset, so `/login` accepts only gateways on private address… | Managed | Let `/login` reach a cloud gateway on public IPv4 space your organization uses internally | n/a: ignored outside managed settings [doc] |
| `gcpAuthRefresh` | string, a shell command line | unset, so you refresh the credentials yourself | Any file | Refresh Google Cloud credentials with your own command | Leave unset [judgement] |
| `hooks` | object keyed by [hook event]; each value is an array of `{ "matcher",… | unset, so no hooks run | Any file | Run your own commands as hooks at points in Claude Code's lifecycle | Project-specific checks only, e.g. a formatter on `PostToolUse` or a test gate on `Stop`; on Windows use `"shell": "powershell"` and `$env:CLAUDE_PROJECT_DIR` [doc: hooks.md] [judgement on which hooks] |
| `httpHookAllowedEnvVars` | array of environment variable names | unset, so each hook's own `allowedEnvVars` list applies | Any file | Limit which env vars HTTP hooks can put in headers | Leave unset [judgement] |
| `idleCompaction` | Boolean [`true`; `false`] | `true` | Any file | Stop Claude Code from compacting a long conversation that you've stepped away from | Leave unset [judgement] |
| `includeCoAuthoredBy` | Boolean [`true`; `false`] | `true` | Any file | Deprecated; use `attribution` to hide or change commit and PR attribution | Leave unset [judgement] |
| `includeGitInstructions` | Boolean [`true`; `false`] | `true` | Any file | Remove the built-in commit and PR instructions from Claude's context | Leave default `true` [judgement] |
| `inferenceIdpOidc` | object | unset, so developers authenticate with a [gateway credentia… | Managed | Have developers sign in to your LLM gateway with their company accounts | n/a: ignored outside managed settings [doc] |
| `inputNeededNotifEnabled` | Boolean | unset | Any file | Get a push notification when Claude is waiting on you | Leave unset [judgement] |
| `isolatePeerMachines` | Boolean [`true`; `false`] | unset, so cross-machine messages don't prompt | Any file | Ask you before Claude messages one of your sessions on another machine | Leave unset [judgement] |
| `keybindingFlavor` | string, `"classic"` or `"readline"` | unset | Any file | Deprecated and has no effect; the word-editing shortcuts always follow readline conventions | Leave unset [judgement] |
| `language` | string, any language name, such as `"japanese"`, `"spanish"`, or `"fr… | unset; session titles then match the language of your conve… | Any file | Have Claude respond in a language other than English | User-level choice [judgement] |
| `leftArrowOpensAgents` | Boolean [`true`; `false`] | `true` | Global config | Turn off the `←` shortcut that backgrounds the session and opens agent view | n/a: lives in `~/.claude.json` [doc] |
| `managedMcpServers` | object keyed by server name. Each entry has the `.mcp.json` shape for… | unset, so managed settings provide no servers | Managed | Provide remote MCP servers to every user alongside the ones they add | n/a: ignored outside managed settings [doc] |
| `managedSourcesBehavior` | string, one of: [`"first-wins"`; `"merge"`] | `"first-wins"` | Managed | Compose every managed source you deploy instead of using the highest-priority one alone | n/a: ignored outside managed settings [doc] |
| `maxEffortLevel` | string, one of `"low"`, `"medium"`, `"high"`, `"xhigh"`, or `"max"`.… | unset, so no cap applies | Any file | Cap the effort level for every model or per model, on every provider | Leave unset [judgement] |
| `maxProseWidth` | number of terminal columns, a whole number, minimum `40`. Claude Code… | unset, so prose wraps at the terminal edge | Any file | Cap how wide the prose in Claude's responses runs in a wide terminal | Leave unset [judgement] |
| `minimumVersion` | string, a version number such as `"2.1.323"`; a value that isn't a va… | unset, so updates can install any version the channel offers | Any file | Keep auto-updates from installing anything below a version | Unset for solo work [judgement] |
| `model` | string, a model alias or full model ID | unset, so Claude Code uses your account's default model | Any file | Change the model Claude Code starts with | Unset; let the user choose [judgement] |
| `modelOverrides` | object mapping model ID to provider model ID | unset | Any file | Map model IDs to your provider's IDs, such as Bedrock ARNs | Leave unset [judgement] |
| `modelPicker` | object with an `options` array of rows and an optional `replaceBuiltI… | unset, so the picker shows the built-in lineup | User or managed | Choose which models the `/model` picker lists, in your own order and with your own labels | n/a: ignored in project files [doc] |
| `modelPricing` | object with an optional `multiplier` and an optional `overrides` map | unset, so Claude Code reports list price unless a host appl… | Managed | Report spend at your organization's contracted rates instead of list price | n/a: ignored outside managed settings [doc] |
| `modelSettings` | object mapping a model name to an object with any of these fields: [`… | unset | Any file | Keep a saved effort level or auto-compact window per model, or cap one model's effort | Leave unset [judgement] |
| `otelHeadersHelper` | string, an executable path or a shell command line | unset | Any file | Generate rotating OpenTelemetry headers with your own command | Leave unset [judgement] |
| `outputStyle` | string, the name of a [built-in] or [custom] output style | unset, so Claude Code uses the default style | Any file | Change Claude's role, tone, and output format with an output style | Unset in the committed file; `/config` and `/output-style` write it to `.claude/settings.local.json` [doc: output-styles.md] |
| `parentSettingsBehavior` | string, one of: [`"first-wins"`; `"merge"`] | `"first-wins"` | Managed | Apply or drop restrictions an SDK or IDE host passes when you deploy managed settings | n/a: ignored outside managed settings [doc] |
| `permissionExplainerEnabled` | Boolean | `true` | Global config | Removed in v2.1.257, together with the `Ctrl+E` command explanation on shell permission prompts | n/a: lives in `~/.claude.json` [doc] |
| `permissions` | object with `allow`, `ask`, `deny`, `additionalDirectories`, `blockRe… | unset | Any file | Set allow, ask, and deny rules and the default permission mode | Object holding the `permissions.*` keys below [doc] |
| `permissions.additionalDirectories` | array of directory paths | unset | Any file | Give Claude file access to directories outside the current one | Unset; it grants file access, not CLAUDE.md loading [doc: permissions.md] [judgement] |
| `permissions.allow` | array of permission rule strings | unset | Any file | Approve listed tool uses without a prompt | The project's own test/build/lint commands, e.g. `["Bash(npm run test *)", "Bash(npm run build)"]`; applies only after workspace trust [doc: permissions.md]; keep the list narrow [judgement] |
| `permissions.ask` | array of permission rule strings | unset | Any file | Prompt before listed tool uses | `["Bash(git push *)"]` or other outward actions the project has [judgement] |
| `permissions.blockReadsOutsideWorkingDirectories` | Boolean [`true`; `false`] | unset, so reads outside the working directories follow your… | Any file | Make the file tools refuse reads outside the working directories in every permission mode | Unset for solo work; set `true` only if the repo must stay sealed [judgement] |
| `permissions.blockWritesOutsideWorkingDirectories` | Boolean [`true`; `false`] | unset, so writes outside the working directories follow you… | Any file | Make the `Write`, `Edit`, and `NotebookEdit` tools refuse paths outside the working directories in every permission mode, apart from some of Claude Code's own… | Unset for solo work [judgement]; docs recommend it over relying on a file-tool `(*)` allow rule [doc: permissions.md] |
| `permissions.defaultMode` | string, one of: [`"default"`; `"acceptEdits"`; `"plan"`; `"auto"`; `"… | unset | Any file | Set the default permission mode for new sessions | Leave unset in the project: `auto` and `bypassPermissions` are ignored in project and local files [doc: permission-modes.md]; set `auto` in `~/.claude/settings.json` if wanted [doc] |
| `permissions.deny` | array of permission rule strings | unset | Any file | Block listed tool uses, including reads of files that hold secrets | `["Read(./.env)", "Read(./.env.local)", "Read(./secrets/**)"]`, plus build output such as `Read(./**/dist/**/*)` in large repos [doc: best-practices.md, large-codebases.md] |
| `permissions.denyInsteadOfPrompting` | Boolean [`true`; `false`] | unset, so a call that needs approval prompts you | User or managed | Deny tool calls that would wait on a permission prompt, so a session nobody is watching keeps working | n/a: ignored in project files [doc] |
| `permissions.disableBypassPermissionsMode` | the string `"disable"` | unset | Any file | Prevent anyone from entering bypassPermissions mode | Unset [judgement] |
| `plansDirectory` | string, a path relative to the project root | unset, so Claude Code uses `~/.claude/plans` | Any file | Choose where plan mode writes plan files | Unset [judgement] |
| `pluginConfigs` | object mapping a plugin ID to an object with an `options` field, mapp… | unset | User or managed | Store the answers you gave a plugin's configuration dialog | n/a: ignored in project files [doc] |
| `pluginSuggestionMarketplaces` | array of marketplace names | unset, so no marketplace-declared suggestions surface | Managed | Choose which marketplaces can surface plugin install suggestions in `/plugin` | n/a: ignored outside managed settings [doc] |
| `pluginTrustMessage` | string | unset, so Claude Code shows the standard warning alone | Managed | Add your own text to the plugin trust warning | n/a: ignored outside managed settings [doc] |
| `policyHelper` | object with `path`, `timeoutMs`, and `refreshIntervalMs` | unset, so no helper runs | Managed | Run an executable that computes managed settings at startup | n/a: ignored outside managed settings [doc] |
| `policyHelper.path` | string, an absolute path in normalized form, without `.` or `..` segm… | none; required when `policyHelper` is set | Managed | Name the helper executable Claude Code runs | n/a: ignored outside managed settings [doc] |
| `policyHelper.refreshIntervalMs` | integer, milliseconds: `0` to disable refresh, otherwise at least `60… | unset, so Claude Code runs the helper once at startup | Managed | Re-run the helper in the background on an interval | n/a: ignored outside managed settings [doc] |
| `policyHelper.timeoutMs` | integer, milliseconds, minimum `1000` | `10000` | Managed | Set how long Claude Code waits for the helper | n/a: ignored outside managed settings [doc] |
| `precomputeCompactionEnabled` | Boolean [`true`; `false`] | unset, so precompute compaction is on for Pro, Max, Ultra,… | Any file | Stop Claude Code from writing the compaction summary in the background before your context fills up | Leave unset [judgement] |
| `preferredNotifChannel` | string, one of: [`"auto"`; `"terminal_bell"`; `"iterm2"`; `"iterm2_wi… | `"auto"` | Any file | Choose a terminal bell or desktop notification for task completion | Leave unset [judgement] |
| `prefersReducedMotion` | Boolean [`true`; `false`] | `false` | Any file | Reduce or turn off spinner, shimmer, and flash animations | Leave unset [judgement] |
| `prependPlugins` | array of `plugin-name@marketplace-name` strings | unset | User or managed | Run your organization's mods before every mod a user installs | n/a: ignored in project files [doc] |
| `processWrapper` | string, the launcher command as an argv prefix, such as an absolute p… | unset, so background processes start unwrapped | User or managed | Run Claude Code's background processes through a corporate launcher on macOS and Linux | n/a: ignored in project files [doc] |
| `promptCacheTtl` | string, one of: [`"5m"`; `"1h"`] | unset, so each main-conversation request gets [its default… | Any file | Choose the prompt cache lifetime for the main conversation | Leave unset [judgement] |
| `promptSuggestionEnabled` | Boolean [`true`; `false`] | `true` | Any file | Hide the grayed-out prompt suggestions in the input box | Leave unset [judgement] |
| `prStatusFooterEnabled` | Boolean [`true`; `false`] | `true` | Global config | Turn off the prompt footer's PR review status badge and the pull request check behind it | n/a: lives in `~/.claude.json` [doc] |
| `prUrlTemplate` | string, a URL template using any of the five placeholders | unset | Any file | Point PR links at an internal code-review tool instead of github.com | Leave unset [judgement] |
| `remote.defaultEnvironmentId` | string, an environment ID such as `env_...` or `ccpool_...` | unset, so Claude Code uses the Anthropic-hosted environment… | Any file | Pick the default cloud environment for `claude --cloud`; a self-hosted `ccpool_` ID is read only from user and managed settings and `--settings` | Leave unset [judgement] |
| `remoteControlAtStartup` | Boolean [`true`; `false`] | unset, so the [auto-connect default] applies | Any file | Connect Remote Control automatically when a session starts | Leave unset [judgement] |
| `requiredMaximumVersion` | string, a version number such as `"2.1.150"`; a value that isn't a va… | unset, so no ceiling applies | Managed | Refuse to start on a version newer than your organization allows | n/a: ignored outside managed settings [doc] |
| `requiredMinimumVersion` | string, a version number such as `"2.1.150"`; a value that isn't a va… | unset, so no floor applies | Managed | Refuse to start on a version older than your organization requires | n/a: ignored outside managed settings [doc] |
| `respectGitignore` | Boolean [`true`; `false`] | `true` | Any file | Keep gitignored files out of the `@` file picker | Leave default [judgement] |
| `respondToBashCommands` | Boolean [`true`; `false`] | `true` | Any file | Stop Claude from responding after a `!` shell command runs | Leave unset [judgement] |
| `sandbox` | object with `enabled`, `failIfUnavailable`, `autoAllowBashIfSandboxed… | unset, so Claude Code runs commands without a sandbox | Any file | Isolate Bash commands from your filesystem and network on macOS, Linux, and WSL2 | Unset: the sandbox runs on macOS, Linux and WSL2 only, not native Windows [doc] |
| `sandbox.allowAppleEvents` | Boolean [`true`; `false`] | `false` | User or managed | Let sandboxed commands send Apple Events on macOS | n/a: ignored in project files [doc] |
| `sandbox.allowNestedUserNamespaces` | Boolean [`true`; `false`] | `false` | User or managed | Let sandboxed commands create user namespaces on Linux and WSL2 | n/a: ignored in project files [doc] |
| `sandbox.allowNewRepositories` | Boolean [`true`; `false`] | `false` | User or managed | Let sandboxed commands clone or create Git repositories in your working directory on macOS | n/a: ignored in project files [doc] |
| `sandbox.allowUnsandboxedCommands` | Boolean [`true`; `false`] | `true` | Any file | Let Claude retry a blocked command outside the sandbox, or forbid it | Leave unset [judgement] |
| `sandbox.autoAllowBashIfSandboxed` | Boolean [`true`; `false`] | `false`. Before v2.1.324, the default was `true` | Any file | Run sandboxed commands without a permission prompt | Leave unset [judgement] |
| `sandbox.bwrapPath` | string, an absolute path; Claude Code drops a relative path and falls… | unset, so Claude Code finds `bwrap` on `PATH` | Managed | Point the sandbox at a bubblewrap binary outside `PATH` | n/a: ignored outside managed settings [doc] |
| `sandbox.credentials` | object with `preset`, `files`, `envVars`, `allowPlaintextInject`, `aw… | unset, so only the [locations hidden by default] are protec… | Any file | Deny or mask credential files and variables for sandboxed commands | Leave unset [judgement] |
| `sandbox.credentials.allowPlaintextInject` | Boolean [`true`; `false`] | `false` | User or managed | Let masked credentials reach plain HTTP services on trusted test networks | n/a: ignored in project files [doc] |
| `sandbox.credentials.awsPairs` | array of objects, each with `accessKeyIdVar`, `secretAccessKeyVar`, a… | unset, so only the conventional trio is paired | User or managed | Link custom-named AWS key variables into one credential for re-signing | n/a: ignored in project files [doc] |
| `sandbox.credentials.envVars` | array of objects, each with `name` and a `mode` of `"deny"` or `"mask… | unset, so no environment variables are protected | Any file | Deny or mask an environment variable for sandboxed commands | Leave unset [judgement] |
| `sandbox.credentials.files` | array of objects, each with `path` and a `mode` of `"deny"` or `"mask… | unset | Any file | Block or mask reads of a credential file inside the sandbox | Leave unset [judgement] |
| `sandbox.credentials.preset` | string [`"standard"`; `"none"`] | `"standard"`. [Some Claude Desktop sessions] leave the loca… | User or managed | Choose whether the sandbox hides common credential locations such as `~/.ssh` and `~/.aws` | n/a: ignored in project files [doc] |
| `sandbox.credentials.sigv4` | object with `streaming`, `presigned`, and `sigv4a`, each one of: [`"d… | unset, so every form is `"deny"` | User or managed | Choose whether streaming, presigned, or SigV4A AWS requests fail or pass through | n/a: ignored in project files [doc] |
| `sandbox.enabled` | Boolean [`true`; `false`] | `false` | Any file | Turn on Bash sandboxing on macOS, Linux, and WSL2 | Unset on native Windows [doc] |
| `sandbox.enableWeakerNestedSandbox` | Boolean [`true`; `false`] | `false` | Any file | Run the Linux sandbox inside an unprivileged container | Leave unset [judgement] |
| `sandbox.enableWeakerNetworkIsolation` | Boolean [`true`; `false`] | `false` | Any file | Let `gh`, `gcloud`, and `terraform` verify TLS behind a MITM proxy inside the sandbox on macOS | Leave unset [judgement] |
| `sandbox.excludedCommands` | array of command patterns | unset, so no command is excluded | Any file | Name commands Claude Code can run outside the sandbox | Leave unset [judgement] |
| `sandbox.failIfUnavailable` | Boolean [`true`; `false`] | `false` | Any file | Refuse to start when the sandbox can't, instead of running unsandboxed, except in an Anthropic-hosted environment | Leave unset [judgement] |
| `sandbox.filesystem` | object with `allowWrite`, `denyWrite`, `denyRead`, and `allowRead` ar… | unset, so the default read and write limits apply | Any file | Control which paths sandboxed commands can read and write | Leave unset [judgement] |
| `sandbox.filesystem.allowManagedReadPathsOnly` | Boolean [`true`; `false`] | `false` | Managed | Honor `allowRead` entries only from managed settings | n/a: ignored outside managed settings [doc] |
| `sandbox.filesystem.allowRead` | array of path strings, using the [sandbox path prefixes] | unset | Any file | Re-open reading inside a region that `denyRead` blocks or that's hidden by default | Leave unset [judgement] |
| `sandbox.filesystem.allowWrite` | array of path strings, using the [sandbox path prefixes] | unset, so sandboxed commands have the [default write access] | Any file | Add paths sandboxed commands can write to | Leave unset [judgement] |
| `sandbox.filesystem.denyRead` | array of path strings, using the [sandbox path prefixes] | unset, so sandboxed commands keep the [default read access]… | Any file | Block sandboxed commands from reading specific paths | Leave unset [judgement] |
| `sandbox.filesystem.denyWrite` | array of path strings, using the [sandbox path prefixes] | unset | Any file | Block sandboxed commands from writing to specific paths | Leave unset [judgement] |
| `sandbox.filesystem.disabled` | Boolean [`true`; `false`] | `false`, so filesystem isolation stays on | User or managed | Turn off filesystem isolation while keeping network isolation | n/a: ignored in project files [doc] |
| `sandbox.ignoreViolations` | object mapping a command substring to an array of violation substring… | unset, so every violation is reported | Any file | Silence violation reports for paths a command is expected to probe | Leave unset [judgement] |
| `sandbox.network` | object with the sub-keys below | unset, so no domains are pre-allowed and your permission mo… | Any file | Control which hosts, ports, and sockets sandboxed commands reach | Leave unset [judgement] |
| `sandbox.network.allowAllUnixSockets` | Boolean [`true`; `false`] | `false` | Any file | Let sandboxed commands connect to every Unix socket | Leave unset [judgement] |
| `sandbox.network.allowedDomains` | array of strings, each a domain, wildcard pattern, or IP literal, wit… | unset, so your permission mode decides [what happens to eac… | Any file | Pre-allow domains so sandboxed commands don't prompt for them | Leave unset [judgement] |
| `sandbox.network.allowLocalBinding` | Boolean [`true`; `false`] | `false` | Any file | Let sandboxed commands listen on network ports and connect to localhost on macOS | Leave unset [judgement] |
| `sandbox.network.allowMachLookup` | array of strings, each a service name; a single trailing `*` matches… | unset | Any file | Let macOS sandboxed tools like the iOS Simulator or Playwright reach their XPC services | Leave unset [judgement] |
| `sandbox.network.allowManagedDomainsOnly` | Boolean [`true`; `false`] | `false` | Managed | Lock the network allowlist to managed settings | n/a: ignored outside managed settings [doc] |
| `sandbox.network.allowUnixSockets` | array of strings, each a socket path | unset, so the macOS sandbox blocks every Unix socket | Any file | List Unix socket paths sandboxed commands can use on macOS | Leave unset [judgement] |
| `sandbox.network.deniedDomains` | array of strings, each a domain, wildcard pattern, or IP literal, wit… | unset | Any file | Block domains for sandboxed commands, even inside an allowed wildcard | Leave unset [judgement] |
| `sandbox.network.httpProxyPort` | number, a local TCP port | unset, so Claude Code runs its own proxy | Any file | Route sandbox HTTP traffic through your own proxy | Leave unset [judgement] |
| `sandbox.network.socksProxyPort` | number, a local TCP port | unset, so Claude Code runs its own proxy | Any file | Route sandbox SOCKS traffic through your own proxy | Leave unset [judgement] |
| `sandbox.network.strictAllowlist` | Boolean [`true`; `false`] | `false` | User or managed | Deny hosts outside the allowlist instead of prompting | n/a: ignored in project files [doc] |
| `sandbox.network.tlsTerminate` | object with optional `caCertPath` and `caKeyPath` strings, each a fil… | unset, so the proxy doesn't terminate or inspect TLS | User or managed | Have the sandbox proxy terminate TLS so it can read HTTPS requests | n/a: ignored in project files [doc] |
| `sandbox.ripgrep` | object with `command`, the path to the ripgrep binary, and optional `… | unset, so the sandbox uses the same ripgrep binary as Claud… | User or managed | Use your own ripgrep binary inside the sandbox | n/a: ignored in project files [doc] |
| `sandbox.socatPath` | string, an absolute path; Claude Code drops a relative path and falls… | unset, so Claude Code finds `socat` on `PATH` | Managed | Point the sandbox proxy at a `socat` binary outside `PATH` | n/a: ignored outside managed settings [doc] |
| `showClearContextOnPlanAccept` | Boolean [`true`; `false`] | `false` | Any file | Show a "clear context" option on the plan accept screen | Leave unset [judgement] |
| `showNotificationPreviews` | Boolean [`true`; `false`] | `true` | Global config | Choose whether desktop notifications preview the conversation | n/a: lives in `~/.claude.json` [doc] |
| `showThinkingSummaries` | Boolean [`true`; `false`] | `false` | Any file | See summaries of Claude's thinking instead of a collapsed stub | Leave unset [judgement] |
| `showTurnDuration` | Boolean [`true`; `false`] | `true` | Any file | Hide the "Cooked for" duration after each response | Leave unset [judgement] |
| `skillListingBudgetFraction` | number, a fraction greater than `0` and at most `1` | `0.01`, which reserves 1% of the context window | Any file | Reserve more or less context for the skill listing | Leave unset [judgement] |
| `skillListingMaxDescChars` | number of characters, a positive integer | `1536` | Any file | Cap each skill's description length in the skill listing | Leave unset [judgement] |
| `skillOverrides` | object mapping skill name to one of: [`"on"`; `"name-only"`; `"user-i… | unset, so every skill is `"on"` | Any file | Hide or collapse a skill without editing its SKILL.md | Set via `/skills`, which writes `.claude/settings.local.json` [doc: skills.md] |
| `skipAutoPermissionPrompt` | Boolean [`true`; `false`] | unset, so the notice appears once | User or managed | Skip the one-time notice Claude Code shows when you first enter auto mode yourself rather than through the built-in default | n/a: ignored in project files [doc] |
| `skipDangerousModePermissionPrompt` | Boolean [`true`; `false`] | unset, so the dialog appears | User, local, or managed | Skip the confirmation dialog before bypassPermissions mode | n/a in the committed file; allowed in `settings.local.json` [doc] |
| `skipWebFetchPreflight` | Boolean [`true`; `false`] | unset, so the check runs before the first fetch to each hos… | Any file | Skip the WebFetch hostname check when Anthropic is unreachable | Leave unset [judgement] |
| `spellcheck` | object with `enabled` (Boolean), `checker` (`"aspell"`, `"hunspell"`,… | unset, so spell checking is off; `checker` defaults to `"au… | User or managed | Underline misspelled words in the prompt input with a spell checker you install | n/a: ignored in project files [doc] |
| `spinnerTipsEnabled` | Boolean [`true`; `false`] | `true` | Any file | Hide tips in the spinner while Claude works | Leave unset [judgement] |
| `spinnerTipsOverride` | object with `tips`, `tipsFile`, `label`, and `excludeDefault` fields,… | unset, so Claude Code shows only the built-in tips | Any file | Add your own tips to the spinner rotation, or replace the built-in tips | Leave unset [judgement] |
| `spinnerVerbs` | object with a `verbs` array of strings and `mode`, one of: [`"append"… | unset, so Claude Code uses the built-in verbs | Any file | Add or replace the verbs shown while a turn runs | Leave unset [judgement] |
| `sshConfigs` | array of objects, each with required `id`, `name`, and `sshHost` and… | unset | User or managed | Add SSH connections to the Desktop environment selector | n/a: ignored in project files [doc] |
| `sshHostAllowlist` | array of hostname patterns | unset, so any host is allowed. With a [third-party provider… | Managed | Limit which hosts Desktop SSH sessions can reach | n/a: ignored outside managed settings [doc] |
| `sshHostCommands` | array of objects, each with required `id`, `name`, and `command` and… | unset | User or managed | Add SSH connections whose host comes from a command to the Desktop environment selector | n/a: ignored in project files [doc] |
| `statusLine` | object with `type` set to `"command"` and a `command` string, plus op… | unset, so no status line | Any file | Run your own command to render a status line below the prompt | User-level is the usual place [judgement]; project scope is allowed [doc: statusline.md] |
| `strictKnownMarketplaces` | array of marketplace source objects; see [Allowed source types] | unset, so users can add any marketplace. An empty array is… | Managed | Allowlist the marketplace sources users can add and install from | n/a: ignored outside managed settings [doc] |
| `strictPluginOnlyCustomization` | `true` to lock all of them, or an array naming the ones to lock, from… | unset, so nothing is locked | Managed | Block skills, agents, hooks, and MCP servers from user and project sources | n/a: ignored outside managed settings [doc] |
| `strictPluginOnlyCustomization.agents` | the string `"agents"` in the [`strictPluginOnlyCustomization`] array | not locked | Managed | Block agents from user and project sources | n/a: ignored outside managed settings [doc] |
| `strictPluginOnlyCustomization.hooks` | the string `"hooks"` in the [`strictPluginOnlyCustomization`] array | not locked | Managed | Block hooks from user and project sources | n/a: ignored outside managed settings [doc] |
| `strictPluginOnlyCustomization.mcp` | the string `"mcp"` in the [`strictPluginOnlyCustomization`] array | not locked | Managed | Block MCP servers from user and project sources | n/a: ignored outside managed settings [doc] |
| `strictPluginOnlyCustomization.skills` | the string `"skills"` in the [`strictPluginOnlyCustomization`] array | not locked | Managed | Block skills from user and project sources | n/a: ignored outside managed settings [doc] |
| `subagentPromptCacheTtl` | string, one of: [`"5m"`; `"1h"`] | unset, so each of these requests gets [its default lifetime] | Any file | Choose the prompt cache lifetime for subagents and other requests outside the main conversation | Leave unset [judgement] |
| `switchModelsOnFlag` | Boolean [`true`; `false`] | unset. Claude Code switches automatically, though it may [a… | Any file | Switch models automatically or pause when a safety classifier flags a request | Leave unset [judgement] |
| `syncClaudeAiPlugins` | Boolean [`false`; `true`] | unset, so sessions signed in with your claude.ai account sy… | User, local, or managed | In terminal sessions, stop loading the plugins enabled on your claude.ai account and stop downloading new ones | n/a in the committed file; allowed in `settings.local.json` [doc] |
| `syncClaudeAiSkills` | Boolean [`false`; `true`] | unset, so sessions signed in with your claude.ai account sy… | User, local, or managed | In terminal sessions, stop downloading the skills enabled on your claude.ai account | n/a in the committed file; allowed in `settings.local.json` [doc] |
| `syntaxHighlightingDisabled` | Boolean [`true`; `false`] | `false` | Any file | Turn off syntax highlighting in diffs and code blocks | Leave unset [judgement] |
| `taskOutputMaxChars` |  |  | Any file | Removed in v2.1.277, together with the `TaskOutput` tool it sized | Leave unset [judgement] |
| `teammateDefaultModel` | string, a model alias or full model ID, or `null` | unset | Global config | Removed in v2.1.234; see Specify teammates and models for how Claude Code picks a teammate's model | n/a: lives in `~/.claude.json` [doc] |
| `teammateMode` | string, one of: [`"in-process"`; `"auto"`; `"tmux"`; `"iterm2"`] | `"in-process"` | Any file | Choose how agent team teammates display | Leave unset [judgement] |
| `terminalProgressBarEnabled` | Boolean [`true`; `false`] | `true` | Any file | Hide the terminal progress bar in terminals that support it | Leave unset [judgement] |
| `terminalTitleFromRename` | Boolean [`true`; `false`] | `true` | Any file | Stop `/rename` and `--name` from changing the terminal tab title | Leave unset [judgement] |
| `theme` | string, one of: [`"auto"`; `"dark"`; `"light"`; `"dark-daltonized"`;… | `"auto"` until you finish first-run setup, which saves the… | Any file | Pick the interface color theme, built-in or custom | User-level choice [judgement] |
| `timeFormat` | string, one of: [`"auto"`; `"12-hour"`; `"24-hour"`; `"24-hour-utc"`;… | `"auto"` | Any file | Show the times in the interface on a 12-hour or 24-hour clock, in UTC, or with a strftime pattern | Leave unset [judgement] |
| `timeZone` | string, an IANA time zone name. When Claude Code doesn't recognize th… | unset, so times show in your system time zone | Any file | Show the times in the interface in a time zone other than your system's | Leave unset [judgement] |
| `tui` | string, one of: [`"default"`; `"fullscreen"`] | unset, so Claude Code [picks the renderer for you] | Any file | Choose the fullscreen or classic terminal renderer | Leave unset [judgement] |
| `ultracode` | Boolean [`true`; `false`] | unset, so ultracode is off | Any file | Have Claude plan a workflow for each substantive task without being asked | Leave unset [judgement] |
| `useAutoModeDuringPlan` | Boolean [`true`; `false`] | `true` | User, local, or managed | Let the auto mode classifier review shell commands in plan mode; set `false` to get prompts instead | n/a in the committed file; allowed in `settings.local.json` [doc] |
| `verbose` | Boolean [`true`; `false`] | `false` | Any file | Show full tool output instead of truncated summaries; `viewMode` takes precedence when both are set | Leave unset [judgement] |
| `viewMode` | string, one of: [`"default"`; `"verbose"`; `"focus"`] | unset, so the `verbose` setting and your last `/focus` choi… | Any file | Start every session in default, verbose, or focus view | Leave unset [judgement] |
| `vimInsertModeRemaps` | object mapping a two-character sequence to `"<Esc>"` | unset | User or managed | Map a two-key INSERT-mode sequence such as `jj` to Escape | n/a: ignored in project files [doc] |
| `voice` | object with `enabled` as a Boolean, `autoSubmit` as a Boolean that ap… | unset, so dictation is off; when `enabled` is `true` and `m… | Any file | Turn on voice dictation and pick hold or tap mode | Leave unset [judgement] |
| `voiceEnabled` | Boolean [`true`; `false`] | unset | Any file | Turn on voice dictation with the older single-key form | Leave unset [judgement] |
| `wheelScrollAccelerationEnabled` | Boolean [`true`; `false`] | `true` | Any file | Turn off mouse-wheel acceleration in fullscreen rendering | Leave unset [judgement] |
| `workflowKeywordTriggerEnabled` | Boolean [`true`; `false`] | `true` | Any file | Let the word `ultracode` in a prompt start a workflow; set `false` to type it without starting one | Leave unset [judgement] |
| `workflowSizeGuideline` | string, one of: [`"unrestricted"`; `"small"`; `"medium"`; `"large"`] | `"medium"`, or `"small"` when you're signed in on a Pro pla… | Any file | Set the agent count Claude aims for in dynamic workflows | Leave unset [judgement] |
| `worktree` | object with `baseRef`, `symlinkDirectories`, `sparsePaths`, and `bgIs… | unset | Any file | Configure how Claude Code creates git worktrees | Object holding `worktree.*` [doc] |
| `worktree.baseRef` | string, one of: [`"fresh"`; `"head"`] | `"fresh"` | Any file | Branch new worktrees from the remote default branch or your local HEAD | Leave unset [judgement] |
| `worktree.bgIsolation` | string, one of: [`"worktree"`; `"none"`] | `"worktree"` | Any file | Let background sessions edit the working copy without a worktree | Leave unset [judgement] |
| `worktree.location` | string, an absolute path or one that starts with `~/` | unset, so worktrees go inside the project | User | Choose where Desktop SSH sessions create their worktrees on a remote machine | n/a: user settings only [doc] |
| `worktree.sparsePaths` | array of strings, directory paths relative to the repository root | unset, so each worktree checks out the whole tree | Any file | Check out only the directories you need in each worktree | Only for very large repos; include `.claude` in the list [doc: large-codebases.md] |
| `worktree.symlinkDirectories` | array of strings, directory paths relative to the repository root | unset, so Claude Code symlinks no directories | Any file | Symlink large directories into each worktree instead of duplicating them | Large gitignored folders such as `node_modules` [doc: best-practices.md] |
| `wslInheritsWindowsSettings` | Boolean [`true`; `false`] | `false`, so WSL reads only `/etc/claude-code` | Managed | Have WSL read managed settings from the Windows policy chain | n/a: ignored outside managed settings [doc] |

---

## 3. Frontmatter references

### 3.1 Skills — `SKILL.md` ([skills][sk])
All fields optional; unknown fields are ignored silently; booleans accept yes/no/on/off/1/0. Keep `SKILL.md` under 500 lines and move detail to supporting files.

| Field | Meaning (default) |
| :- | :- |
| `name` | `/` menu name (default: directory name) |
| `description` | Recommended. What and when; first non-empty body line if omitted. `description` + `when_to_use` capped at 1,536 chars; put the key use case first |
| `when_to_use` | Trigger phrases; appended to the description, counts toward the cap |
| `argument-hint` | Autocomplete hint, e.g. `[issue-number]` |
| `arguments` | Named positional args for `$name` substitution |
| `disable-model-invocation` | `true` = only you can run it; description leaves context; can't be preloaded into subagents (default `false`) |
| `user-invocable` | `false` = hidden from `/`, Claude-only (default `true`) |
| `allowed-tools` | Tools pre-approved while the skill is active |
| `disallowed-tools` | Tools denied while the skill is active |
| `model` | Model for the turn when you run it with `/name`, or `inherit` |
| `effort` | Effort for the rest of the turn (`low`…`max`) |
| `context` | `fork` runs it in a forked subagent |
| `agent` | Subagent type for `context: fork` |
| `background` | With `context: fork`; `false` waits for the result (default `true`) |
| `hooks` | Hooks scoped to the skill; `once: true` is honored only here |
| `paths` | Globs that activate the skill, same format as rule `paths` |
| `shell` | `bash` or `powershell` for `` !`cmd` `` blocks (default bash; PowerShell on Windows without Git Bash) |
| `metadata`, `license`, `compatibility` | Agent Skills spec fields; Claude Code doesn't act on them |

Substitutions: `$ARGUMENTS`, `$N`, `$name`, `${CLAUDE_SESSION_ID}`, `${CLAUDE_EFFORT}`, `${CLAUDE_SKILL_DIR}`, `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_PLUGIN_ROOT}`, `${CLAUDE_PLUGIN_DATA}` ([skills][sk]). Reserved names: `synced`, `anthropic-skills` ([skills][sk]); `computer-use` on Macs with computer use (v2.1.332) ([CHANGELOG][cl]). After compaction, each invoked skill is re-attached up to 5,000 tokens, 25,000 combined ([skills][sk]).

### 3.2 Subagents — `.claude/agents/*.md` ([sub-agents][sa])
Only `name` and `description` are required. Field names are camelCase and must match exactly; unknown fields are ignored (find typos with `claude --debug`, search `does not recognize or apply`).

| Field | Meaning |
| :- | :- |
| `name` | ≤256 chars, no `:`, can't start with `-`; filename needn't match |
| `description` | When Claude should delegate |
| `tools` | Allowlist (comma string or YAML list); inherits all if omitted |
| `disallowedTools` | Removed from the inherited/listed set; a specifier still removes the whole tool |
| `model` | `sonnet`, `opus`, `haiku`, `fable`, full ID, or `inherit` |
| `permissionMode` | `default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan`, `manual` |
| `maxTurns` | Turn cap; output returned marked partial |
| `autoCompactWindow` | ≥100000 tokens (v2.1.296+) |
| `skills` | Skills whose full text is injected at start |
| `mcpServers` | Named or inline servers added for this subagent |
| `hooks` | Hooks while this subagent runs |
| `memory` | `user`, `project` (recommended default), `local`; adds Read/Write/Edit; off if auto memory is off |
| `background` | `true` keeps it in the background |
| `omitClaudeMd` | `true` starts without user/project/local CLAUDE.md (v2.1.271+) |
| `effort` | `low`…`max` |
| `isolation` | `worktree`: temporary worktree branched from the default branch |
| `color` | `red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, `cyan` |
| `initialPrompt` | First user turn when run as the main agent (`--agent` / `agent` setting) |
| `experimental` | Map; `cacheTtl: 5m \| 1h` (v2.1.248+) |

Plugin subagents ignore `hooks`, `mcpServers`, `permissionMode` (and `initialPrompt`). Files are skipped if they lack `name` (treated as docs), have `name` without `description`, or YAML that doesn't parse; check with `claude plugin validate .claude/agents` ([sub-agents][sa]).

### 3.3 Rules — `.claude/rules/*.md` ([memory][mem])
`paths` is the only field read (globs relative to the directory holding the rule's `.claude` folder; brace-expansion budget 1000 patterns / 4 MiB). Bad YAML loads the rule unscoped. Windows line endings broke unquoted colons/globs before v2.1.333 ([CHANGELOG][cl]).

### 3.4 Output styles ([output-styles][os])
`name` (default: file name), `description`, `keep-coding-instructions` (default `false`; keeps the built-in engineering section on the full prompt), `force-for-plugin` (plugin styles only; default `false`). Styles apply to the main conversation and forks, not other subagents.

### 3.5 Commands — `.claude/commands/*.md`
Same fields as skills except `name` and `paths` ([claude-directory][cd]). Subfolders namespace the command, e.g. `/frontend:component` ([skills][sk]).

### 3.6 Workflows — `.claude/workflows/*.js` ([workflows][wf])
Not frontmatter: the first statement must be `export const meta = { name, description }` as a plain object literal (optional `phases`, whose titles must match `phase()` calls). Body is JavaScript with top-level `await`, calling `agent()`, `pipeline()`, `parallel()`, `phase()`, `log()` and reading the `args` global. `Date.now()`, `Math.random()` and argument-less `new Date()` throw. Run `/workflow-authoring` before editing; `/reload-skills` reloads.

---

## 4. `.mcp.json` ([mcp][mcp])

- **Schema**: `{"mcpServers": {"<name>": {...}}}`. Entry types: `stdio` (`command`, `args`, `env`), `http` / `sse` / `ws` (`url`, `headers`, `headersHelper`, `oauth`). An entry with a `url` but no `type` is read as stdio and fails. Per-server `timeout` (ms) overrides `MCP_TOOL_TIMEOUT`; `alwaysLoad: true|false` controls deferral.
- **Scopes**: local (default, `~/.claude.json` under the project path), project (`.mcp.json`, committed), user (`~/.claude.json`). Precedence: local > project > user > plugin > claude.ai connectors; whole entries win, fields aren't merged. `managedMcpServers` outranks all.
- **Env expansion**: `${VAR}` and `${VAR:-default}` in `command`, `args`, `env`, `url`, `headers`. Unset with no default → warning and literal text. Empty string counts as set. Credential variables (`ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `AWS_BEARER_TOKEN_BEDROCK`, `HTTPS_PROXY`, `NPM_TOKEN`, …) read as empty in remote `url`/`headers`. `${CLAUDE_PROJECT_DIR:-.}` needs the default in `.mcp.json`.
- **Approval**: interactive sessions ask before using each project server; reset with `claude mcp reset-project-choices`. `enableAllProjectMcpServers`/`enabledMcpjsonServers` committed to `.claude/settings.json` are ignored in an untrusted folder; approvals in user settings, managed settings, `--settings` and an untracked trusted `settings.local.json` apply. `disabledMcpjsonServers` rejects a server from any file. `claude -p` and SDK runs load project servers without asking (use `--strict-mcp-config` or `--bare` to avoid) ([mcp][mcp], [headless][hl]). Approvals match the exact server name since v2.1.323 ([CHANGELOG][cl]).
- **Tool search and context cost**: on by default; only tool names and server instructions load at start. `ENABLE_TOOL_SEARCH` = unset/`true` (defer), `auto` (load upfront under 10% of context), `auto:N`, `false` (all upfront). Descriptions cut at 4,096 chars (upfront / instructions) and 16,384 (via search); change with `CLAUDE_CODE_MAX_MCP_DESCRIPTION_LENGTH`.
- **Windows**: Claude Code closes a stdio server's stdin and ends its process tree after 300 ms (v2.1.296+).
- **Practice**: prefer a CLI over MCP when one exists ([best-practices][bp]); keep secrets out of `.mcp.json` via `${VAR}` [judgement]; `claude mcp add-json <name> -` reads JSON from stdin so tokens stay off the command line (v2.1.327) ([mcp][mcp], [CHANGELOG][cl]).

---

## 5. Plugins

**Layout** (defaults; manifest optional) ([manifest reference][pmr]): `.claude-plugin/plugin.json`, `skills/`, `commands/`, `agents/`, `hooks/hooks.json`, `.mcp.json`, `.lsp.json`, `output-styles/`, `workflows/`, `themes/`, `monitors/monitors.json`, `bin/` (on the Bash PATH; claude.ai refuses plugins with it). A plugin-root `CLAUDE.md` is not loaded — use a skill.

**`plugin.json` fields** ([manifest reference][pmr]): `$schema`, `name` (required, kebab-case), `displayName`, `version`, `description`, `author` (`name` required), `homepage`, `repository`, `license`, `keywords`, `metadata`, directory-listing fields (`icon`, `documentationUrl`, `supportUrl`, `privacyPolicyUrl`, `termsOfServiceUrl`; not read by Claude Code), `defaultEnabled` (default `true`), `engines` (`{"claude-code": ">=…"}`, v2.1.323+), `dependencies`, `network`, `userConfig`, `types`, `channels`, `skills` (adds to default scan), `commands`, `agents`, `outputStyles`, `workflows` (replace default scans), `hooks`, `mcpServers`, `lspServers` (merge with defaults), `experimental` (`themes`, `monitors`, `evals`). `optionalDependencies` added in v2.1.331 ([CHANGELOG][cl]). Path variables: `${CLAUDE_PLUGIN_ROOT}` (changes on update), `${CLAUDE_PLUGIN_DATA}` (persists), `${CLAUDE_PROJECT_DIR}`; on Windows most substituted paths use forward slashes ([manifest reference][pmr]).

**Marketplace file** `.claude-plugin/marketplace.json` ([marketplace reference][pmk]): top level `name`, `owner` (`name` required), `plugins`, plus `$schema`, `description`, `version`, `metadata.pluginRoot`, `forceRemoveDeletedPlugins`, `allowCrossMarketplaceDependenciesOn`, `renames`. Entry fields: `name`, `source`, `description`, `version`, `category`, `tags`, `strict` (default `true`), `relevance`, `dependencies`, `engines`, `defaultEnabled`, `displayName`, `metadata`, `headers`, `headersHelper`. Sources: relative path, `github`, `url`, `git-subdir`, `npm`, `archive`, `command`. Many names are reserved (official names, `inline`, `builtin`, `skills-dir`, `synced`, `claudeai-*`). Unknown keys load silently; run `claude plugin validate`.

**Plugin vs loose `.claude/` files**: keep standalone `.claude/` files while the setup serves one project or only you; make a plugin to share it, install it in several projects, or publish versioned releases ([plugins create][pcr], [plugins overview][pov]). An enabled plugin's invocable skills/agents cost context on every turn ([plugins overview][pov]). Plugin skills are namespaced `/plugin:skill` ([plugins create][pcr]). Project-scope enablement goes in committed `enabledPlugins`; each collaborator still installs it ([plugins overview][pov]). Recommendation for the target user: loose `.claude/` files per project; a personal plugin only for setup reused across repos [judgement, from the doc rule above].

---

## 6. Official best practice for project setup

- Write down only what Claude can't find: test/typecheck/lint commands, misleading code, decisions, things corrected twice; don't describe architecture or layout ([best-practices][bp]).
- Keep CLAUDE.md under ~200 lines; `@` imports don't cut cost; move area-specific guidance to path-scoped rules or subdirectory CLAUDE.md ([memory][mem], [large-codebases][lc]).
- Build the setup over time, in this order of triggers: CLAUDE.md → output style → skill → MCP → code-intelligence plugin → subagent → hook → plugin when a second repo needs it ([features-overview][fo]).
- Team procedures as skills; `disable-model-invocation: true` for anything with side effects ([best-practices][bp], [skills][sk]).
- Give Claude a check it can run (tests, `/goal`, a Stop hook exiting 2, `/code-review`, `/verify`); Stop hooks are capped at 8 blocks (`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`) ([best-practices][bp]).
- Zero-exception rules belong in hooks (`onFailure: "block"`) or deny rules, which hold in every mode ([best-practices][bp], [permission-modes][pm]). Auto mode's classifier reads only CLAUDE.md content loaded at launch, so put boundaries like "never force push" there, not in path-scoped rules ([auto-mode-config][amc]).
- Deny secret files: `Read(./.env)`, `Read(./.env.local)`, `Read(./secrets/**)` ([best-practices][bp]); deny build output reads in large repos ([large-codebases][lc]).
- Install the language's LSP plugin and enable it in project `enabledPlugins` ([large-codebases][lc]).
- Read-only reviewer subagents with `tools: Read, Grep, Glob`; `model: haiku` for simple ones ([best-practices][bp]).
- Unattended runs: `--bare`, `dontAsk`, `--max-turns`; note `claude -p` without `--bare` runs project hooks and MCP servers even in an untrusted folder ([best-practices][bp], [headless][hl]).
- Parallel work: `.worktreeinclude` for small gitignored files (e.g. `.env`), `worktree.symlinkDirectories` for large ones; gitignore `.claude/worktrees/` ([best-practices][bp], [worktrees][wt]).
- Drop habits that no longer help: IMPORTANT/caps emphasis, "think hard" phrasing, layout descriptions ([best-practices][bp]).
- Audit: `/doctor prompt-audit` (v2.1.283+), `/status`, `/skill-doctor` for unused skills, `/context` ([memory][mem], [skills][sk]).
- Hooks on Windows: `"shell": "powershell"`; write `${CLAUDE_PROJECT_DIR}` or `$env:CLAUDE_PROJECT_DIR`, never bare `$CLAUDE_PROJECT_DIR`; prefer exec form (`args`) for paths ([hooks][hk]). Default hook timeouts: 600 s command/http/mcp_tool, 30 s prompt, 60 s agent ([hooks][hk]).
- `/rewind` doesn't restore files changed only by Bash ([checkpointing][cp]). Windows Bash backslash handling now matches Git Bash (v2.1.340); remove any PreToolUse hook that doubles backslashes (v2.1.341) ([CHANGELOG][cl]).

Hook events (35) ([hooks][hk]): `SessionStart`, `Setup`, `UserPromptSubmit`, `UserPromptExpansion`, `PreSkillShellCommand`, `PreToolUse`, `PermissionRequest`, `PermissionDenied`, `PostToolUse`, `PostToolUseFailure`, `PostToolBatch`, `Notification`, `MessageDisplay`, `SubagentStart`, `SubagentStop`, `TaskCreated`, `TaskCompleted`, `Stop`, `StopFailure`, `Interrupt`, `TeammateIdle`, `InstructionsLoaded`, `ConfigChange`, `CwdChanged`, `DirectoryAdded`, `FileChanged`, `WorktreeCreate`, `WorktreeRemove`, `PreCompact`, `PostCompact`, `PreModelSwitch`, `PostModelSwitch`, `Elicitation`, `ElicitationResult`, `SessionEnd`. Handler types: `command`, `http`, `mcp_tool`, `prompt`, `agent`. Common fields: `type`, `if` (one permission rule), `timeout`, `statusMessage`, `once`; command adds `command`, `args`, `async`, `asyncRewake`, `shell`, `onFailure`.

Permission modes ([permission-modes][pm]): `default` (alias `manual`), `acceptEdits`, `plan`, `auto`, `dontAsk`, `bypassPermissions`. Built-in default in a terminal is `auto` on v2.1.283+; the built-in `auto` default needs v2.1.233+ on native Windows. Rule syntax: `Tool` or `Tool(specifier)`; Bash/PowerShell `*` wildcards (put `*` after the subcommand); Read/Edit gitignore paths where `//` = absolute, `~/` = home, `/` = settings-source root, bare = cwd ([permissions][perm]).

---

## 7. Recent changes, 2.1.317 → 2.1.351 ([CHANGELOG][cl])

Project-configuration items only:

| Version | Change |
| :- | :- |
| 2.1.351, 2.1.350 | Bug fixes only |
| 2.1.349 | Skills and agents load from trusted `permissions.additionalDirectories` listed in `settings.local.json`; concurrent subagent limit 20 → 64 (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`); MCP event subscriptions (beta) |
| 2.1.348 | `MEMORY.md` no longer presented as strict instructions — put strict rules in CLAUDE.md; `UserPromptSubmit` gets `attachments`; subagents get the new folder's CLAUDE.md after `/cd` |
| 2.1.347 | Breaking: `CLAUDE_CONFIG_DIR` stops `~/.claude` instructions loading; breaking: `Bash(rm *)`-style allow rules no longer cover `xargs` runs; `$N` after capitals stays literal (use `$ARGUMENTS[1]`) |
| 2.1.346 | Auto mode checks edits to scripts run by `PreToolUse`/`PermissionRequest` hooks; `AGENTS.md` loads after `/cd` |
| 2.1.345 | Auto mode ignores approvals from skill/command/agent hooks; hooks get `model` and context window size; resume failed workflows (`p` in `/workflows`); project hooks get correct `$CLAUDE_PROJECT_DIR` after `/cd` |
| 2.1.341 | Sandboxed commands no longer read saved SSH/cloud logins by default; asks before using a worktree of an untrusted repo; Windows: Bash refuses commands whose backslashes a hook doubled |
| 2.1.340 | Frontmatter over 64 KB stops a skill/command/agent loading; Windows Bash backslashes match Git Bash |
| 2.1.339 | Remote Control asks before turning on by default; temp paths use long names on Windows |
| 2.1.337 | Skill "Run in background" in Desktop/cloud; `background: false` keeps it inline |
| 2.1.335 | New `Interrupt` hook event; cloud sessions load plugins/mods in a repo's `.claude/skills` |
| 2.1.334 | `.worktreeinclude` handles non-ASCII names; BOM-prefixed `.mcp.json`/`.lsp.json` read correctly |
| 2.1.333 | Rules/skills/agents with CRLF line endings read unquoted colons/globs correctly |
| 2.1.332 | New `PreSkillShellCommand` hook event; skills from MCP servers (beta) |
| 2.1.331 | `optionalDependencies` in plugin manifests |
| 2.1.330 | A skill's `model` no longer changes subagents/compaction (except `context: fork`) |
| 2.1.328 | `onFailure: "block"` for `mcp_tool` hooks |
| 2.1.327 | `/status` lists broken agent/skill/command/output-style files, ignored permission settings and never-matching hook matchers; `claude mcp add` no longer drops other `.mcp.json` keys; `add-json -` from stdin |
| 2.1.326 | Settings/`.mcp.json` JSON errors give line and column |
| 2.1.325 | Nested `.claude/skills` in `--plugin-dir` plugins don't load from above; read-only git asks in untrusted repos |
| 2.1.323 | `engines["claude-code"]` in `plugin.json`; secret-looking "don't ask again" rules last for the session only; `.mcp.json` approvals match exact name; `subagentStatusLine` removed; plugin `agent` setting deprecated |
| 2.1.321 / 2.1.319 | Nested skill loading narrowed (`~/.claude/plugins`; sandbox on) |
| 2.1.317 | Project `effortLevel` honored in pre-warmed desktop sessions; file-tool `(*)` allow rules treated as bare names before this version ([permissions][perm]) |

---

## 8. Not read / not verified

- **Read only in part**: `hooks.md` (events table, configuration, handler fields, timeouts, PowerShell; not per-event input/output schemas or matcher detail); `mcp.md` (scopes, expansion, approvals, tool search, stdio; not OAuth, channels, MCP tasks, elicitation, MCP skills); `permissions.md` and `permission-modes.md` (rule syntax, trust, modes, protected paths; not the classifier internals); `sub-agents.md` (scopes, frontmatter, memory; not delegation, forks, resume); `worktrees.md`, `statusline.md`, `scheduled-tasks.md`, `routines.md`, `headless.md`, `github-actions.md`, `checkpointing.md` (grepped for config items only); `plugins/create`, `plugins/overview`, manifest and marketplace references (field tables, layout; not sources detail).
- **Downloaded, not read**: `hooks-guide`, `env-vars` (200 KB), `model-config`, `tools-reference`, `sandboxing`, `sandbox-setup`, `sandbox-reference`, `common-workflows`, `plugins/components`, `plugins/loading`, `plugins/install`, `plugins/create-marketplace`, `settings-example`, `commands`, `context-window`, `debug-your-config`, `agents`, `claude-projects`, `desktop-scheduled-tasks`, `mcp-quickstart`.
- **Not downloaded**: `approvals.md` / `approvals-setup.md` (`.claude/approvals.yml`, `.claude/classifiers/`), `managed-settings.md`, `managed-mcp.md`, `plugins/security`, `plugins/dependencies`, `plugins/mods/*`, `plugin-evals`, `agent-teams`, `prompt-caching`, `cli-reference`, `errors`, `security`, `desktop`, `claude-code-on-the-web`, `glossary`.
- **CHANGELOG**: entries 2.1.317–2.1.351 filtered by keyword; non-matching lines not reviewed.
- **Settings table**: types/defaults come from a script parse of the reference page and are shortened; ~200 rows carry a generic "leave unset" or scope-based recommendation, not a per-key judgement.
- **Not verified**:
  - Where `.claude/settings.local.json` lands on Windows: `settings.md` says beside `.claude/settings.json`, `permissions.md` says at the repo root.
  - That `.claude/launch.json` is undocumented: absent from all 46 downloaded pages, not from the whole site.
  - The commands frontmatter list comes from `claude-directory.md`, not a commands reference.
  - Nothing was tested on a machine.
- **Earlier notes from the previous day**: only the head was read.

[cd]: https://code.claude.com/docs/en/claude-directory.md
[mem]: https://code.claude.com/docs/en/memory.md
[set]: https://code.claude.com/docs/en/settings.md
[sref]: https://code.claude.com/docs/en/settings-reference.md
[fo]: https://code.claude.com/docs/en/features-overview.md
[bp]: https://code.claude.com/docs/en/best-practices.md
[lc]: https://code.claude.com/docs/en/large-codebases.md
[sk]: https://code.claude.com/docs/en/skills.md
[sa]: https://code.claude.com/docs/en/sub-agents.md
[hk]: https://code.claude.com/docs/en/hooks.md
[mcp]: https://code.claude.com/docs/en/mcp.md
[pov]: https://code.claude.com/docs/en/plugins/overview.md
[pcr]: https://code.claude.com/docs/en/plugins/create.md
[pmr]: https://code.claude.com/docs/en/plugins/manifest-reference.md
[pmk]: https://code.claude.com/docs/en/plugins/marketplace-reference.md
[os]: https://code.claude.com/docs/en/output-styles.md
[wf]: https://code.claude.com/docs/en/workflows.md
[perm]: https://code.claude.com/docs/en/permissions.md
[pm]: https://code.claude.com/docs/en/permission-modes.md
[amc]: https://code.claude.com/docs/en/auto-mode-config.md
[wt]: https://code.claude.com/docs/en/worktrees.md
[st]: https://code.claude.com/docs/en/scheduled-tasks.md
[hl]: https://code.claude.com/docs/en/headless.md
[gha]: https://code.claude.com/docs/en/github-actions.md
[cp]: https://code.claude.com/docs/en/checkpointing.md
[cl]: https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md
