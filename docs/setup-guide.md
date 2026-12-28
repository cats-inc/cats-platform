# Setup Guide

> Environment setup and installation instructions for `Cats` and the local
> host workspace that targets public packaging as `cats-platform`.

## Terminal controls

Fresh installations use Codex as the initial provider in Setup's Catlas picker,
new Cat/Assistant forms, new conversation defaults and Code Builder, following
the shared provider order. Runtime-backed fields still require a configured
provider target and an explicit model when the CLI reports no model default.
Existing saved targets and user overrides keep their provider/instance/model;
loading an older profile does not migrate its selections to Codex.

`npx @cats-inc/cats-platform` opens the application root (`/`) in the default
browser after its listener is ready. The application routes first-time users
through setup. The printed URL uses the actual listening port and replaces a
wildcard bind address with a dialable loopback address.

In an interactive terminal, `o` opens the browser and `q` / Ctrl+C requests
graceful shutdown, including pending provider snapshot persistence. `--no-open`
suppresses only the initial browser launch; `o` remains available. Browser launch
failure leaves the URL visible and the service running.

Windows uses a hidden, non-detached PowerShell launcher. Detached PowerShell can
exit successfully without executing the browser command. Web assets resolve
from the package root, including Desktop's package-root override, rather than
the executable argument: Linux/macOS npm bin entries are symlinks and must still
serve the bundled homepage, setup route and assets.

App-managed/Desktop, dev/watch supervisors, CI, non-TTY, JSON/silent output and
help do not auto-open browsers or install keyboard handlers. The parent continues
to own managed lifecycle and terminal input. `cats-one` delegates its visible
controls to Platform and uses a private Node IPC shutdown request; Platform also
cleans up on parent disconnect, including disconnect during startup.

The cross-repository contract is [SPEC-002](../../cats-one/docs/specs/SPEC-002-interactive-cli-startup.md).

## Prerequisites

- Node.js 22+
- npm 12+ (dependency install scripts are blocked by default; see
  `Dependency install warnings` below)
- `cats-runtime` running on `http://127.0.0.1:3110`

## Develop Cats from a Desktop conversation

Select the `cats-inc` parent or a member checkout as the conversation's working
directory, with the provider's source-edit and shell permissions. The parent is
not itself a Git repository; commit in the owning member. Attach the incident's
conversation diagnostics and a screenshot when needed.

After editing, the agent can build and open an independent **Cats Candidate** with
`npm run desktop:candidate -- start --workspace .. --root ../candidate-01` from
Platform, inspect status/capture, and stop it through the same command. Both
Platform and Runtime need installed development dependencies. The candidate starts
with empty private state and never replaces the controlling Desktop. See the
[source candidate command](deployment.md#source-candidate-command) for the complete
four-command workflow, retained evidence and provider/state limitations.

## Installation

### 1. Prepare the project

```bash
cd cats-platform
cp .env.example .env
```

The local monorepo folder is now `cats-platform/`, matching the intended
public host repo/package target.

### Platform auth configuration

PLAN-089 auth is in rollout. Every executable `cats-platform` entrypoint,
including local dev, npm/global installs, `npx cats-one`, and packaged Desktop,
automatically provisions a 256-bit session secret when no explicit value is
configured. The generated value is persisted at
`~/.cats/platform/config/auth-session-secret.local` and reused on later
launches. The file is created with user-only permissions where the filesystem
supports POSIX modes.

Browser sessions, including the packaged Desktop session, default to 30 days.
Set `CATS_AUTH_SESSION_TTL_MS` to a positive millisecond value to override that
duration. The configured duration applies when a session is created; existing
sessions keep their original expiration time until the user signs in again.

An explicit value remains authoritative and is recommended when multiple Cats
instances must share sessions or the platform config directory is ephemeral:

```bash
CATS_AUTH_SESSION_SECRET=<long-random-secret>
```

The platform server publishes the fully flushed file with an atomic same-directory,
no-clobber operation, so concurrent hosts adopt one canonical value. Filesystems
without hard-link support use an exclusive-copy fallback that preserves the
no-clobber guarantee; later hosts wait for an in-progress fallback publish and
adopt its canonical value. Permission failures remain fail-closed. If the
canonical contents are invalid, the platform moves them aside with an
`.invalid-*` suffix and generates a replacement. Temporary artifacts older than
one hour and invalid backups older than 30 days are removed during provisioning.
Direct CLI users see generation, warning, and failure details on stderr;
packaged Desktop captures the same sidecar output in its platform service log
and keeps failures on the bootstrap Retry page.

If a first-admin setup request reaches the platform without a configured
session secret, the API returns a safe `503 configuration_error`; unexpected
pre-auth setup failures return a fixed `500 internal_error`. Detailed exception
messages stay in server diagnostics rather than the browser response.

Platform-launched project processes do not inherit Cats-owned credentials:
the auth session secret, runtime API key, Telegram bot/webhook secrets, and
ngrok auth tokens are removed before live preview, export builds, or shell
helpers spawn. Explicit session-secret values shorter than 32 characters or
containing whitespace remain compatible but emit a startup warning.

`CATS_AUTH_ENABLED=false` is an unsafe dev/test escape hatch only. It is rejected
after setup is complete and should not be used for LAN-facing workspaces.

If the renderer is served from a non-default origin, add it to:

```bash
CATS_AUTH_ALLOWED_BROWSER_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

For reverse proxies, include the public browser-facing origin in that list and
preserve the browser's `Origin` header. Cats intentionally ignores arbitrary
`X-Forwarded-*` headers for pre-auth origin decisions.

Forgotten-credential and repair behavior:

- Browser session state is stored separately from product data at
  `<platform-state-dir>/auth-state.local.json`. In dev and packaged desktop,
  the default path is `~/.cats/platform/state/auth-state.local.json` unless
  `CATS_PLATFORM_DIR` points to a different platform root.
- Deleting `auth-state.local.json` discards accounts, identities, memberships,
  and sessions. It leaves owner profile, Guide Cat state, conversations, Work,
  Code, and other product data untouched.
- If setup was already completed and the auth state file is missing or corrupt,
  startup enters auth repair mode and writes a one-time token to
  `<platform-state-dir>/auth-recovery-token.local.txt`.
- During auth repair mode, browser app loads route to `/repair` instead of
  Chat/Code/Work product data. The repair screen recreates the first local
  Admin account, then reloads the authenticated app shell.
- Repair first-admin creation always requires that recovery token and still
  requires an allowlisted browser `Origin`. Loopback source address is not
  treated as authorization because reverse proxies and tunnels can make remote
  clients appear local.
  Structured logs include the token file path, never the raw token.
- Bounded aggregate login cooldowns can be cleared without deleting auth
  state by using the authenticated admin+CSRF throttle-clear route or the
  one-time recovery token.
- For LAN-bound deployments, keep the recovery token local to the operator
  before allowing LAN browsers to reach the host during repair.

First Admin and password policy:

- Desktop setup offers Google or email/password. Google needs the distributor's
  Desktop client configuration, opens the system browser and stays provisional
  until final setup completion. It requires no tunnel or public domain. A
  distribution without that configuration explains its unavailable state and
  keeps email/password setup usable. New password setup uses an email; existing
  handle-based logins remain usable. No schema migration or reset is needed.
- A Google-only Admin is valid. In `Settings > General > Account`, Set password
  first verifies the same Google account again, then adds an optional 8–256
  code-point password to its existing email/account. This enables offline Cats
  login and the existing Mobile/remote-browser password endpoints. Native Mobile
  Google UI and remote Web product delivery remain separate milestones.
- Admin passwords must contain 8 to 256 Unicode code points, inclusive. Cats
  does not require uppercase, lowercase, digits, or symbols, and accepts spaces
  and password-manager output. A longer passphrase is still the recommendation;
  the short minimum only removes an onboarding blocker.
- Repair mode creates its Admin under the same validator and keeps its
  one-time recovery-token and allowlisted-origin boundary.
- First-admin creation is serialized and rechecks "no Admin exists" inside the
  same auth-state write, so two concurrent submissions produce exactly one
  Admin. Auth state is persisted before the chat/core snapshot and rolled back
  if that snapshot fails. Hard process interruption between these separate files
  retains the existing fail-closed repair boundary; no automatic cross-file
  recovery journal is claimed.
- `Settings > Data > Reset all data` also clears local accounts, linked login
  identities, memberships, and browser/mobile sessions. The next setup creates
  a fresh Admin through either configured method; retaining an old Admin would block the wizard with
  `already_complete` after the setup timestamp was cleared.
- Data reset also disables remote access and auto-connect before clearing
  account/conversation data. It retains the configured origin and encrypted
  credentials for explicit reuse. If tunnel cleanup or saving the disabled state
  fails, data erasure is blocked. Repeating setup does not reconnect the tunnel.

Linking a Google account:

- Linking an additional Google identity lives in
  `Settings > General > Account`. Google-first setup is a separate bootstrap
  action, with the same account/owner authority after completion.
- Linking requires re-entering the local password. The server issues a
  single-use, five-minute action grant bound to the account, browser session,
  and purpose; the renderer holds it in memory only and sends it in the
  `X-Cats-Auth-Action` header. A stolen session and CSRF token alone cannot
  attach a Google identity.
- The verified Google email must match the Cats account email after trim and
  lowercase. An account created with a non-email handle has no email to
  compare, so its first successful link adopts the verified Google address.
- Configured Desktop Google uses native browser PKCE and a temporary loopback
  callback, independently of LAN/tunnel origins. Existing self-hosted Web GIS
  still requires a separately configured Web client and authorized origin; a
  raw LAN IP does not gain GIS support. Configuring a tunnel does not configure
  Google sign-in.
- Unlinking also requires a fresh password step-up, refuses to run when no
  local password would remain, and signs out every other browser and mobile
  session for that account. The device performing the unlink stays signed in.

Account and role boundary:

- First setup creates one local admin account and maps only that first admin to
  the existing Core owner actor (`actor-owner`).
- Additional account creation, invitations, password reset, role editing, and
  Core actor mapping UI are follow-up work. Do not hand-edit auth state to add
  shared-user accounts unless you also understand that memberships without
  `coreActorId` intentionally fail actor-attributed writes closed.
- Non-admin roles exist in the auth state model for forward compatibility, but
  this rollout does not yet expose product-specific non-admin authorization
  policy.

### 2. Install dependencies

```bash
npm install
```

### Dependency install warnings

`npm install` reports two classes of warning in this workspace. Neither one
means the install failed, and most of them should be left alone.

**Blocked install scripts (npm 12+)**

npm 12 blocks dependency lifecycle scripts unless the package is listed in the
`allowScripts` field of `package.json`. That field is repo-owned, so an approval
is committed once and then applies to every developer machine and CI runner. It
is not per-machine state and does not belong in `.npmrc`.

- `electron` **must** be approved. Without its `postinstall`,
  `node_modules/electron/dist/` and `path.txt` are never created,
  `require('electron')` throws `Electron failed to install correctly`, and both
  `npm run desktop:host` and `npm run desktop:start` fail.
- `esbuild` is approved so its postinstall can validate the platform binary and
  use its documented fallback when the optional binary is unavailable.
- `sharp` does not need approval from 0.35 onward, which no longer ships an
  install script. On 0.34 it still worked unapproved via the `@img/sharp-*`
  prebuilt optional dependency.
- `electron-winstaller` is approved so its installed transitive package is
  complete across development machines. Its script selects the host 7z
  architecture; the current Windows release target remains NSIS.

Review and approve with:

```bash
npm install-scripts ls
npm install-scripts approve electron esbuild electron-winstaller
npm rebuild electron esbuild electron-winstaller
```

Two behaviors are easy to trip over:

- `npm install` alone does not repair an already-installed package. npm skips
  lifecycle scripts for dependencies it considers up to date, so it reports
  `up to date` while the package stays broken. `npm rebuild <pkg>` is the step
  that actually runs the newly approved script.
- Approvals are written pinned as `<pkg>@<version>`, so approval is requested
  again when the dependency version changes. Use `--no-allow-scripts-pin` to
  write an unpinned entry instead.
- On npm 12.0.1, `npm install-scripts approve --dry-run` still writes the
  `allowScripts` entry. Do not use it to preview the change.

**Audit findings**

Do not run `npm audit fix --force` in this workspace. It downgrades
`electron-builder` from 26.x to 22.14.13 and `react-router-dom` below the
declared range.

Most reported advisories do not apply to the way this repo uses the dependency:

- the `brace-expansion` / `minimatch` / `@electron/asar` chain reaches the tree
  only through the `electron-builder` devDependency, so it runs at build time
  and is never shipped inside the installer
- the `react-router` advisory covers RSC mode, which this repo does not use
- the `esbuild` advisory covers the `esbuild --serve` dev server; this repo only
  uses the build API
- the `@hono/node-server` advisory covers `serve-static`, which `cats-runtime`
  does not use

`cats-one` reports advisories inherited from the published
`@cats-inc/cats-runtime` and `@cats-inc/cats-platform` packages, which is why
npm shows `No fix available`. They clear when those packages are republished,
not through any local change.

### 3. Verify installation

```bash
npm test
```

### Mobile bundle build

Cats Mobile is an independent Expo package under `mobile/`, with its own
`package-lock.json` and `node_modules/`. A clean desktop build installs those
dependencies automatically:

```bash
npm run mobile:install
npm run build:mobile
```

`npm run build` also invokes `build:mobile`, so a release build from a clean
checkout produces `build/mobile/` without a manual `cd mobile && npm install`
step. For CI or SDK-bump validation, run:

```bash
npm run build:mobile:check
```

That command installs mobile dependencies, runs the mobile boundary/typecheck
validation, exports both iOS and Android bundles, and verifies that
`build/mobile/metadata.json` plus Expo static assets and both platform bundles
exist. Desktop uses Expo SDK 58 and exports plain JavaScript under
`_expo/static/js/<platform>/` for Expo Go's self-hosted update loader.
When bumping `expo` in `mobile/package.json`, re-run `npm run build:mobile:check`
and then run the real-device Mobile pairing smoke from PLAN-088 before shipping
the desktop artifact.

### Mobile pairing (desktop)

Mobile pairing uses the LAN and the configured Desktop Remote Access
connection. Enable mobile pairing on the Desktop host before scanning.

```bash
CATS_DESKTOP_MOBILE_PAIRING_ENABLED=true
```

For direct LAN pairing, the packaged Desktop sidecar must be reachable from
the phone.

```bash
CATS_DESKTOP_APP_HOST=0.0.0.0
```

For a built Node run without Electron, use the app-server bind instead:

```bash
CATS_HOST=0.0.0.0
```

Restart Cats after changing the bind host. Then open
`Settings -> Desktop -> Mobile pairing`. The card reports the effective bind
host, selected LAN IPv4 candidate, and a recovery action when the server is
still loopback-only.

With a wildcard bind, Desktop and the CLI open a loopback URL. The default
browser sign-in list uses that URL and the configured port, for example
`http://127.0.0.1:8181` for `0.0.0.0` or `http://[::1]:8181` for IPv6.
Pairing does not add LAN browser addresses to the list. If you set
`CATS_AUTH_ALLOWED_BROWSER_ORIGINS`, it replaces the defaults. Include the
exact loopback origin to keep Desktop sign-in working after a session expires.

Current implementation status:

- `CATS_DESKTOP_MOBILE_PAIRING_ENABLED=true` exposes the gated
  `/api/mobile/*` bundle-serving routes.
- the card shows the LAN-facing diagnostic manifest URL when a LAN candidate is
  available.
- The card renders an Expo Go QR (`exp://<LAN-IP>:8181`) when a LAN address
  and both platform bundles are available. If the bundles are missing, it
  explains that this installation cannot supply the mobile files.
- For a phone away from the LAN, scan the **Remote pairing QR code**. Managed
  ngrok and an external HTTPS origin configured under Settings › Remote Access
  use `exps://`. For Tailscale Serve or Funnel, configure its HTTPS origin in
  that section and point it at the displayed target. Serve requires the phone
  to be in the tailnet. A reachable overlay interface such as `tailscale0`
  can also supply an `exp://` remote address when there is no configured
  HTTPS origin.
- The remote QR appears when the remote origin or overlay address is available.
  If the remote URL changes, scan the new code.
- Expo Go requests the desktop root manifest, downloads the bundled Cats Mobile
  export from `/api/mobile/bundle/*`, and receives the same HTTP or HTTPS
  origin in the manifest so Cats Mobile can connect without manual URL entry.
  A manually saved address in Cats Mobile Settings takes precedence.
- The QR and manifest are not authorization. Cats Mobile must call
  `/api/mobile/auth/status` and complete local or Google mobile login before it
  can fetch product data. The server-side route gate accepts valid mobile
  bearer sessions for product-data requests without requiring browser CSRF.
  Mobile Google login posts a mobile-native ID token to
  `/api/mobile/auth/google/login`, where the server verifies it against
  `CATS_AUTH_GOOGLE_MOBILE_AUDIENCES` and the per-attempt OIDC nonce; it does
  not reuse the browser GIS POST route or its cookies.
  Cats Mobile uses Expo SecureStore for bearer-token persistence when that
  module is present, and otherwise falls back only to volatile memory for
  development/test; it does not store bearer tokens in AsyncStorage.

If the card reports no LAN address while the bind host is already
LAN-visible, verify the machine has a non-loopback IPv4 address on the trusted
network. Common virtual adapters such as WSL, Docker, Hyper-V, VirtualBox, and
VMware are filtered out intentionally.

## Running the Project

### Development

```bash
npm run dev:server
# in a second terminal
npm run dev:web
```

Open:

- Renderer: `http://127.0.0.1:5173`
- API: `http://127.0.0.1:8181/health`

### Optional: local-IP browser access on the same LAN

For trusted LAN testing from another device such as an iPad, keep
`cats-runtime` on loopback and expose the browser entrypoint from
`cats-platform` only.

Recommended dev setup:

```bash
# Keep the app server local unless you need the built server itself on LAN.
CATS_HOST=127.0.0.1
CATS_PORT=8181

# Expose the Vite dev host on the LAN.
CATS_WEB_HOST=0.0.0.0
```

If you want the built Node server itself to bind on the LAN instead of the
Vite dev host, set:

```bash
CATS_HOST=0.0.0.0
```

Notes:

- Vite now proxies `/runtime/*` to the app server, so runtime setup/dashboard
  routes stay on the Cats origin during dev.
- Packaged Electron should keep using `CATS_DESKTOP_APP_HOST=127.0.0.1` and
  `CATS_DESKTOP_RUNTIME_HOST=127.0.0.1`. Do not reuse the LAN host settings for
  the packaged desktop app.
- This is a trusted-LAN workflow only. It is not equivalent to a public
  internet deployment.
- `GET /api/platform/ingress` returns a machine-readable summary of the current
  bind mode plus the candidate local, LAN, and trusted-overlay URLs for this
  machine. Common virtual adapters such as WSL/Docker are intentionally
  filtered out of those browser-entry suggestions.
- `npm run ingress:smoke -- --base-url http://<LAN-IP>:8181` is the quick
  same-origin ingress probe for LAN or tunnel verification. It checks
  `/api/platform/ingress`, `/runtime`, `/runtime/setup`, and `/runtime/api/health`
  through the Cats origin.

Current first-run behavior ([SPEC-136](specs/SPEC-136-desktop-first-run-wizard.md)):

OpenClaw credentials are configured in Desktop under **Settings → Runtime → AI tools →
OpenClaw**. Select OpenClaw with **Choose tools** if it is not listed, enter its WebSocket
address and Gateway token, then choose **Save and test connection**. The token is stored
locally by Runtime and applied without restarting Desktop. Leave the masked field empty to
keep the saved value, or explicitly remove it before saving. No dotenv editing is required.
The field exposes only saved status, and credentials do not enter setup drafts or logs.

- On Desktop, first run is one five-step wizard. The host draws choose tools,
  this computer, and sign-in and models; Platform draws your account, and Catlas
  and start. A browser without the Desktop host sees the last two only.
- Nothing runs until asked: choosing tools starts no process, Check this computer
  saves the choice and reads, and only a ticked row changes the computer. During
  first run Desktop also skips its background prerequisite audit.
- Every failure offers Show details, which opens the recovery details page.
- Guide Cat model selectors only show truthful runtime-backed usable targets from
  `cats-runtime`
- if no usable provider target is currently available, the Guide Cat step says
  so and offers a way back to the tools, instead of static fallback catalog choices
- finishing setup lands on `/lobby`
- if runtime/provider health regresses later, Cats stays in recovery instead
  of sending the user back through onboarding

### Optional: auto-start local cats with Tailscale Funnel or ngrok for trusted browser / webhook mode

For self-hosted Telegram webhook development, `cats` now includes helper
scripts that can:

- build the project
- create a login auto-start runner
- start the built local `cats` server
- ensure a public ingress provider is available

Ingress boundary:

- the tunnel or overlay points at the local `cats-platform` host only
- `cats-runtime` stays behind the platform host and should remain loopback-only
- browser access to runtime setup/dashboard/playground stays under the Cats
  origin via `/runtime/*` and `/runtime/api/*`
- the packaged Electron app does not use these helpers and should keep its
  desktop-specific loopback defaults

They still do **not** register Telegram webhooks. Webhook lifecycle stays in
`Settings > Cats`.

Current reality:

- the shipped Telegram MVP is still webhook-based
- the accepted follow-on direction is to add polling-first setup so Telegram
  can work without any public URL
- until that polling slice lands, these helpers remain the local path for
  webhook-mode Telegram development
- the same helpers can also be used for trusted browser access through a
  Tailscale or ngrok URL, as long as the operator treats that URL as a trusted
  private entrypoint rather than a public deployment

Choose the helper for your platform and ingress provider:

```powershell
# Windows
.\scripts\windows\Setup-TailscaleFunnel.ps1 -Install
.\scripts\windows\Setup-TailscaleFunnel.ps1 -Verify
.\scripts\windows\Setup-TailscaleFunnel.ps1 -Remove

.\scripts\windows\Setup-NgrokTunnel.ps1 -Install
.\scripts\windows\Setup-NgrokTunnel.ps1 -Verify
.\scripts\windows\Setup-NgrokTunnel.ps1 -Remove
```

```bash
# Linux
./scripts/linux/setup-tailscale-funnel.sh install
./scripts/linux/setup-tailscale-funnel.sh verify
./scripts/linux/setup-tailscale-funnel.sh remove

./scripts/linux/setup-ngrok-tunnel.sh install
./scripts/linux/setup-ngrok-tunnel.sh verify
./scripts/linux/setup-ngrok-tunnel.sh remove

# macOS
./scripts/macos/setup-tailscale-funnel.sh install
./scripts/macos/setup-tailscale-funnel.sh verify
./scripts/macos/setup-tailscale-funnel.sh remove

./scripts/macos/setup-ngrok-tunnel.sh install
./scripts/macos/setup-ngrok-tunnel.sh verify
./scripts/macos/setup-ngrok-tunnel.sh remove
```

Requirements:

- Node.js and npm installed
- local cats port configured through `CATS_PORT` or `CATS_INC_PORT`
- for Tailscale:
  - Tailscale installed
  - `tailscale up` already completed
  - optional `TAILSCALE_HTTPS_PORT` in `.env`
- for ngrok:
  - ngrok installed
  - optional `CATS_NGROK_AUTHTOKEN` / `CATS_NGROK_DOMAIN` in `.env`

Recommended webhook-mode flow:

1. Run the helper for your platform and provider
2. Let the helper register login auto-start for built `cats` + ingress
3. Use `Settings > Cats` to manage Telegram bot bindings. Telegram is
   DM-only: each bot talks through its Cat's direct message, and the default
   bot through the first Boss Cat's
4. Let the product own webhook registration and diagnostics

### Built Run

```bash
npm run build
npm start
```

The built Node server serves the static UI from `build/renderer/`.
By default local chat state is stored in `~/.cats/platform/state/chat-state.local.json`.
That file now holds channels, cats, execution targets, execution lease
metadata, memory checkpoints, and transcripts.
The checked-in starter state is empty, so the renderer does not open with any
default or mock chats.

### Desktop Host Run

The first Electron host slice now wraps the same local `cats-platform` +
`cats-runtime`
process topology:

```bash
npm run desktop:start
```

Platform wrappers:

```powershell
.\scripts\windows\Start-DesktopHost.ps1
```

```bash
./scripts/linux/start-desktop-host.sh
./scripts/macos/start-desktop-host.sh
```

What this does:

- builds `cats-platform` server, web bundle, and Electron host assets
- starts `cats-runtime` in `app-managed` mode
- starts `cats-platform` in `app-managed` mode
- waits for both `/health` readiness contracts
- runs a lightweight prerequisite scan before opening setup or the main app

The host bootstrap page is intentionally separate from the React setup wizard.
It is the desktop-owned seam for:

- local service supervision
- prerequisite and provider remediation messaging
- structured packaged setup helper discovery and execution

The desktop host now also keeps a host-readable state file at
`<CATS_DESKTOP_DIR>/state.json` (default:
`~/.cats/desktop/state.json`). That JSON snapshot includes:

- bootstrap phase and summary
- structured prerequisite issues plus remediation actions
- progress steps for service start, prerequisite scan, setup handoff, and chat entry
- tray/background lifecycle state
- update-channel status
- packaging-plan metadata
- the last packaged setup helper action/result for resume-oriented host flows
- cross-layer bootstrap diagnostics metadata:
  - active `bootstrapAttemptId`
  - bounded host-owned event history
  - bounded runtime-observation event history
  - one aggregated chronology plus per-layer summaries
  - per-service log pointers and the latest stdout/stderr line for `cats-runtime`
    and `cats`

For packaged bootstrap or onboarding failures, collect these files first:

- `%USERPROFILE%\\.cats\\desktop\\state.json`
- `%USERPROFILE%\\.cats\\desktop\\logs\\cats-runtime.log`
- `%USERPROFILE%\\.cats\\desktop\\logs\\cats.log`
- `%USERPROFILE%\\.cats\\platform\\state\\platform-onboarding-history.json`
  - this file may be absent if `cats` never reached the product-owned setup flow

Host update diagnostics are written to stdout/stderr; `desktop-host.log` is not
guaranteed to exist. Preserve the profile and updater cache before reproducing an
installation failure. Fully exit through Tray, then start the installed executable
from a normal user terminal with output redirected to a private diagnostic file.
On Linux, verify the executable location first (the `.deb` installs
`/opt/Cats/cats`) and do not run the entire application with `sudo`.

For Linux `install_handoff_failed`, collect the original
`[desktop-update] install handoff failed: ...` line, surrounding updater stderr,
package version, and the main process's `/proc/<pid>/status`. An inherited
`NoNewPrivs: 1` prevents `pkexec` from acquiring its setuid privileges even when
`/usr/bin/pkexec` has the correct root owner and setuid mode. Fully exit and launch
Cats from the normal desktop session to retry; do not change system security
policy or the permissions on `pkexec`. See the
[Linux update investigation](./research/2026-09-23-linux-self-update-validation.md).

The host-side bootstrap bridge now stays inside a sandboxed Electron renderer
and only exposes the narrow desktop action/snapshot IPC surface through a
preload bridge. The bootstrap page also shows a setup recovery panel with the
bundled helper count, capability-pack helper coverage, the current local
provider rollout, the last
packaged setup action summary, and the current
recommended resume step when a helper reports a resumable interruption. When a
packaged setup step blocks on a restart or other recovery action, the bootstrap
issue panel also reports that state as an install-category issue instead of
showing only provider remediation.
Once setup is complete, the desktop host keeps runtime/provider regressions in
recovery: it opens Cats or runtime diagnostics instead of routing the user
back into onboarding.

### Main window size

The main window reopens with the size, position and maximized state it had when
last moved, resized or closed, kept in `<CATS_DESKTOP_DIR>/window-state.json`.
Saved bounds that no longer overlap a connected display, or hang off one, are
pulled back inside its work area.

Without saved bounds, the window takes 85% of the primary display's work area,
centered, kept between 1280×800 and 1680×1050. A work area smaller than 1280×800
opens the window maximized, with 85% of the work area as its restored size. The
window can be resized down to 960×600. Settings > Data > Reset Platform data also
returns the window to this default size and position.

In Chat, Work and Code, opening an Artifact Canvas collapses the sidebar to its
icon rail, and closing the canvas expands it again. This does not change the
saved sidebar preference. Expanding the sidebar while a canvas is open keeps it
expanded until the next canvas opens; a sidebar that was already collapsed stays
collapsed.

### Select Providers before Inventory

On Windows, macOS, and Linux, the first bootstrap page reads the connected
Runtime's static provider catalog. Select the providers you want, then save.
Installation and login are not prerequisites for saving. The Runtime writes its
active configuration before Desktop starts provider-specific inventory/checks.
You can explicitly save an empty selection and continue in idle mode.

Runtime owns `~/.cats/runtime/config/providers.yaml` (or the root selected by
`CATS_RUNTIME_DIR`). The complete example remains a reference. Existing custom
commands, API/agent targets, WSL/Docker variants, credentials references, comments,
and valid routing are preserved for retained targets. Hand edits are detected;
use Reload to validate and activate them before changing the selection in UI.
A stale save or removal of a target with running work returns a conflict.

Desktop uses Runtime's exact native helper eligibility. It checks Node/npm only
when a selected installer needs it and checks Ollama only for a selected local
loopback target. OpenClaw-only and API-only configurations need no CLI inventory.
Inventory and scans remain scoped after repair or install; ordinary product
pickers show usable selected targets, while repair surfaces retain unavailable
selected targets. Adding bundled helpers never changes user selection.

Installer helpers hold Runtime operation receipts until completion. Desktop
waits for active helpers before restarting Runtime, exiting, or handing off an
update. A dropped receipt release is retried on the next inventory/save/helper
interaction. The standalone aggregate readiness scripts remain manual operator
utilities; Desktop no longer runs an all-provider startup audit.

The Windows Node, Git, GitHub CLI and VC++ Runtime helpers support `-DryRun`
with `-Apply`, `-Upgrade` or `-Force`: they return `status: preview` and a plan
before elevation, downloads or installation. The macOS/Linux Node helpers do
the same with `--dry-run`. Remove the preview flag to apply the plan. Windows
installer exit `3010` is successful installation requiring a Windows restart;
Node, GitHub CLI and VC++ Runtime report `restart_required`, `restartRequired`
and a restart interruption instead of reporting failure or restarting Windows.

### Self-Hosted npm Package Smoke

To build a local npm tarball and optionally install it globally:

```powershell
.\scripts\windows\Pack-Install.ps1
```

```bash
./scripts/linux/pack-install.sh
./scripts/macos/pack-install.sh
```

This is the self-hosted host-package smoke path, not the Electron installer
path. It validates the `@cats-inc/cats-platform` package contract and the
current executable name `cats-platform`. The separate one-shot bootstrap
package target is `cats-one`.

After install, verify the executable contract with:

```bash
cats-platform --help
```

Running `cats-platform` still expects a reachable `cats-runtime`, using
`CATS_RUNTIME_BASE_URL` or the default `http://127.0.0.1:3110`.

### Self-Hosted Provider Helpers

`cats-platform` now also ships repo-owned Unix helper scripts for the
self-hosted provider baseline that used to live only in
`environment-bootstrap`.

Linux:

```bash
./scripts/linux/install-node.sh
./scripts/linux/setup-node-global-prefix.sh
./scripts/linux/install-codex.sh
./scripts/linux/install-antigravity.sh
./scripts/linux/install-grok.sh
./scripts/linux/install-copilot.sh
./scripts/linux/install-opencode.sh
./scripts/linux/install-kilo.sh
./scripts/linux/install-auggie.sh
./scripts/linux/install-pi.sh
./scripts/linux/install-claude-code.sh
./scripts/linux/install-cursor-agent.sh
./scripts/linux/install-goose.sh
./scripts/linux/install-junie.sh
./scripts/linux/install-kimi-code.sh
./scripts/linux/install-kiro-cli.sh
./scripts/linux/upgrade-cli-tools.sh
./scripts/linux/check-installation.sh --strict
```

macOS:

```bash
./scripts/macos/install-node.sh
./scripts/macos/setup-node-global-prefix.sh
./scripts/macos/install-codex.sh
./scripts/macos/install-antigravity.sh
./scripts/macos/install-grok.sh
./scripts/macos/install-copilot.sh
./scripts/macos/install-opencode.sh
./scripts/macos/install-kilo.sh
./scripts/macos/install-auggie.sh
./scripts/macos/install-pi.sh
./scripts/macos/install-claude-code.sh
./scripts/macos/install-cursor-agent.sh
./scripts/macos/install-goose.sh
./scripts/macos/install-junie.sh
./scripts/macos/install-kimi-code.sh
./scripts/macos/install-kiro-cli.sh
./scripts/macos/upgrade-cli-tools.sh
./scripts/macos/check-installation.sh --json
```

Coverage in this slice:

- host substrate install and upgrade for Node.js LTS (via nvm) and GitHub
  CLI (via Homebrew or a user-local tarball)
- Git via Homebrew on macOS; on Linux `install-git.sh` only checks and names
  the `apt-get`/`dnf`/`yum` install command, because these helpers never use
  sudo
- native CLI install and upgrade for Claude Code, Antigravity, Grok, Cursor
  Agent, Goose, Junie, Kimi Code, and Kiro
- npm global-prefix/PATH repair for user-scoped installs
- per-CLI npm-global install and upgrade for Codex, Copilot,
  OpenCode, Kilo, Auggie, and Pi (one script per CLI, no bulk install)
- self-hosted audit output for the same provider baseline, plus optional
  Ollama coverage when you pass `--include-local-models`, or serial collection
  when you pass `--serial`
- OpenClaw is not part of this local host audit because the catalog treats it
  as an `agent/gateway` backend rather than a host-local CLI/local-model target

Grok installs under `~/.grok/bin`, not `~/.local/bin`. Its helper persists the
correct PATH entry, detects only the `grok` command, and never treats a generic
`agent` command as Grok. After installation, run `grok login` or set
`XAI_API_KEY`. Uninstall removes only the fixed `grok` binary and adjacent
installer-owned `agent` alias; it preserves `~/.grok/auth.json`, sessions, and
configuration.

Kimi Code installs under `~/.kimi-code/bin` (`KIMI_INSTALL_DIR` replaces
`~/.kimi-code`). Its helpers count only that fixed path as installed, so a `kimi`
elsewhere on PATH, such as the archived Python kimi-cli or an npm build, is not
taken for it. After installation, run `kimi login`; mainland China accounts use
`kimi login --region mainland-cn`. Uninstall removes the binary and the previous
build the installer kept, and preserves `~/.kimi-code/config.toml`, credentials
and sessions. See [ADR-153](decisions/153-port-kimi-code-into-packaged-setup-and-the-provider-catalog.md).

These helpers are shipped as part of the npm package so self-hosted operators
can use them after `npm install` or `npx`. Supported helpers are also staged as
packaged Desktop setup assets.

Cross-platform JSON audit core:

- Unix `check-installation.sh --json` and Windows
  `Check-WindowsSetupReadiness.ps1 -Json` now share `helper`, `status`,
  `plannedActions`, `warnings`, and `interruptions`
- Windows additionally surfaces nested per-CLI detail under `nativeCliPack`
  and the host-installer probes under `nodeHost`, `githubCli` and `git`

### Windows Host Substrate Helpers

Windows ships repo-owned host substrate installers and per-CLI helpers for
non-wizard operational use:

```powershell
.\scripts\windows\Install-Node.ps1 -CheckOnly -Json
.\scripts\windows\Install-Node.ps1 -Apply        # self-elevates through UAC
.\scripts\windows\Install-GitHubCli.ps1 -Apply   # self-elevates through UAC
.\scripts\windows\Install-Git.ps1 -Apply         # self-elevates through UAC
.\scripts\windows\Install-Codex.ps1 -Apply
.\scripts\windows\Install-Codex.ps1 -Upgrade
.\scripts\windows\Install-Antigravity.ps1 -Apply
.\scripts\windows\Install-Grok.ps1 -Apply
.\scripts\windows\Install-Grok.ps1 -CheckOnly -Json
.\scripts\windows\Install-ClaudeCode.ps1 -Apply
.\scripts\windows\Check-WindowsSetupReadiness.ps1 -Json
```

Coverage in this slice:

- Node.js LTS and GitHub CLI host installers (winget primary, MSI fallback)
- Git for Windows host installer (winget primary, with the official x64 or
  ARM64 installer from the Git for Windows releases as fallback)
- per-CLI npm-global helpers for Codex, Copilot, OpenCode, Kilo,
  Auggie, and Pi (one script per CLI, no bulk install/uninstall)
- aggregate readiness audit composing the host installer, prefix helper,
  per-CLI helpers, and native provider helpers
- user-scoped Grok install/check/upgrade/force/uninstall against
  `%USERPROFILE%\.grok\bin\grok.exe`, with the same fixed-path alias safety as
  the Unix helpers
- user-scoped Kimi Code install/check/upgrade/force/uninstall against
  `%USERPROFILE%\.kimi-code\bin\kimi.exe`, with a bounded `kimi --version`
  probe, a Git Bash warning, and no Visual C++ runtime step

These helpers are repo-owned script surfaces and supported entries are staged
for the packaged setup wizard/bootstrap flow.

The Windows Claude helper recognizes browser/subscription sign-in through the
installed CLI's read-only `claude auth status --json` response, with a ten-second
timeout. It does not read credential files or return auth output. API-key setup
remains supported. The macOS/Linux native-provider checks report installation
readiness; that result alone is not an authentication check.

Desktop keeps a helper's previous result as history. A newer Runtime observation
for that same installed CLI updates the current recovery recommendation: missing
authentication keeps the sign-in action; an unknown result offers a read-only
verification check; a result that needs no authentication clears the sign-in
recommendation. Another provider's scan timestamp cannot settle this one.

### Manual Operator Matrix

- **Linux host**
  - Install: `./scripts/linux/install-node.sh` (when Node is missing) followed by per-CLI helpers like `./scripts/linux/install-codex.sh`, `./scripts/linux/install-antigravity.sh`, `./scripts/linux/install-grok.sh`, `./scripts/linux/install-claude-code.sh`, etc.
  - Check: `./scripts/linux/check-installation.sh --json`
  - Upgrade: `./scripts/linux/upgrade-cli-tools.sh`
- **macOS host**
  - Install: `./scripts/macos/install-node.sh` (when Node is missing) followed by per-CLI helpers like `./scripts/macos/install-codex.sh`, `./scripts/macos/install-antigravity.sh`, `./scripts/macos/install-grok.sh`, `./scripts/macos/install-claude-code.sh`, etc.
  - Check: `./scripts/macos/check-installation.sh --json`
  - Upgrade: `./scripts/macos/upgrade-cli-tools.sh`
- **Windows native host**
  - Install: `.\scripts\windows\Install-Node.ps1 -Apply` (when Node is missing) followed by per-CLI helpers like `.\scripts\windows\Install-Codex.ps1 -Apply`, `.\scripts\windows\Install-Antigravity.ps1 -Apply`, `.\scripts\windows\Install-Grok.ps1 -Apply`, `.\scripts\windows\Install-ClaudeCode.ps1 -Apply`, etc.
  - Check: `.\scripts\windows\Check-WindowsSetupReadiness.ps1 -Json`
  - Upgrade: invoke each per-CLI helper with `-Upgrade`

### Desktop Packaging Stage

To generate staged packaging outputs without changing the visible renderer UI:

```bash
npm run desktop:stage
```

Platform wrappers:

```powershell
.\scripts\windows\Build-DesktopPackage.ps1 -Platform windows
```

```bash
./scripts/linux/build-desktop-package.sh linux
./scripts/macos/build-desktop-package.sh macos
```

The current substrate writes:

- `build/desktop-packaging/desktop-package-plan.json`
- `build/desktop-packaging/shared/*`
- `build/desktop-packaging/shared/setup-assets/windows/*`
  - Node.js LTS host installer (`Install-Node.ps1`), GitHub CLI host
    installer (`Install-GitHubCli.ps1`), Git host installer
    (`Install-Git.ps1`), npm prefix helper, the shared
    `_NpmCliInstaller.ps1` and per-CLI npm installers (Codex, Copilot,
    OpenCode, Kilo, Auggie, Pi), the native provider installers
    (Claude Code, Antigravity, Cursor Agent, Goose, Junie, Kiro), the Ollama
    local-model installer, the Windows readiness audit, and the shared
    `_HiddenProcess.ps1` / `_PackagedUninstall.ps1` support scripts
- `build/desktop-packaging/shared/setup-assets/linux/*`
  - Node.js LTS host installer (`install-node.sh`), GitHub CLI host
    installer (`install-github-cli.sh`), Git host helper (`install-git.sh`),
    npm prefix helper, per-CLI npm installers (Codex, Copilot, OpenCode, Kilo,
    Auggie, Pi), Claude/Antigravity/Cursor/Goose/Junie/Kiro native installers,
    and the Linux readiness audit
- `build/desktop-packaging/shared/setup-assets/macos/*`
  - Node.js LTS host installer (`install-node.sh`), GitHub CLI host
    installer (`install-github-cli.sh`), Git host helper (`install-git.sh`),
    npm prefix helper, per-CLI npm installers (Codex, Copilot, OpenCode, Kilo,
    Auggie, Pi), Claude/Antigravity/Cursor/Goose/Junie/Kiro native installers,
    and the macOS readiness audit
- `build/desktop-packaging/shared/setup-assets/linux/provider-cli-common.sh`
- `build/desktop-packaging/shared/setup-assets/linux/node-cli-common.sh`
- `build/desktop-packaging/shared/setup-assets/macos/provider-cli-common.sh`
- `build/desktop-packaging/shared/setup-assets/macos/node-cli-common.sh`
- `build/desktop-packaging/shared/setup-assets/manifest.json`
- `build/desktop-packaging/targets/<target>/installer-manifest.json`

The staged `desktop-package-plan.json` now also carries
`installer.providerSetup.helperCatalog`, which is the machine-readable catalog
of bundled setup helpers, supported operations, packaged relative paths, and
elevation expectations consumed by the desktop host bridge. Target installer
manifests now scope that catalog down to the assets for the current target
platform.

Packaged npm-provider installs follow npm's normal engine policy. Cats does not
add `--engine-strict` to provider installs: a transitive dependency can declare
an older Node upper bound even when the CLI supports the installed LTS. An
explicit user `engine-strict` setting remains effective. The separate npm
self-update still enforces npm's own Node engine requirements.

For npm versions that expose `allow-scripts`, each provider install or Repair
passes a one-off approval for the selected package at its resolved exact version.
This does not persist approvals or authorize all transitive dependency scripts;
older npm retains its normal behavior. Other user policies, including
`ignore-scripts`, remain effective. After mutation, both the npm package version
and a successful, bounded CLI `--version` response must match before reporting
ready. This proves basic startup, not authentication or a model turn. Use Repair
to rerun installation for an already-current package whose script was previously
skipped; an ordinary no-op install/upgrade does not repair it.

Isolated Windows install verification uses Node 26.13.0/npm 11.20.0: Cline 3.0.74,
OpenCode 1.19.5 and Kilo 7.8.27 install and pass their command-version probes.
Cline's `@sap/xsenv@6.2.2` engine warning remains visible without becoming a
Cats-added hard failure. See the upstream [Cline install instructions](https://docs.cline.bot/getting-started/installing-cline)
and [npm engine/script policy](https://docs.npmjs.com/cli/v11/using-npm/config/).

The same staged contract now also carries
`installer.providerSetup.localProviders`, which freezes the current packaged
local-provider rollout:

- current packaged path: Claude Code, Antigravity, Cursor Agent, Goose, Junie,
  and the repo-owned Kiro path across Windows/macOS/Linux
- Windows keeps the bundled Ollama local-model runtime helper

This is intentionally a staging layer, not the final signed-installer
publication step.

### Windows Installer Build

For an actual Windows installer that can be test-installed:

```bash
npm run desktop:package:windows
```

```powershell
.\scripts\windows\Build-WindowsInstaller.ps1
```

This currently uses `electron-builder` with the `NSIS` target for x64 and arm64
and writes:

- `release/Cats-0.1.0-setup-x64.exe` and `release/Cats-0.1.0-setup-arm64.exe`
  style installer output
- `release/win-unpacked/` and `release/win-arm64-unpacked/` for unpacked
  verification

Pass `-- --arch x64` (or `arm64`) to the npm script to build one architecture.

### macOS / Linux Installer Builds

Unsigned or test-package builds for the Unix desktop targets now use the same
staged desktop packaging substrate:

```bash
npm run desktop:package:macos
npm run desktop:package:linux
```

Platform wrappers:

```bash
./scripts/macos/build-macos-installer.sh
./scripts/linux/build-linux-installer.sh
```

Current intent:

- macOS uses `electron-builder` targets configured for `dmg`, `pkg`, and `zip`
- Linux uses `electron-builder` targets configured for `AppImage`, `deb`, and
  `tar.gz`
- these are unsigned/test-package paths for now
- Windows remains the only platform with a repo-owned post-install smoke check
  in this slice

Unix smoke-check entrypoints:

```bash
./scripts/macos/test-macos-package-smoke.sh
./scripts/linux/test-linux-package-smoke.sh
```

Those validate the unpacked `electron-builder` outputs:

- macOS default: `release/mac-universal/Cats.app`
- Linux default: `release/linux-unpacked/`
- bundled sidecars, packaged setup assets, and platform-scoped installer
  contract truth

### Composer Voice Input Permissions

The packaged desktop composer microphone button uses platform-native speech
recognition where Cats has a host-owned helper:

- macOS uses the bundled Swift helper under `resources/native/macos-stt/`.
  The helper requests Speech Recognition and Microphone permission, enforces
  on-device recognition, and fails closed when the requested locale does not
  support on-device recognition. A denied Speech Recognition and a denied
  microphone are separate toasts, each with an "Open System Settings" action
  for its own Privacy & Security pane (ADR-147).
  Fresh-profile validation must confirm whether macOS TCC attributes those
  prompts to the app bundle or the spawned helper binary before release.
- The same helper's `--request-screen-capture` mode asks macOS for Screen
  Recording once per run, the first time a screenshot is refused (Electron
  reports a never-asked app as `denied`, so any refusal asks). On a fresh profile, check that Cats (not the helper) then
  appears in Privacy & Security > Screen & System Audio Recording, and that the
  toast's "Open System Settings" opens that pane. A grant applies after
  restarting Cats.
- With start at login on, check Settings > Desktop on a Mac where General >
  Login Items has Cats switched off: the page shows a toast whose action opens
  Login Items.
- Windows uses the bundled WinRT helper under `resources/native/windows-stt/`.
  The installer publishes this helper self-contained, so users do not need to
  install the .NET 8 runtime separately.
  This helper uses a predefined dictation topic constraint. Microsoft documents
  that this grammar is processed by an online service and requires Settings >
  Privacy & Security > Speech > Online speech recognition to be enabled, as
  well as separate microphone access. Installing a local speech pack does not
  make this dictation path offline. If you do not want to enable Microsoft
  online speech, leave the setting off; this Cats voice-input path is not a
  local alternative. Cats currently reports `mode: 'unknown'` and shows a
  conservative privacy badge; that badge does not establish where a particular
  utterance was processed. See [Microsoft's speech-recognition guide](https://learn.microsoft.com/en-us/windows/apps/develop/input/speech-recognition)
  and [language guide](https://learn.microsoft.com/en-us/windows/apps/develop/input/specify-the-speech-recognizer-language).

  **Known issue in installed Desktop 0.5.5 (reported 2026-09-27):** With Online
  speech recognition off, clicking the composer microphone showed the toast
  "Voice input is not available on this device" (Traditional Chinese:
  "此裝置無法使用語音輸入"). Turning the setting on allowed the button to enter its
  red listening state, but spoken words did not appear in the composer. The red
  state means the helper reported ready; it does not prove a transcript was
  produced. The cause of the missing transcript has not been isolated.
- Linux has no v1 native STT helper. The Electron renderer keeps the existing
  Web Speech fallback reachable so the microphone button can show the existing
  unavailable/error toast instead of silently disappearing.

### Windows Post-Install Smoke Check

After running the installer on a Windows machine, validate the installed app
with:

```powershell
.\scripts\windows\Test-WindowsInstallerSmoke.ps1
```

Default assumptions:

- install root: `%LOCALAPPDATA%\Programs\Cats`
- host state path: `%USERPROFILE%\.cats\desktop\state.json`
- platform data path: `%USERPROFILE%\.cats\platform`

If you installed to a different directory, pass overrides:

```powershell
.\scripts\windows\Test-WindowsInstallerSmoke.ps1 -InstallRoot 'C:\Program Files\Cats'
```

For custom state roots, pass `-HostStatePath` and `-PlatformDir`; the defaults
also honor `CATS_DESKTOP_DIR` and `CATS_PLATFORM_DIR`.

What the smoke-check confirms:

- `Cats.exe` exists
- bundled `cats` and `cats-runtime` sidecar assets exist under `resources/`
- the bundled Windows npm prefix helper exists under `resources/desktop/setup-assets/`
- the bundled Windows native CLI pack helper exists under `resources/desktop/setup-assets/`
- the bundled Windows native Claude Code installer exists under `resources/desktop/setup-assets/`
- the bundled Windows native Cursor installer exists under `resources/desktop/setup-assets/`
- the bundled Windows native Goose installer exists under `resources/desktop/setup-assets/`
- the bundled Windows native Junie installer exists under `resources/desktop/setup-assets/`
- the bundled Windows WSL prerequisite preflight helper exists under `resources/desktop/setup-assets/`
- the bundled Windows Docker Desktop installer exists under `resources/desktop/setup-assets/`
- the bundled Windows setup readiness audit helper exists under `resources/desktop/setup-assets/`
- the packaged `desktop-package-plan.json` still advertises the Windows NSIS
  target
- launching the installed app refreshes the persisted desktop-host state file
  and reaches a stable bootstrap phase
- clean-install launch provisions a reusable platform auth session secret before
  the first-admin setup form is submitted

If startup still fails after install, capture these artifacts before retrying:

- `%USERPROFILE%\\.cats\\desktop\\state.json`
- `%USERPROFILE%\\.cats\\desktop\\logs\\cats-runtime.log`
- `%USERPROFILE%\\.cats\\desktop\\logs\\cats.log`
- `%USERPROFILE%\\.cats\\platform\\state\\platform-onboarding-history.json`

Use `-SkipLaunch` if you only want file/layout verification.

Current limitations of the first real installer slice:

- unsigned build
- icon set is generated from `assets/app-icon-silhouette.svg`; refresh it with `npm run desktop:icons` for the default circular avatar-style outputs, or use `npm run desktop:icons -- --shape square` to switch back to square outputs. Packaging consumes whatever files are already present and does not regenerate icons during build.
- update install/apply remains manual
- self-update is only advertised by an official release build whose platform
  has passed its signed old-to-new upgrade gate. Local packaging never embeds
  the release descriptor the host requires, so packaged local builds show no
  update controls
- full elevation/relaunch resume across installer interruptions is still a
  follow-on beyond the current bounded host bridge

## Common Issues

### Issue 1: `/health` returns `503`

**Solution**: Confirm `cats-runtime` is running and `CATS_RUNTIME_BASE_URL` is
correct.

### Issue 2: Runtime still unavailable even though `cats-runtime` is up

**Solution**: Verify the chosen provider CLI is installed and reachable from
the `cats-runtime` process, and confirm any required local session directories
or databases are accessible.

### Issue 3: Renderer cannot load app-shell data

**Solution**: Ensure `npm run dev:server` is running. Vite proxies `/api` to the
Node server on port `8181`.

### Issue 4: Channel selection or creation does not persist

**Solution**: Check whether `CATS_PLATFORM_DIR` points to a writable directory.
The app writes product state to `<CATS_PLATFORM_DIR>/state/chat-state.local.json`
and defaults to `~/.cats/platform/state/chat-state.local.json`.

### Issue 5: Channel activation fails immediately

**Solution**: Confirm `cats-runtime` is reachable, then verify the chosen
provider/model execution target is supported by the runtime backend. Activation
errors are also persisted into the channel transcript.

### Issue 6: Telegram needs a public webhook URL during local development

**Solution**: The current Telegram MVP is webhook-based, so run one of the
startup helpers from `scripts/windows/`, `scripts/linux/`, or
`scripts/macos/` if you want local webhook development. Tailscale Funnel is
the cheaper default; ngrok is also supported. The helper can keep the local
built `cats` server and public ingress alive at login. Webhook registration is
still product-owned and should be managed from `Settings > Cats`.

Longer-term direction: polling-first Telegram setup should remove this public
URL requirement for the default onboarding path, while keeping these helpers as
an optional advanced mode.

### Issue 7: Desktop host fails before showing the bootstrap page

**Solution**: Confirm these built assets exist:

- `build/server/index.js`
- `build/renderer/index.html`
- `build/desktop/main.js`
- sibling `../cats-runtime/build/runtime/index.js`

If you changed any desktop-host paths, re-check the corresponding
`CATS_DESKTOP_*` overrides.

### Issue 8: Closing the desktop window does not stop local services

**Solution**: This is now controlled by the host lifecycle contract. By
default Cats Desktop keeps tray mode enabled, so closing the window hides the
app and keeps `cats-runtime` + `cats` alive in the background. You can change
this in `Settings -> Desktop Startup` by turning off the system tray option; in
that mode closing the window quits the app. The tray menu and recovery surface
still expose an explicit `Quit Cats` action when tray mode is enabled. For CI
or managed deployments that must always quit on close, set
`CATS_DESKTOP_FORCE_QUIT_ON_CLOSE=true`.

### Issue 9: `Electron failed to install correctly`

**Solution**: npm 12 blocked the `electron` postinstall, so
`node_modules/electron/dist/` was never populated. Confirm `electron` is listed
under `allowScripts` in `package.json`, then run `npm rebuild electron`.
Re-running `npm install` is not enough once the package is already installed.
See `Dependency install warnings` under `Installation`.

---

*Last updated: 2026-11-09*
