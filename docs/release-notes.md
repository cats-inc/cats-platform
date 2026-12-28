# Release Notes

> Operator-facing behavior changes and migration notes for Cats Platform.

## 2026-12-28 — Desktop 0.18.6 standard preview fixes sign-in after LAN pairing

- After you enable mobile pairing on the local network, you can sign back in
  when your Desktop session expires. Previously, Cats could reject its own
  window before checking your password and report that sign-in was blocked.
  You can keep pairing enabled and use your existing account.
- When the server listens on all interfaces, the default browser origin now
  uses the loopback address and port that Desktop and the CLI open. LAN
  browser addresses still need explicit permission. If you set
  `CATS_AUTH_ALLOWED_BROWSER_ORIGINS`, include the Desktop origin in that
  list (normally `http://127.0.0.1:8181`). An existing override still applies.
- Upgrading from 0.18.5 requires no profile or configuration migration.
  The App SDK remains at 1.9.0.
- **Source selection:** cats-runtime@070817d4d802d174424cd8e2d8531b4f0bcaa1b3; main@070817d4d802d174424cd8e2d8531b4f0bcaa1b3.
- Platform main at selection is `092fc00f978d8379e6c608e649f045b2e44972bf`
  including [#511](https://github.com/cats-inc/cats-platform/pull/511).
  Runtime stays on the 0.7.0 source line. The [App lock](../config/desktop-apps.lock.json)
  pins Usage 0.5.4 from cats-apps@714c3dc1a393b6e4488ec8c6de5e1df1831925e8.
  The [preview plugin lock](../config/desktop-plugins.lock.json) pins Agency 0.1.0
  and the [feature pack lock](../config/desktop-feature-packs.lock.json) pins
  Linux dictation 0.1.0 for x64 and arm64. Producer main revisions at selection
  are cats-apps@06270bd9cefc64f02c19fa56811c593cda2d1300
  and cats-plugins@75ea323acf580c4bc6f5ef3d13e370964849a7f5.
  The mobile lockfile SHA-256 is
  `36929a0b320d783cd9a23e45d7ec4e3e6f698761895d6cb0a96aad16b3b6014e`.
  The shared UI tarball SHA-256 is
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
- The standard preview runs from `release/v0.18.6` after CI passes on the
  frozen commit. Expected trust is signed and notarized on macOS, unsigned
  on Windows because no certificate is available, and n/a on Linux.
  Standard preview installations of 0.18.5 can self-update on macOS with
  the same Developer ID team, on Windows without a publisher requirement
  and on Linux through the matching architecture feed. The workflow checks
  packaged startup, App activation, mobile pairing, source receipts and
  update feeds. The `v0.18.6` GitHub Release and workflow run record the results.

## 2026-12-27 — Desktop 0.18.5 standard preview refreshes the model lists of eight CLIs

- The model lists of eight CLIs match the versions checked on 2026-12-26:
  Codex 0.180.0, Claude Code 2.1.358, Antigravity 1.6.4, Grok 1.0.116,
  Muse 1.5.5, Kimi Code 2.11.0, GitHub Copilot 1.0.129 (Copilot Pro) and
  Cursor 2026.12.23. Grok's models are unchanged.
  - Codex adds GPT-6.3 Astra, GPT-6.2 Astra and GPT-6.2 Sol. GPT-6.3 Astra
    is now first in its list.
  - Claude's `opus` and `sonnet` run Opus 5.6 and Sonnet 5.6 from Claude Code
    2.1.354 on. An older Claude Code runs an earlier model under those names,
    5.5 just before that version. Opus 5.5 and Sonnet 5.5 are separate entries.
  - Antigravity adds Gemini Neon, Gemini Carbon, Gemini Helium and two
    Orchestrators. Gemini Neon is now first in its list.
  - Muse adds muse-ember-1.1, and Kimi Code adds K3.2 Flash.
  - Copilot adds five models, and its default is now GPT-5.6 Luna.
  - Cursor adds fourteen model families.
- An older CLI can refuse a new model. Update the CLI if that happens.
- **Some saved models must be chosen again.** Fourteen entries that these CLIs
  no longer offer are gone from the lists, and Cursor's Gemini Carbon, Gemini
  Hydrogen, Gemini Argon and Claude Opus 4.8 have new entry IDs. Desktop does
  not replace the model saved for a Cat or an existing chat. If one still has
  one of these, a new session does not start and the message names the model.
  Choose a listed model there. A new chat that remembered one of these starts
  from the provider's default model instead. The removed entries are:
  - Codex GPT-5.6-Sol and GPT-5.6-Terra, and Claude Sonnet 4.6;
  - Antigravity Gemini 4 Argon, which was first in its list, Orchestrator
    (Argon), Gemini 3.8 Flash and GPT-OSS 120B;
  - Copilot GPT-5.6 Terra, which was its default, Gemini 3.8 Flash, Grok 4.6,
    MAI-Code-1.1-Flash and Kimi K3;
  - Cursor Claude Sonnet 4.5 and GPT-5 Mini.
- Antigravity images now use Gemini Helium, because Antigravity 1.6.4 refuses
  the earlier Gemini 3.8 Flash. An older Antigravity CLI may not know Gemini
  Helium. Update it before you make images.
- A Cat image permission that uses Antigravity stops until you renew it: open
  the Cat's image settings, check the image provider and select Save
  permission. The card now says when this is needed. Before this version,
  such a permission could not be saved again without first choosing another
  provider. In Studio, make a new image instead of repeating one made with
  the earlier model.
- The listed models were not run one by one. Gemini Helium made two test
  images before the final change to how Runtime reads Antigravity's events.
  That change was checked with recorded events and tests only.
- Upgrading from 0.18.4 requires no profile or configuration migration.
  The App SDK remains at 1.9.0.
- **Source selection:** cats-runtime@070817d4d802d174424cd8e2d8531b4f0bcaa1b3; main@070817d4d802d174424cd8e2d8531b4f0bcaa1b3.
- Platform main at selection is `b4eab5dadcda766a4cc034b6acb1a38083be82eb`.
  The release adds the image permission fix and this version change to it.
  The bundled Runtime uses the 0.7.0 source line including cats-runtime#247.
  The [App lock](../config/desktop-apps.lock.json) selects Usage 0.5.4,
  the [preview plugin lock](../config/desktop-plugins.lock.json) selects
  Agency 0.1.0 and the [feature pack lock](../config/desktop-feature-packs.lock.json)
  pins Linux dictation 0.1.0 for x64 and arm64. The producer main revisions
  reviewed at selection are cats-apps@06270bd9cefc64f02c19fa56811c593cda2d1300
  and cats-plugins@75ea323acf580c4bc6f5ef3d13e370964849a7f5.
  The mobile lockfile SHA-256 is
  `36929a0b320d783cd9a23e45d7ec4e3e6f698761895d6cb0a96aad16b3b6014e`.
  The shared UI tarball SHA-256 is
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
- The standard preview runs from `release/v0.18.5` after CI passes on the
  frozen commit. The expected trust is signed and notarized on macOS,
  unsigned on Windows because no certificate is available, and n/a on Linux.
  Standard preview installations of 0.18.4 can self-update on macOS with the
  same Developer ID team, on Windows without a publisher requirement and on
  Linux through the matching architecture feed. The workflow checks packaged
  startup, App activation, Mobile pairing, source receipts and updater metadata.
  The `v0.18.5` GitHub Release and its workflow run provide the verification results.

## 2026-12-25 — Desktop 0.18.4 standard preview limits background agent launches

- Runtime starts a configured ACP agent, such as Devin, each time it lists that
  agent's sessions in the background. In 0.18.3 a visible Runtime Dashboard
  repeated this as often as every five seconds, up to 720 launches an hour for
  each agent, and Devin keeps a log file for every launch. Background listings
  of an agent are now at least one minute apart, also while the Dashboard is
  visible or an external session is active.
- While idle, the gap between agent listings grows to 30 minutes instead of
  five. The startup listing and the Dashboard's Scan action still run
  immediately. Native CLI stores such as Cursor keep the 0.18.3 intervals, and
  explicit scan intervals still take precedence.
- Agent sessions started outside Cats can take about a minute to appear while
  the Dashboard is visible and about 30 minutes while idle. Between listings, a
  session that is active outside Cats can show as inactive.
- Before resetting, resuming, deleting or waking an external session with stale
  activity data, Runtime still checks whether it is idle. For an agent session
  this check usually launches the agent once, so the action can take a little
  longer. If the session is active or cannot be confirmed, the action is
  refused. Refresh the session list and retry once the session is idle.
- Cats does not remove logs that Devin has already written. On Linux they are in
  `~/.local/share/devin/cli/logs`.
- Upgrading from 0.18.3 requires no profile or configuration migration.
  The App SDK remains at 1.9.0.
- **Source selection:** cats-runtime@06c95af0c8fd25c8d9ba2a24f205454a25571835; main@06c95af0c8fd25c8d9ba2a24f205454a25571835.
- Platform main at selection is `0921a2354b66b0d5674806ab1f3dc87e917bf5b2`.
  The bundled Runtime uses the 0.7.0 source line including cats-runtime#246.
  The [App lock](../config/desktop-apps.lock.json) selects Usage 0.5.4,
  the [preview plugin lock](../config/desktop-plugins.lock.json) selects
  Agency 0.1.0 and the [feature pack lock](../config/desktop-feature-packs.lock.json)
  pins Linux dictation 0.1.0 for x64 and arm64. The producer main revisions
  reviewed at selection are cats-apps@06270bd9cefc64f02c19fa56811c593cda2d1300
  and cats-plugins@75ea323acf580c4bc6f5ef3d13e370964849a7f5.
  The mobile lockfile SHA-256 is
  `36929a0b320d783cd9a23e45d7ec4e3e6f698761895d6cb0a96aad16b3b6014e`.
  The shared UI tarball SHA-256 is
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
- The standard preview runs from `release/v0.18.4` after CI passes on the
  frozen commit. The expected trust is signed and notarized on macOS,
  unsigned on Windows because no certificate is available, and n/a on Linux.
  Standard preview installations of 0.18.3 can self-update on macOS with the
  same Developer ID team, on Windows without a publisher requirement and on
  Linux through the matching architecture feed. The workflow checks packaged
  startup, App activation, Mobile pairing, source receipts and updater metadata.
  The `v0.18.4` GitHub Release and its workflow run provide the verification results.

## 2026-12-16 — Desktop 0.18.3 standard preview reduces idle CPU use

- Runtime checks idle sessions less often, reuses summaries of unchanged Codex
  logs and watches local Cursor stores for changes. The default scan interval
  grows from five seconds to at most one minute for native stores and five
  minutes for ACP agents. Active work and a visible Dashboard keep the short
  interval. Explicit scan intervals still take precedence.
- Before resetting, resuming or deleting an external session with stale activity
  data, Runtime checks whether it is still idle. If it is active or its status
  cannot be confirmed, the request returns HTTP 409. Refresh the session list
  and retry once the session is idle.
- Concurrent native npm checks with the same timeout share a package listing.
  This reduces process launches when checking which tools are available.
- When no session holds a standing grant, Desktop waits up to 25 seconds for
  Runtime to notify it. A new grant wakes the waiting request immediately.
  Active grants keep the 1.5-second refresh interval. Stop interrupts an idle
  wait and checks the current grants before reporting success.
- The source candidate launcher preserves the Wayland session type so Electron
  can select native Wayland on GNOME Remote Login desktops.
- Upgrading from 0.18.2 requires no profile or configuration migration.
  The App SDK remains at 1.9.0.
- **Source selection:** cats-runtime@fdb62d4f6bcc121f613d5e5513864d13c880751d; main@fdb62d4f6bcc121f613d5e5513864d13c880751d.
- Platform main at selection is `3aadbc7b2ccf078c2de3521c83529423df84bf60`.
  The bundled Runtime uses the 0.7.0 source line including cats-runtime#245.
  The [App lock](../config/desktop-apps.lock.json) selects Usage 0.5.4,
  the [preview plugin lock](../config/desktop-plugins.lock.json) selects
  Agency 0.1.0 and the [feature pack lock](../config/desktop-feature-packs.lock.json)
  pins Linux dictation 0.1.0 for x64 and arm64. The producer main revisions
  reviewed at selection are cats-apps@06270bd9cefc64f02c19fa56811c593cda2d1300
  and cats-plugins@75ea323acf580c4bc6f5ef3d13e370964849a7f5.
  The mobile lockfile SHA-256 is
  `36929a0b320d783cd9a23e45d7ec4e3e6f698761895d6cb0a96aad16b3b6014e`.
  The shared UI tarball SHA-256 is
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
- The standard preview runs from `release/v0.18.3` after CI passes on the
  frozen commit. The expected trust is signed and notarized on macOS,
  unsigned on Windows because no certificate is available, and n/a on Linux.
  Standard preview installations of 0.18.2 can self-update on macOS with the
  same Developer ID team, on Windows without a publisher requirement and on
  Linux through the matching architecture feed. The workflow checks packaged
  startup, App activation, Mobile pairing, source receipts and updater metadata.
  The `v0.18.3` GitHub Release and its workflow run provide the verification results.

## 2026-12-13 — Desktop 0.18.2 standard preview fixes idle crashes

- Desktop reuses its system tray menu when background service updates leave the
  menu state and locale unchanged. This prevents repeated menu allocations from
  exhausting the Electron main process heap while Cats is idle. Download progress
  continues to update the tooltip independently.
- In a macOS comparison with Electron 41.2.0, 12,000 identical tray updates grew
  the original JavaScript heap from 3.46 MiB to 84.75 MiB after garbage collection.
  The corrected controller stayed near 3.56 MiB.
- Updating from Desktop 0.18.1 requires no state migration. The App SDK remains
  at 1.9.0.
- **Source selection:** cats-runtime@a1f898a2acf04d925171ae12d88b18cbe20538d7; main@a1f898a2acf04d925171ae12d88b18cbe20538d7.
- Platform main at selection is `3f0195aa4de57a2109eed1ae0e8cb7914287ed6c`.
  The release bundles Runtime 0.7.0, Usage 0.5.4 from the
  [App lock](../config/desktop-apps.lock.json) and Agency 0.1.0 from the
  [preview plugin lock](../config/desktop-plugins.lock.json). The
  [feature pack lock](../config/desktop-feature-packs.lock.json) pins Linux
  dictation 0.1.0. The mobile lockfile SHA-256 is
  `36929a0b320d783cd9a23e45d7ec4e3e6f698761895d6cb0a96aad16b3b6014e`.
  The shared UI tarball SHA-256 is
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
- The standard preview runs from the frozen source on `release/v0.18.2` after
  exact-source CI. macOS is expected to be signed and notarized, Windows unsigned
  because a signing certificate is unavailable, and Linux signing is n/a.
  Under this profile, 0.18.1 standard preview installs can self-update on macOS
  with the same Developer ID team, on Windows without a publisher requirement,
  and on Linux from the matching architecture feed.
  The workflow verifies packaged startup, App activation, Mobile pairing,
  source receipts and updater metadata before publication. Results are in the
  `v0.18.2` GitHub Release and its workflow run.

## 2026-11-28 — Desktop 0.18.1 standard preview with local and remote Expo Go pairing

- Desktop installers for macOS, Windows and Linux include the iOS and Android
  Cats Mobile exports. This fixes the `mobile_bundle_not_found` response when
  scanning the QR code in Settings › Desktop › Mobile pairing. When a LAN
  address is available and the export is incomplete, Settings reports the
  missing mobile files.
- Settings › Desktop offers a separate remote Expo Go QR when Desktop Remote
  Access has a connected ngrok URL or a configured external HTTPS origin such
  as Tailscale Serve or Funnel. A reachable trusted overlay address is used
  when there is no HTTPS origin. The manifest keeps bundle and asset
  downloads and Mobile API calls on the origin the phone scanned.
- Cats Mobile uses Expo 58.1.0 and React Native 0.88.1 for the current
  Expo Go SDK 58. The mobile lockfile SHA-256 is
  `36929a0b320d783cd9a23e45d7ec4e3e6f698761895d6cb0a96aad16b3b6014e`.
  Desktop serves plain JavaScript and an Expo Updates manifest for a static
  application. The phone needs Expo Go for SDK 58.
  [Expo Go downloads](https://expo.dev/go)
- Desktop includes main's first-run GitHub CLI installer recovery for macOS and
  Linux (cats-platform#503). The App SDK stays at 1.9.0. Updating from 0.18.0
  requires no state migration.
- **Source selection:** cats-runtime@a1f898a2acf04d925171ae12d88b18cbe20538d7; main@a1f898a2acf04d925171ae12d88b18cbe20538d7.
- Platform main at selection is `c9501d7a7070a9ab4265cfc6dae9d9e528cbc4e2`.
  Runtime 0.7.0, the [bundled App lock](../config/desktop-apps.lock.json) for
  Usage 0.5.4, the [plugin lock](../config/desktop-plugins.lock.json) for Agency
  0.1.0 and the [feature pack lock](../config/desktop-feature-packs.lock.json)
  for Linux dictation 0.1.0 retain the releases, URLs and hashes in 0.18.0.
  The shared UI tarball SHA-256 is
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
- Freeze the bump commit in `release/v0.18.1`. The standard-profile Desktop
  preview is triggered by `desktop-release.yml` after exact-source CI.
  Expected artifact trust is macOS signed and notarized, Windows unsigned
  without a certificate, and Linux n/a. The release workflow checks each
  unpacked target for both manifests, bundle downloads and referenced asset
  files and third-party notices, plus packaged startup, signatures, source
  receipts and update metadata.
  Local Expo Go acceptance opened Cats Mobile in iOS simulator 58.0.7 over
  HTTP and test HTTPS, and in Android emulator 58.0.6 over HTTP. Both used
  isolated test profiles. The packaged checks verify both exports and the
  Desktop responses that supply them.
- Publication results are in the `v0.18.1` GitHub Release and its workflow run.

## 2026-11-17 — Platform npm and Desktop 0.18.0 standard preview: Clowders and Catteries, Linux dictation and dictation language

Selected distribution: Desktop **0.18.0 standard-profile preview** and Platform
npm **0.18.0** with explicit `latest`, from one frozen bump commit. App SDK
**1.9.0**, bundled **Usage 0.5.4**, preview-only **Agency 0.1.0** installer, and
the downloadable Linux feature pack **linux-stt 0.1.0**. This is a feature minor:
it adds stored data that 0.17.x does not read and moves the bundled Runtime to
0.7.0; see Compatibility and upgrade boundary.

- **Clowders and Catteries (SPEC-103, ADR-100).**
  - Platform keeps Clowders, Catteries and their memberships in a new
    directory file, `chat-state.local.directory.json` beside the chat state
    (schema 1). A group never owns a Cat. Deleting a Clowder ends its
    memberships, deleting a Cattery keeps its Clowders without a Cattery, and
    deleting a Cat removes it from every group. Cattery memberships are never
    temporary. (cats-platform#482)
  - `/api/platform/directory`, `/api/platform/clowders` and
    `/api/platform/catteries` create, rename and delete groups, change members
    and move a Cat between Clowders; every successful change answers with the
    whole directory view. The app shell's lobby lists Clowders and Catteries.
    (cats-platform#486)
  - Cats Directory gains a Clowder canvas (members, lead, status and end date,
    move or also add, delete) and a Cattery canvas with direct members and a
    draggable org chart. Ctrl (Option on macOS) adds instead of moving, and each
    card's menu offers the same move for keyboards. Both appear in the Directory
    sidebar and on their home pages, and a Cat's profile lists its groups.
    (cats-platform#488–#490, cats-platform#497)
  - A temporary member's end date is saved on blur, Enter or when its menu
    closes, and membership lasts through the whole end day.
    (cats-platform#489, cats-platform#494)
  - Platform data reset removes the directory file and says so.
    (cats-platform#482)
- **Cats Mobile source.** The mobile client lists, opens, creates, edits and
  deletes Clowders and Catteries, and creates, edits, archives, recovers and
  deletes Cats, with Direct message from a Cat's screen.
  (cats-platform#491, cats-platform#499–#501) Neither the Desktop installers
  (`CATS_SKIP_MOBILE`) nor the npm package carry the mobile bundle; the server
  APIs it uses are included.
- **Linux dictation through a feature pack (SPEC-145, ADR-154).**
  - Desktop's lock pins `linux-stt` 0.1.0 from the cats-plugins release
    `linux-stt-v0.1.0`: a whisper.cpp helper with the multilingual
    `ggml-base-q5_1` model, for Linux x64 and arm64, needing glibc 2.35 and
    `libpulse.so.0`. Nothing downloads until the owner asks.
    (cats-platform#485, cats-platform#487, cats-platform#493, cats-platform#495)
  - On Linux the composer's microphone dictates through that pack. The first
    click without it explains and opens Settings › Desktop › Optional
    downloads, keeping the draft. That section shows the size, source, licenses
    and the on-device promise, and downloads, pauses, resumes, verifies,
    checks, updates and removes the pack. A download resumes with HTTP `Range`,
    and the archive's SHA-256 and manifest decide before anything is activated.
  - Recording stops after 30 seconds with a warning at 25. The microphone shows
    "Transcribing…" until the text arrives, and Escape cancels.
  - Linux waits 3 seconds for the helper to be ready and 60 seconds for the
    transcript (SPEC-145 FR-D4), from the reference-board measurement in
    PLAN-138.
  - The Desktop renderer no longer falls back to Web Speech, which never
    transcribed in Electron; without a native voice bridge there is no
    microphone button. The browser deployment is unchanged.
  - Platform data reset keeps downloaded packs.
- **Dictation language (SPEC-146).** Settings › Desktop › Voice input has one
  Dictation language select on every platform. Automatic uses the system
  language on macOS and Windows and detects the language on Linux. macOS and
  Windows list their languages through the helpers' new `--list-languages`;
  Linux lists the pack's languages once it is usable. The display language no
  longer chooses the dictation language. (cats-platform#498)
- **Catalog bases (Runtime SPEC-045).** Desktop reads, caches and saves a model
  selection's catalog basis, and the picker shows a "List basis" select before
  Model when a target has two or more bases. Every target in Runtime 0.7.0
  still has a single basis (0.7.0 adds Kimi's global region), so pickers and
  saved selections look the same today. (cats-platform#496)
- **Repository CI.** Root agent instruction files count as documentation, a
  green run of the same code is reused, and `npm-publish.yml` skips its test
  gate only after a passing main CI run that tested that code. Nothing in the
  package changes. (cats-platform#492)
- **Source selection:** cats-runtime@a1f898a2acf04d925171ae12d88b18cbe20538d7; main@a1f898a2acf04d925171ae12d88b18cbe20538d7.
- **Exact source and modules.**
  - Platform main at selection is `1e439233b4a23c06d29b1577e4f40a790afe37d8`.
    Freeze the completed bump commit in `release/v0.18.0`; the workflow records
    that exact Desktop source without a self-reference in this file.
  - Runtime **0.7.0** moves from 0.17.2's `7c7e9e10` to `a1f898a2`, Runtime
    main at selection and the source of npm `@cats-inc/cats-runtime@0.7.0`,
    with nothing left out. It adds:
    - catalog bases per channel, region or plan, the Kimi region basis and the
      Playground basis select (cats-runtime#234, cats-runtime#235,
      cats-runtime#243);
    - Windows process-tree ends for every CLI, including shell proxies and the
      per-turn Kimi Code and Junie processes (cats-runtime#239–#241);
    - close, reset and delete that wait up to 6 seconds for the provider process
      to stop, with `closing` and a 409 for a concurrent delete, and Windows
      sandbox removal retries (cats-runtime#237, cats-runtime#242);
    - a basis-aware catalog-maintenance probe and CI changes, which do not
      reach the package (cats-runtime#236, cats-runtime#238);
    - the 0.7.0 version and notes (cats-runtime#244).
  - Everything else in Runtime 0.7.0's notes (cats-runtime#204–#233),
    including the lost-session (410), Kimi, standing-grant and hosted-tool
    changes, already shipped in 0.17.2's `7c7e9e10`.
  - Shared conversation UI **0.1.0** keeps content digest
    `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680` and
    tarball SHA-256 `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`,
    unchanged since 0.17.2.
  - The nine shared-tool pins retain cats-one
    `f8b0d8a6e566b44d788ffc77912665ef46b738d3`. cats-one main at selection is
    `e5b685cd8e46e89ca3c15f14ccef0288fd096b21`; its two later commits change
    none of the pinned files.
  - Catlas/orchestrator knowledge moves to revision `2026-11-17.1` for
    `0.18.x`, with its entries unchanged.
- **Bundled and downloadable inputs.**
  - Usage **0.5.4** remains pinned to
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Its Platform floor
    `^0.6.0` and SDK range `^1.2.0` admit this host. Apps main at selection is
    `06270bd9cefc64f02c19fa56811c593cda2d1300`; its only change since 0.17.2 is
    CI (cats-apps#55).
  - Agency **0.1.0** keeps SHA-256
    `26afae3f0c5f551cc3bbce267c82d574963c4c2f94f48f9e8d3dcb0aa0ca07a5`.
  - `config/desktop-feature-packs.lock.json` holds the release's
    `lock-entry-x64.json` and `lock-entry-arm64.json` unchanged, from
    cats-plugins tag `linux-stt-v0.1.0` at
    `ea83fb323684ff884c42db0b37261676f351643b`:
    - x64: `linux-stt-0.1.0-linux-x64.catspack`, 63,797,586 bytes, SHA-256
      `e1b41aec59f36305bab3b65518f863f27b426781c360b07b670954ea29614d23`;
    - arm64: `linux-stt-0.1.0-linux-arm64.catspack`, 63,375,316 bytes, SHA-256
      `91b2d15a0350b300fb505bb8257b2d3ad79cb1b77bf4dd92edc85a067278e236`.
  - The installers do not contain the pack; Desktop downloads it from that
    release when the owner asks. Plugins main at selection is
    `75ea323acf580c4bc6f5ef3d13e370964849a7f5`; its only change after the pack
    release commit is the release workflow (cats-plugins#17).
- **Compatibility and upgrade boundary.**
  - **From 0.17.x.** No migration. Each addition is new data that a missing
    file or field leaves empty:
    - the directory file `chat-state.local.directory.json` in the Platform
      state directory, written on the first Clowder or Cattery change;
    - on Linux, `feature-packs/` under the Platform root
      (`~/.cats/platform/feature-packs` by default). Each start creates an
      empty `.staging/` there; the pack, about 64 MB, arrives only when the
      owner downloads it;
    - the optional `dictationLanguage` field in `platform-preferences.json`,
      where a missing value means Automatic.
  - Chat state, the conversation database, companion data, App SDK 1.9.0,
    Runtime's catalogs, overrides and stored sessions keep their formats. A
    saved model selection gains an optional `basisId` only for a basis other
    than a target's first, which no shipped catalog has.
  - A directory file this release cannot read (a newer schema, malformed JSON,
    or a reference to a missing Clowder or Cattery) is refused and left
    unchanged, and the directory API answers `directory_newer` or
    `directory_unreadable`.
  - **Returning to 0.17.2.** Stop Desktop; nothing needs converting.
    - 0.17.x does not read the directory file, so Clowders and Catteries are
      hidden there and return with 0.18.0. Memberships of Cats deleted in
      between stay in the file and are hidden.
    - `feature-packs/` stays on disk unused. To reclaim the space, remove the
      pack in Settings first, or delete the folder with Desktop stopped.
    - 0.17.x drops `dictationLanguage` on its next preferences save, after
      which Voice input reads Automatic again.
    - 0.17.x's Platform data reset leaves the directory file and
      `feature-packs/` in place.
    - Its Runtime `7c7e9e10` refuses a catalog override that uses
      `basis.id`, `basis.region` or `plan.id` (only a hand-written or
      soft-patched override has them), and then has no model catalog for any
      provider. Remove those fields, with Desktop stopped, before returning.
  - **Platform npm.** npm moves from 0.12.4 to 0.18.0, so an npm installation
    crosses every boundary since 0.12.
    - npm 0.18.0 is tested on Node.js 24 only. Its conversation database
      needs `node:sqlite`; the driver refuses a Node.js without it and names
      Node.js 24 as the requirement. The manifest's `engines` field and the
      setup guide still say Node.js 22 or later, which is untested with the
      database.
    - A 0.12.4 profile is expected to be imported into the conversation
      database on its first start, after a pre-database backup; that was
      checked on a synthetic version 6 profile, not a real 0.12.4 one. The way
      back to 0.12.4 is 0.17.0's offline `state restore --manifest` with that
      backup; see the 0.17.0 section.
    - cats-one 0.6.0's `^0.12.3` range excludes 0.18.0, so the launcher keeps
      resolving 0.12.4 until a cats-one release raises it. No cats-one release
      is selected here.
  - **Before installation.** Stop processes using the data roots and back up
    `~/.cats`, configured overrides and workspace attachment directories.
  - **If startup or installation fails.** Preserve those roots, then reinstall
    0.18.0, or return to 0.17.2 as above with processes stopped.
- **Signing and publication.**
  - Run exact-source ci.yaml on `release/v0.18.0`. Then dispatch
    desktop-release.yml from that same SHA with `tag=v0.18.0`, the Runtime SHA
    above and `unsigned=false`, the standard profile.
  - Windows x64/arm64 ship NSIS installers, macOS ships a universal x64/arm64
    DMG and updater ZIP, and Linux ships amd64/arm64 DEBs.
  - Standard expected trust is macOS **signed + notarized**, Windows
    **unsigned: no certificate**, Linux **n/a**. Per-platform receipts and
    native signing/notarization checks establish actual trust.
  - Same-team signed macOS, Windows NSIS and Linux DEB installations of 0.17.2
    keep their update paths into 0.18.0.
  - Dispatch npm-publish.yml from `release/v0.18.0` with `dist_tag=latest`.
    That source is not a main commit, so the workflow runs its full test gate,
    then builds fresh artifacts in `prepack` and publishes through the trusted
    publisher.
- **Known limits.**
  - The 3-second ready timeout comes from five consecutive fixture runs on the
    reference board, without a microphone; the ready time with a live
    microphone in an installed Desktop was not measured. The first dictation
    after a reboot also reads the 60 MB model from storage. Slow storage or a
    board slower than a 4-core Cortex-A76 may time out and report
    `engine_unavailable`.
  - With 中文 selected, output may be Simplified or mixed script; there is no
    conversion (SPEC-145 FR-D7). How the real pack writes Mandarin, and how
    well Automatic detects short phrases, is not recorded yet.
  - An older glibc marks the pack unsupported. A missing `libpulse.so.0` is
    reported when the loader cache shows it missing; otherwise the helper
    fails to start.
  - The macOS and Windows `--list-languages` code is compiled for the first
    time by this release's packaging and has not run on a real Mac or Windows
    machine. A failed listing offers Automatic only. Whether listing asks for
    permission on macOS is not known.
  - Windows dictation still has SPEC-084's open defect, in which text never
    reaches the composer.
  - Runtime waits up to 6 seconds for a provider process to stop on close and
    reset (0.7.0 adds per-turn Kimi Code and Junie processes), longer than
    Platform's 5-second request timeout. A provider that ignores a graceful
    stop can make a close report a failure, and a delete right after it can
    meet Runtime's 409 while the session reads `closing`.
- **Validation boundary.**
  - Each change passed its PR's full CI. Release gates enforce full CI for the
    exact frozen bump source, packaged identity/startup, source receipts,
    updater metadata, checksums and signing.
  - Desktop's own `verifyFeaturePackArchive` accepted both released archives
    against these lock entries. On a Raspberry Pi 5 (4 threads, five runs, a
    30-second English fixture), `ggml-base-q5_1` was ready in 93 ms median and
    108 ms worst, and transcribed in 4376 ms median and 4584 ms worst. PLAN-138
    records the other candidates.
  - During release preparation, Desktop's pack manager loaded the shipped lock
    and installed both released archives after a download cut at 20 MiB and
    resumed with `Range`, through an in-process transport rather than the
    network; each helper came out executable with 99 languages. The release
    asset host answered a range request with 206 and the lock's size.
  - Not run: the pack manager over the network in Desktop, live microphone
    dictation in an installed Desktop on x64 or the reference board, and the
    Mandarin fixtures. SPEC-145 AC-07 and SPEC-146 AC-04 and AC-05 remain
    open. An npm 0.12.4 profile upgrade was not exercised.
  - The Directory, Settings and composer changes were checked by component,
    host and API tests, not in an installed Desktop. Installed upgrade/rollback
    on every OS and credentialed provider execution are not claimed.
  - Runtime npm, Apps, Plugins and cats-one remain separate publication targets.

Publication results: the `v0.18.0` GitHub Standard Preview, its source/build
receipts, checksums, provenance and Actions run, and the npm registry entry and
its `npm-publish.yml` run.

## 2026-11-16 — Desktop 0.17.2 standard preview: Kimi Code, allow once and Stop

Selected distribution: Desktop **0.17.2 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**, optional preview **Agency 0.1.0** installer.

- **Kimi Code (ADR-153).** Moonshot AI's Kimi Code CLI sits after Pi and
  before Kiro in setup and every provider list. Packaged helpers install,
  detect, upgrade and remove it on Windows, macOS and Linux, and keep
  `~/.kimi-code`. Its default target is print mode (`kimi -p`), which never
  asks. **Print mode runs every plugin installed in Kimi without asking,
  including Kimi's computer-use plugin (`kimi-cu-win`).** An owner who installed
  that plugin and wants each desktop action approved uses the asking target
  below. (cats-platform#469)
- **Kimi that asks before acting (ADR-155).** Settings › AI tools offers "Also
  offer Kimi that asks before acting" once Kimi is chosen. It adds Runtime's
  hosted `kimi acp` target, which asks before each computer-use, shell and file
  action through the conversation's approval cards.
  - Pickers name the targets "Never asks (default)" and "Asks before acting
    (provider configuration, full machine access, network)".
  - The asking target runs only in a conversation created with "Use provider
    configuration within a limit", "Full machine access" and "Network access".
    That policy applies to the whole conversation. Such a conversation has no
    desktop control and cannot run print-mode Kimi.
  - Without that policy it fails before the turn, never in print mode, and the
    policy editor says so. (cats-platform#479)
- **Allow once, with Stop always in reach (ADR-155, Runtime ADR-055).**
  - A card tagged with a grant category (computer use, commands, file changes)
    offers "Allow for this conversation" and "Allow for 30 minutes". Only the
    owner may grant.
  - Only messages the owner sends from a local Desktop window, while that
    request dispatches them, use a grant. These never do:
    - Telegram, heartbeats and schedules
    - Work and collaboration loops
    - Boss Cat decisions
    - mobile and remote ingress
    - Catlas and relay
    - choice answers, parallel-group fan-out and other cats' follow-on turns
  - A computer-use card warns that the grant is as broad as the owner at the
    keyboard, Cats itself included.
  - The conversation shows each cat's grants and the time left, with Stop.
  - On every platform, while any grant exists, Desktop also offers Stop from:
    - a topmost notice that takes no focus;
    - the first tray item;
    - the global hotkey `CommandOrControl+Alt+Shift+D`.
  - Stop revokes in Runtime and cancels the running turns at the same time.
    Unless Runtime confirms, Stop stays in view and says the stop was not
    confirmed. (cats-platform#480, cats-platform#481)
- **Desktop control.** A client could plant the local-owner stamp through a
  parallel-group route; the server now drops it on every route.
  (cats-platform#478)
- **Working folders.** Chat names its folder Filespace (檔案空間), Code
  Codespace (程式空間) and Work Workspace (工作空間). (cats-platform#468)
- **Source selection:** cats-runtime@7c7e9e102933fab7326bc278e7279b07d287444e; main@7c7e9e102933fab7326bc278e7279b07d287444e.
- **Exact source and modules.**
  - Platform main at selection is `6cd53857deb89884d9f239eab8b1fd88f430bf74`.
    Freeze the completed bump commit in `release/v0.17.2`; the workflow records
    that exact Desktop source without a self-reference in this file.
  - Runtime **0.6.2** moves from 0.17.1's `512c0747` to `7c7e9e10`, Runtime
    main at selection, with nothing left out. It adds:
    - Kimi Code with native sessions and the hosted `kimi acp` target
      (cats-runtime#224–#227);
    - catalog refreshes and a Muse probe fallback (cats-runtime#228,
      cats-runtime#229);
    - standing grants (cats-runtime#230);
    - a catalog-maintenance skill fix that does not reach the package
      (cats-runtime#231);
    - the asking-Kimi selection template and the grants listing the host reads
      (cats-runtime#232).
  - Shared conversation UI **0.1.0** keeps content digest
    `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680` and
    tarball SHA-256 `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
    `packages/platform-ui-web` is unchanged since 0.17.1.
  - The nine shared-tool pins retain cats-one
    `f8b0d8a6e566b44d788ffc77912665ef46b738d3`, also its main at selection.
  - Catlas/orchestrator knowledge stays at revision `2026-11-13.1` for `0.17.x`.
- **Bundled inputs.**
  - Usage **0.5.4** remains pinned to
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - Apps main at selection is `015448936e3685091b09f7d9966104cdd952e68c`,
    unchanged since 0.17.1.
  - Agency **0.1.0** keeps SHA-256
    `26afae3f0c5f551cc3bbce267c82d574963c4c2f94f48f9e8d3dcb0aa0ca07a5`.
  - Plugins main at selection is `6db03c75c2b4bd14f150329344e6650e8e12b8f0`;
    its changes since 0.17.1 are documentation only.
  - Exact App/Plugin artifacts and their installation/compatibility gates are
    retained.
- **Compatibility, backup and recovery.** This is a compatible patch on
  0.17.x, with no data migration and no chat-state, App SDK or persisted
  Platform format change. Grants live only in Runtime memory.
  - **Returning to 0.17.1 or 0.17.0.** Choosing Kimi writes a `kimi` provider
    to Runtime's `providers.yaml`, and the asking option adds a `kimi` instance
    with `protocol: hosted`. Runtime `512c0747`, which 0.17.1 and 0.17.0 are
    built with, does not know `kimi`. It refuses the whole file, so every
    provider stops loading. First unchoose Kimi in Settings › AI tools, or,
    with Desktop stopped, remove `kimi` under `backends.cli.providers` in
    `~/.cats/runtime/config/providers.yaml` (or the configured Runtime root).
    If 0.17.1 already reports that file as invalid, do the same, or save the AI
    tools again: that replaces the file, keeps the old one as
    `providers.yaml.invalid-*.bak`, and drops its other custom settings.
  - **Before installation.** Stop processes using the data roots and back up
    `~/.cats`, configured overrides and workspace attachment directories.
  - **If startup or installation fails.** Preserve those roots, then reinstall
    0.17.2, or return to 0.17.1 as above with processes stopped.
- **Signing and publication.**
  - Run exact-source ci.yaml on `release/v0.17.2`. Then dispatch
    desktop-release.yml from that same SHA with `tag=v0.17.2`, the Runtime SHA
    above and `unsigned=false`.
  - Windows x64/arm64 ship NSIS installers, macOS ships a universal x64/arm64
    DMG and updater ZIP, and Linux ships amd64/arm64 DEBs.
  - Standard expected trust is macOS **signed + notarized**, Windows
    **unsigned: no certificate**, Linux **n/a**. Per-platform receipts and
    native signing/notarization checks establish actual trust.
  - Same-team signed macOS, Windows NSIS and Linux DEB keep their update paths.
- **Known limits.**
  - A grant covers the asking cat's session in that conversation.
  - Stop from the notice, tray or hotkey cancels turns through Platform. When
    Platform does not answer, Runtime cancels them, and they show as failed
    rather than stopped.
  - A grant follows the owner's local sign-in, not keystrokes: a local program
    holding it, or Kimi under a computer-use grant, also qualifies.
  - The hotkey is not registered when another app holds the chord; the notice
    and tray then omit it.
  - Kimi's own failure text is shown in English.
- **Validation boundary.**
  - Each change passed its PR's full CI. cats-platform#478–#481 also had
    independent reviews, whose follow-ups their commits record. Release gates
    enforce full CI for the exact frozen bump source, packaged
    identity/startup, source receipts, updater metadata, checksums and signing.
  - Before selection, an isolated Runtime at the selected commit saved both Kimi
    targets. Platform's client then created a session on the asking target with
    the interaction host and the provider policy. It reported three approval
    kinds and a verified policy, the grants listing and revoke answered, and the
    session was deleted.
  - Earlier, on Windows, a real Kimi 2.6.0 ran through a source Runtime: after
    a 30-minute grant the next owner turn had no card, an unmarked turn still
    got one, and revoking brought the cards back.
  - The grant buttons, conversation bar, notice, tray item and hotkey were
    checked by component and host tests, not on a running Desktop.
  - Installed upgrade/rollback on every OS and credentialed provider execution
    in an installed Desktop are not claimed. Kimi's helpers ran against the
    real installer only on Windows; macOS and Linux were checked by tests only.
  - Platform npm, Runtime npm, Apps, Plugins and cats-one remain separate
    publication targets.

Publication results: the `v0.17.2` GitHub Standard Preview, its source/build
receipts, checksums, provenance and Actions run.

## 2026-11-14 — Desktop 0.17.1 standard preview: toasts, transcript times and direct messages

Selected distribution: Desktop **0.17.1 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**, optional preview **Agency 0.1.0** installer.

- **Failures show again.** Chat, Work and Code had stopped saying why an action
  failed: a failed send restored the draft with no message. Workspace feedback
  is now one error toast that stays until it is closed or the action works
  again, and a new failure replaces it. The Add cat panel keeps its message
  inline. (cats-platform#463, cats-platform#464)
- **Toasts.** An error toast stays until closed, with `role="alert"` and a
  danger edge; other toasts keep the three-second fade. While a composer is on
  screen, toasts sit just above it instead of covering it, and above the
  scroll-to-latest button when that shows. (cats-platform#464,
  cats-platform#465, cats-platform#466)
- **Composer.** The plus menu uses a paperclip for files, a dragged-out region
  for a screenshot (zh-TW 擷取畫面) and a pulse line for diagnostics, which now
  follows a separator. The composer's icon buttons show tooltips. In Chat, a
  direct message with a cat that has an active Telegram binding and a stored bot
  token sends with a paper plane; elsewhere, and in Work and Code, send keeps
  the up arrow. (cats-platform#464, cats-platform#465, cats-platform#466)
- **Transcript times.** Every bubble except a system line ends with its time,
  with the full date and time in its tooltip; a reply still being written shows
  none. Each new local day starts with a divider (Today, Yesterday, then the
  date, with the year for another year) that relabels at local midnight. A
  direct message no longer repeats the cat's own face and name over its
  replies; other cats' messages and group conversations keep them. Cats Bot's
  notes follow the same rules. (cats-platform#466)
- **Source selection:** cats-runtime@512c074713cbe563124f21c4ed9218e0b408c33f; main@512c074713cbe563124f21c4ed9218e0b408c33f.
- **Exact source and modules.** Platform main at selection is
  `3c4609f067bb7f2db40e85d0564be59c9ebc7ce1`. Freeze the completed bump commit
  in `release/v0.17.1`; the workflow records that exact Desktop source without
  a self-reference in this file. Runtime **0.6.2** is unchanged from 0.17.0,
  with no changes left out at selection. Shared conversation UI **0.1.0** keeps
  content digest `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680`
  and tarball SHA-256 `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
  The nine shared-tool pins retain cats-one
  `f8b0d8a6e566b44d788ffc77912665ef46b738d3`, also its main at selection.
  Catlas/orchestrator knowledge stays at revision `2026-11-13.1` for `0.17.x`.
- **Bundled inputs.** Usage **0.5.4** remains pinned to
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`; Apps main at selection
  is `015448936e3685091b09f7d9966104cdd952e68c`. Agency **0.1.0** keeps SHA-256
  `26afae3f0c5f551cc3bbce267c82d574963c4c2f94f48f9e8d3dcb0aa0ca07a5`;
  Plugins main at selection is `12411d5dc7d045d007267e73cff7fd494b631cfa`.
  Exact App/Plugin artifacts and their installation/compatibility gates are retained.
- **Compatibility, backup and recovery.** This is a compatible patch on 0.17.x:
  renderer changes only, with no data migration, persisted-format, App SDK or
  provider configuration change. Upgrading from 0.16.x retains 0.17.0's
  migrations and recovery rules below. Before installation, stop processes using
  the data roots and back up `~/.cats`, configured overrides and workspace
  attachment directories. If startup or installation fails, preserve those roots
  and reinstall 0.17.1 or return to 0.17.0 with processes stopped; those
  versions use the same persisted formats.
- **Signing and publication.** Run exact-source ci.yaml on `release/v0.17.1`,
  then dispatch desktop-release.yml from that same SHA with `tag=v0.17.1`, the
  Runtime SHA above and `unsigned=false`. Windows x64/arm64 ship NSIS installers,
  macOS ships a universal x64/arm64 DMG and updater ZIP, and Linux ships
  amd64/arm64 DEBs. Standard expected trust is macOS **signed + notarized**,
  Windows **unsigned: no certificate**, Linux **n/a**. Per-platform receipts and
  native signing/notarization checks establish actual trust. Same-team signed
  macOS, Windows NSIS and Linux DEB retain their update paths.
- **Known limits.** An error toast sits above the composer, so while a provider
  approval is pending it can cover that approval's buttons, or an open plus menu,
  until it is closed. In a new-chat draft it can cover the folder row above the
  composer. The notice that a deleted conversation's Runtime sessions were kept
  now shows as an error toast instead of not at all.
- **Validation boundary.** Each change passed its PR's full CI, and an
  independent review of the whole release diff found nothing blocking and no
  persisted-data change. Release gates enforce full CI for the exact frozen bump
  source, packaged identity/startup, source receipts, updater metadata, checksums
  and signing. The toast position was checked in a static harness, and the
  transcript times, day dividers, faces and paper plane by component tests, not
  in a running Desktop. Installed upgrade/rollback on every OS and credentialed
  provider execution are not claimed. Platform npm, Runtime npm, Apps, Plugins
  and cats-one remain separate publication targets.

Publication results: the `v0.17.1` GitHub Standard Preview, its source/build
receipts, checksums, provenance and Actions run.

## 2026-11-13 — Desktop 0.17.0 standard preview: conversation database

Selected distribution: Desktop **0.17.0 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**, optional preview **Agency 0.1.0** installer.

- **Conversation storage.** ADR-152 / SPEC-144 moves complete conversations,
  messages and parallel groups into an installation-local SQLite database.
  Cats, settings and complete Core relationships remain in JSON. Scoped writes
  preserve sibling conversations; global operations retain their complete-state
  contract. Cross-process locking and a durable metadata handoff recover interrupted
  commits. The lazy SQLite adapter is isolated from browser and generic Core code.
- **History and search.** Chat, Code and Work open bounded latest-message windows,
  load earlier pages without losing the visible anchor, and search multilingual
  text in the current or all accessible conversations. Session metadata, live
  streaming, Core presentations, group and parallel settlement retain their
  existing semantics. Message-list responses are now bounded; clients needing
  complete history must follow the paging contract or use an explicit export.
- **Archive and recovery.** Explicit archive/restore keeps relationships and
  read-only history, with verified compressed cold assets and background workers.
  Archived history must be restored before searching or editing it. Daily paired
  database/JSON snapshots retain seven verified pairs. Offline check, snapshot,
  deterministic export and resumable restore use the configured profile.
- **OpenClaw setup.** Settings accepts a write-only gateway token. Runtime stores
  the token behind its existing secret boundary; saved values are not returned
  to the renderer. (cats-platform#461, cats-runtime#223)
- **Source selection:** cats-runtime@512c074713cbe563124f21c4ed9218e0b408c33f; main@512c074713cbe563124f21c4ed9218e0b408c33f.
- **Exact source and modules.** Platform main at selection is
  `6150489d9c13027cf389bd49d0268a7f90e48e9e`. The completed bump commit is frozen
  in `release/v0.17.0`; the workflow records that exact source SHA. Runtime
  **0.6.2** includes every change at the selected baseline. Shared conversation UI
  **0.1.0** remains the current producer content, digest
  `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680`, tarball
  SHA-256 `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
  Nine shared-tool pins match cats-one main
  `f8b0d8a6e566b44d788ffc77912665ef46b738d3`. Catlas/orchestrator knowledge is
  reviewed at revision `2026-11-13.1` for `0.17.x`; App SDK remains 1.9.0.
- **Bundled artifacts.** Latest Usage **0.5.4** is selected from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`; Apps main at selection is
  `015448936e3685091b09f7d9966104cdd952e68c`. Its minimum host requirement and
  App SDK range remain supported. Agency **0.1.0** keeps SHA-256
  `26afae3f0c5f551cc3bbce267c82d574963c4c2f94f48f9e8d3dcb0aa0ca07a5`;
  Plugins main at selection is `12411d5dc7d045d007267e73cff7fd494b631cfa`.
- **Minor boundary and migration.** Persisted metadata becomes envelope version
  **8**, while in-memory Core remains version 7; the database uses schema **6**.
  This and bounded message-list responses require the new minor. Recognized old
  profiles are validated, backed up byte-for-byte, imported into a staged database,
  compared logically and atomically published with resumable handoff. Recognized
  database schemas 1–5 receive verified backups before transactional upgrade.
  Unknown, newer or damaged inputs are refused with original bytes preserved.
- **Backup and rollback.** Stop Desktop and every process using the data roots;
  back up `~/.cats`, configured overrides and workspace attachment directories
  before upgrading. Keep JSON, SQLite, installation receipts, paired manifests
  and referenced cold assets together. Older 0.16.x cannot open envelope 8.
  On failure preserve all roots and retry 0.17.0 recovery. To return to the old
  JSON minor, use 0.17.0's offline `state restore --manifest` with the original
  pre-database backup manifest before starting the older application. This restores
  that backup's point in time, not subsequent messages. Interrupted restores resume
  with the same manifest/profile; never delete a journal or database to force startup.
- **Signing and publication.** Exact-source `ci.yaml` on `release/v0.17.0` gates
  manual `desktop-release.yml` from the same SHA with `tag=v0.17.0`, the Runtime
  SHA above and `unsigned=false`. Standard expected trust is macOS **signed +
  notarized**, Windows **unsigned: no certificate**, Linux **n/a**. Windows ships
  x64/arm64 NSIS, macOS a universal DMG/updater ZIP, Linux amd64/arm64 DEBs.
  Native signatures, packaged identities, source receipts, updater metadata and
  checksums gate publication; same-team signed macOS, Windows NSIS and Linux DEB
  retain their update paths.
- **Validation boundary.** The completed port passed exact-source full CI and
  three-OS Node/shipped-Electron functional acceptance, independent reviews,
  isolated old-profile import/export/restore checks and actual Desktop paging,
  search, archive/restore and group/parallel history acceptance (PLAN-137).
  Release CI validates this exact bump source and selected inputs. Installed
  upgrade/rollback on every OS and credentialed provider execution are not claimed.
  Post-port performance and million-entry tests remain owner-deferred. Runtime
  npm, Platform npm, Apps, Plugins and cats-one are separate publication targets.

Publication results: the `v0.17.0` GitHub Standard Preview, source/build receipts,
checksums, provenance and Actions run.

## 2026-11-12 — Desktop 0.16.1 standard preview: reliable update discovery

Selected distribution: Desktop **0.16.1 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**, optional preview **Agency 0.1.0** installer.

- **Check for Updates.** Development milestone tags in GitHub's Atom feed no
  longer hide installable versions or cause missing updater-file errors. Preview
  checks sort plain version tags and require matching platform metadata, safe
  versioned asset names, sizes, SHA-512 checksums and a compatible architecture's
  update package. Missing/invalid metadata can fall back to another version;
  network, authorization and service failures remain errors. Native download,
  checksum, signature and installer checks remain in place. (cats-platform#458)
- **Errors.** Missing or invalid release information maps to the existing
  localized error categories. Stable release selection remains independent of
  preview discovery. The existing builder-util-runtime **9.7.0** dependency is
  now declared directly for the provider's XML/error helpers; no dependency
  version is upgraded by that declaration.
- **Storage direction.** ADR-152 is documentation for a future Desktop database
  pilot. This patch does not implement that pilot or change persisted formats.
- **Source selection:** cats-runtime@77d3e861aff5a8871e138e3be5ed28ce96c2ab09; main@77d3e861aff5a8871e138e3be5ed28ce96c2ab09.
- **Exact source and modules.** Platform main at selection is
  `355a9469a7f08314bf04ef3c803895f79296d6ec`. Freeze the completed bump commit
  in `release/v0.16.1`; the workflow records that exact Desktop source without
  a self-reference in this file. Runtime **0.6.2** is unchanged from 0.16.0,
  with no changes left out at selection. Shared conversation UI **0.1.0** keeps
  content digest `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680`
  and tarball SHA-256 `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
  The nine shared-tool pins retain cats-one
  `f8b0d8a6e566b44d788ffc77912665ef46b738d3`, also its main at selection.
  Catlas/orchestrator knowledge stays at revision `2026-11-12.1` for `0.16.x`.
- **Bundled inputs.** Usage **0.5.4** remains pinned to
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`; Apps main at selection
  is `015448936e3685091b09f7d9966104cdd952e68c`. Agency **0.1.0** keeps SHA-256
  `26afae3f0c5f551cc3bbce267c82d574963c4c2f94f48f9e8d3dcb0aa0ca07a5`;
  Plugins main at selection is `12411d5dc7d045d007267e73cff7fd494b631cfa`.
  Exact App/Plugin artifacts and their installation/compatibility gates are retained.
- **Compatibility, backup and recovery.** This is a compatible patch on 0.16.x;
  it adds no mandatory data migration, App SDK change or provider configuration
  change. Upgrading from 0.15.x retains 0.16.0's migrations and recovery rules
  below. Before installation, stop processes using the data roots and back up
  `~/.cats`, configured overrides and workspace attachment directories. If startup
  or installation fails, preserve those roots and reinstall 0.16.1 or return to
  0.16.0 with processes stopped; those versions use the same persisted formats.
- **Signing and publication.** Run exact-source ci.yaml on `release/v0.16.1`,
  then dispatch desktop-release.yml from that same SHA with `tag=v0.16.1`, the
  Runtime SHA above and `unsigned=false`. Windows x64/arm64 ship NSIS installers,
  macOS ships a universal x64/arm64 DMG and updater ZIP, and Linux ships
  amd64/arm64 DEBs. Standard expected trust is macOS **signed + notarized**,
  Windows **unsigned: no certificate**, Linux **n/a**. Per-platform receipts and
  native signing/notarization checks establish actual trust. Same-team signed
  macOS, Windows NSIS and Linux DEB retain their update paths.
- **Validation boundary.** The update fix passed 200 focused tests, Desktop host
  compilation and independent review; its full PR CI passed. Recorded public
  feed/metadata selected 0.16.0 while the Bot feed's milestone case selected
  0.5.9, without downloading installers. Release gates enforce full CI for the
  exact frozen bump source, packaged identity/startup, source receipts, updater
  metadata, checksums and signing. This does not claim installed upgrade/rollback
  acceptance on every OS. Platform npm, Runtime npm, Apps, Plugins and cats-one
  remain separate publication targets.

Publication results: the `v0.16.1` GitHub Standard Preview, its source/build
receipts, checksums, provenance and Actions run.

## 2026-11-12 — Desktop 0.16.0 standard preview: product scope, conversation tools and Projects

Selected distribution: Desktop **0.16.0 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**, preview-only **Agency 0.1.0** installer. This
is a new minor because two stored files gain a format that 0.15.x cannot keep;
see Compatibility and recovery.

- **A conversation's product scope.** Every conversation has a scope, Chat,
  Code or Work, that decides which Cats tools its agents get and which product
  lists it. The owner raises it from the conversation's chip; it is never
  lowered. Recents and routes follow it, Work conversations get Code's tools,
  canvas, previews and work areas, and the orchestrator knowledge and
  collaboration tools reach Code and Work conversations too. (cats-platform#433
  to cats-platform#436, cats-platform#444, cats-platform#446)
- **Conversation tools and the owner's cards.** One host `cats` tool server
  serves every conversation with its level's tools: reading its own Tasks and
  Runs everywhere, and at Work its Work Items. Any write an agent asks for
  becomes a card in the conversation that only the owner confirms. A Work
  conversation can belong to a Project; a Project's folder, where supervised
  runs start without asking, changes only through a card that shows it, or the
  owner's own control. A Project its conversations have left can be deleted.
  (cats-platform#447 to cats-platform#451, cats-platform#453, cats-platform#454)
- **Boss Cat.** Settings, an on/off switch and a join card; a Boss Cat joins a
  conversation under 「允許」, asks on a card under 「每次問我」, and can leave.
  A Boss Cat can also start a blank group conversation for the owner, at most
  five an hour across every Boss Cat. (cats-platform#422, cats-platform#427 to
  cats-platform#432)
- **Companion profile feed.** AI media posts, share links and owner
  notifications. Images and image references work in Desktop: the sidecar now
  ships sharp with its natives for every architecture of each installer's OS.
  Video generation and video sources need FFmpeg, which Desktop does not ship:
  the composer still offers a Video format and MP4 uploads, Runtime refuses
  them, and the composer then reports them unavailable or the upload as
  failed. Runtime now starts without FFmpeg. (cats-platform#443,
  cats-platform#456, cats-platform#457, cats-runtime#221, cats-runtime#222)
- **Plugins.** Agency is optional and installable from Settings in previews; a
  Cat can select an Agency skill only after it is installed. Runtime supports
  the preview installation and restores cleanly after a restart.
  (cats-platform#437, cats-platform#439, cats-runtime#219)
- **Fixes.** Provider-agent decision sessions run in a read-only sandbox;
  durable decision jobs stop and duplicate session recovery is prevented; a
  conversation's execution policy decides whether a preview may run; Codex
  turn instructions arrive as native developer items. (cats-platform#438,
  cats-platform#441, cats-platform#442, cats-runtime#220)
- **Source selection:** cats-runtime@77d3e861aff5a8871e138e3be5ed28ce96c2ab09; main@77d3e861aff5a8871e138e3be5ed28ce96c2ab09.
- **Exact modules.** Runtime package version **0.6.2** uses the full source SHA
  above, with no changes left out. Platform main at selection is
  `519d5228c9c18eab7117c16cfb7c7d03c43f66bc`; the workflow records the completed
  bump commit as the frozen Desktop source. The selection was reopened once:
  the first build, from `876c38417ae49b44f257afa2f0ef7f37e2dca667` (Actions run
  43139248513), failed the macOS universal merge on an npm `.bin` link nested
  in sharp, which cats-platform#457 leaves out. Shared conversation UI **0.1.0** is
  unchanged: content digest
  `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680`,
  tarball SHA-256
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
  The nine shared-tool file pins still select cats-one main
  `f8b0d8a6e566b44d788ffc77912665ef46b738d3`. The bundled Catlas and
  orchestrator knowledge move to revision `2026-11-12.1` for `0.16.x`.
- **Bundled App and Plugin.** Usage **0.5.4** remains the latest Usage artifact
  at Apps main `015448936e3685091b09f7d9966104cdd952e68c`:
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`; its `catsPlatform` floor
  is met by 0.16.0. Preview content also carries the Agency **0.1.0** installer
  pinned by `config/desktop-plugins.lock.json` (40,832 bytes, SHA-256
  `26afae3f0c5f551cc3bbce267c82d574963c4c2f94f48f9e8d3dcb0aa0ca07a5`, producer
  cats-inc/cats-plugins, whose main at selection is
  `12411d5dc7d045d007267e73cff7fd494b631cfa`, upstream
  msitarzewski/agency-agents at
  `479193dcce1cf6432ce0f5aa230ab8cc739a8c6b`); a profile stays uninstalled until
  Settings → Plugins → Install. Platform npm, Runtime npm, Apps, Plugins and
  cats-one are separate publication targets.
- **Compatibility and recovery.**
  - Chat state upgrades from version 6 to 7 on the first start, once. The
    version 6 bytes are kept in `chat-state.local.json.pre-product-scope.bak`,
    or beside it as `.pre-product-scope.<digest>.bak` when that name holds
    other bytes. 0.15.x refuses a version 7 file and leaves it alone.
  - Companion data (`chat-state.local.companion-boxes.json`) upgrades from
    version 1 to 2 atomically, with a readback and a restore on failure; the
    version 1 bytes are kept in `.v1-<digest>.bak`. 0.15.x reads version 2 but
    drops the new publication fields when it writes.
  - Stop processes using the data roots before backing up `~/.cats`,
    configured overrides and workspace attachment directories.
  - Going back to 0.15.x: stop Desktop; copy the newest
    `chat-state.local.json.pre-product-scope*.bak` over both
    `chat-state.local.json` and `chat-state.local.json.bak`, and the newest
    companion `.v1-<digest>.bak` over `chat-state.local.companion-boxes.json`.
    Changes made after the upgrade are lost. Runtime media receipts gain an
    additive contract 3 and existing receipts are not rewritten; let running
    media work finish before going back.
  - Cat images: an AI profile post under 0.16.0 can record image edit or
    video jobs in `platform/state/multimedia/cat-images.sqlite`, which 0.15.x
    refuses (`media_state_invalid`): its Cat images stop working, and so do
    companion heartbeats, which check for pending images. 0.16.0 keeps no
    copy of that file. Going back after such a post needs the
    operator's own copy from before the upgrade: with Desktop stopped, copy it
    back and delete its `-wal` and `-shm` files; jobs recorded after the
    upgrade are lost. Without such a copy, 0.15.x cannot use Cat images or
    companion heartbeats on that profile.
  - A Cat cover set before the upgrade moves, the first time 0.16.0 opens
    that Cat's profile, to a media link that 0.15.x cannot show, so it looks
    broken there until it is set again; 0.16.0
    keeps the original picture in the window's local storage under
    `cats:cover-migration-backup:<catId>`.
- **Signing and updates.** Freeze the bump at `release/v0.16.0`; run exact-source
  CI there, then dispatch desktop-release.yml from that same source with
  `tag=v0.16.0`, the Runtime SHA above and `unsigned=false`. Standard expected
  trust is macOS **signed + notarized**, Windows **unsigned: no certificate**,
  Linux **n/a**. Same-team signed macOS, Windows NSIS and Linux DEB retain their
  update paths; unsigned macOS installs require manual replacement. Native
  signing checks and per-platform receipts establish actual trust.
- **Validation boundary.**
  - Upgrade, on isolated copies of a real 0.15.1 profile (chat state version
    6, companion version 1) with this source's server: both files upgrade with
    byte-identical backups; a repeat start changes nothing; a blocked backup
    path leaves each file untouched and a retry succeeds; the installed 0.15.1
    sidecar leaves the upgraded files alone; the restore above returns the
    original bytes and 0.15.1 runs on them. The copies were deleted.
  - Runtime's bundle starts laid out as Desktop ships it, without FFmpeg
    (cats-runtime#222).
  - sharp's natives for all three OSes, prepared at sharp's exact versions,
    pass staging's version and binary checks. The sidecar `node_modules` laid
    out as staging lays it out and passed through electron-builder's own
    resource filter keeps sharp whole, and on Windows x64 it loads the server
    and resizes a PNG with sharp (cats-platform#456). That filter now drops
    npm `.bin` links at every depth, checked by a test that fails with the old
    pattern (cats-platform#457). The macOS universal merge rule for sharp's
    single-architecture natives is covered by a test and review; this
    release's macOS build is the first to merge them.
  - Each change passed its own review and CI. Live Claude Code and Codex
    acceptance of the conversation tools did not run (PLAN-134 Phase 7,
    PLAN-135 Phase 6).
  - Release gates enforce full CI on the frozen source, exact module pins,
    complete sources, packaged sidecar and Runtime startup, signing, updater
    metadata, checksums and provenance. This does not claim live native
    interaction on every OS.

Publication results: the `v0.16.0` GitHub Standard Preview, its complete source
assets, platform receipts and Actions run.

## 2026-11-11 — Desktop 0.15.1 standard preview: conversation recovery and Boss Cat coordination

Selected distribution: Desktop **0.15.1 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. This compatible 0.15 update keeps existing
public contracts, configuration and persisted formats.

- **Continue an archived native conversation through Cats history.** Codex's
  archived thread/resume rejection now reports provider_session_unavailable,
  allowing Chat's existing bounded replacement and transcript handoff. The
  original native thread remains archived. (cats-runtime#218)
- **Use the correct conversation context and owner.** Each prompt derives its
  memory checkpoint from its own conversation; owner-started messages use the
  authenticated principal. Telegram answers and sends target each binding's
  owner. (cats-platform#416, cats-platform#417, cats-platform#414)
- **Bounded Boss Cat coordination.** The Boss Cat can consult a status board
  without peer message text in an isolated decision session. Assist heartbeat
  gains a bounded peer section under the existing admission and disclosure
  rules. These are the implemented SPEC-139 slices, not the broader product-scope
  or layered-memory proposals. (cats-platform#419, cats-platform#421,
  cats-platform#424)
- **macOS dictation.** Recognition callbacks no longer block the run loop, and
  a missing microphone produces a clear refusal. (cats-platform#423)
- **Source selection:** cats-runtime@3232270e81831d64d35ccd678cc6d54f2c88b2e1; main@3232270e81831d64d35ccd678cc6d54f2c88b2e1.
- **Exact modules.** Runtime package version **0.6.2** uses the full source SHA
  above, with no changes left out. Platform main at selection is
  `018097ca51a982eccb0f0cd9de89eac058c3a453`; the workflow records the completed
  bump commit as the frozen Desktop source. Shared conversation UI **0.1.0** has
  unchanged producer content at that baseline: content digest
  `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680`,
  tarball SHA-256
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
  The nine shared-tool file pins select cats-one main
  `f8b0d8a6e566b44d788ffc77912665ef46b738d3`.
- **Bundled App.** Usage **0.5.4** remains the latest Usage artifact at Apps
  main `015448936e3685091b09f7d9966104cdd952e68c`:
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Its existing host/SDK
  compatibility remains enforced. No Plugin is bundled. Platform npm, Runtime
  npm, Apps, Plugins and cats-one are separate publication targets.
- **Compatibility and recovery.** No mandatory data conversion or migration is
  introduced. Existing optional fields retain their normalizers and atomic
  writes. Stop processes using the data roots before backing up `~/.cats`,
  configured overrides and workspace attachment directories. On failure preserve
  those roots and reinstall 0.15.1 or return to 0.15.0; restore backups only while
  their writers are stopped. Returning loses these recovery, coordination and
  dictation fixes. Native Codex archives are retained.
- **Signing and updates.** Freeze the bump at `release/v0.15.1`; run exact-source
  CI there, then dispatch desktop-release.yml from that same source with
  `tag=v0.15.1`, the Runtime SHA above and `unsigned=false`. Standard expected
  trust is macOS **signed + notarized**, Windows **unsigned: no certificate**,
  Linux **n/a**. Same-team signed macOS, Windows NSIS and Linux DEB retain their
  update paths; unsigned macOS installs require manual replacement. Native
  signing checks and per-platform receipts establish actual trust.
- **Validation boundary.** The recovery slice passed 96 Runtime and 18 Platform
  rotation tests with independent review. This bump passed 31 focused version,
  frozen Runtime selection and tool-provenance checks. Release gates enforce full CI on the
  frozen source, exact module pins, complete sources, packaged sidecar startup,
  signing, updater metadata, checksums and provenance. This does not claim
  installed upgrade/rollback acceptance or live native interaction on every OS.

Publication results: the `v0.15.1` GitHub Standard Preview, its complete source
assets, platform receipts and Actions run.

## 2026-11-11 — Desktop 0.15.0 standard preview: Cats Directory and quieter native history

Selected distribution: Desktop **0.15.0 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. The minor boundary records the removal of the
previous Settings Cat-management routes; ordinary Cat management now belongs to
Cats Directory. Platform npm, Runtime npm, cats-one, Apps and Plugins are
separate release targets.

- **Manage Cats in Directory.** Listing, editing and adding Cats now use Cats
  Directory, including `/entities/cats/new`. Sidebar, Chat, Plugins, Catlas and
  model-attention entry points open that surface, and the Directory sidebar
  refreshes after changes. `/settings/cats` and `/settings/cats/new` are removed
  without redirects; update saved links to Directory. Settings keeps app-level
  settings and the separate Assistants item. Each Cat's settings now has its own
  `/entities/cats/:catId/settings` URL; deep links and browser history select the
  same Cat. Its profile URL remains `/entities/cats/:catId`.
  (cats-platform#405, cats-platform#407)
- **Catlas jobs stay out of saved Codex history.** Title, navigation and help
  jobs request ephemeral native sessions and check the selected Runtime's
  capability and admission before sending content. Separate jobs stay isolated;
  advice feedback reuses its live job session. Persistent Chat sessions receive
  recognizable names. Unsupported Runtime uses existing cached/builtin fallback
  instead of sending a persistent job. Existing native history is not deleted.
  (cats-platform#404, cats-runtime#215)
- **Recover unavailable conversations and preserve intentional pauses.** Chat
  and direct lanes can replace a confirmed lost native session with transcript
  handoff and bounded retry. Companion own initiative has assist/companion
  modes, daily rhythm and unanswered-message back-off. (cats-platform#398,
  cats-platform#400, cats-runtime#214)
- **Manage AI tools and macOS permissions.** Settings uses the first-run
  install/repair rows for agent CLIs. Permission notices open the relevant macOS
  System Settings pane, and any Screen Recording refusal can request access.
  Startup keeps service details under Show more; every chat delete stays locked
  while another delete is in flight. (cats-platform#396, cats-platform#397,
  cats-platform#399, cats-platform#401, cats-platform#402)
- **Exact inputs.** Runtime **0.6.2**, source
  `fb50e59ab2244bd2c45ae93fa11345cb7507011c`, is current Runtime main at
  selection, with no changes left out. Usage **0.5.4** remains the latest Usage
  artifact at
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Shared conversation UI
  **0.1.0** retains content digest
  `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680`
  and tarball SHA-256
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`;
  its producer files are unchanged on selected Platform main
  `c0d49d898d030ab47256000cfcf51d9f615c4cce`. The nine shared-tool file pins
  still match cats-one main `0ddce6621b4f0b60b93bfee7c617ee5ecab01eb9`.
  The workflow records the frozen Platform bump SHA and all packaged sources.
  Bundled Catlas and orchestrator knowledge revision `2026-11-11.1` declares
  the matching `0.15.x` host range. Existing local knowledge adoptions remain
  stored but their former bundle digest no longer applies; resubmit and adopt
  them against the new bundle to make them active again. No stored-data rewrite
  is required.
- **Compatibility, backup and recovery.** The Cat-management route removal is
  the supported-workflow break requiring 0.15.0. App SDK, public provider APIs,
  configuration and stored data retain compatible formats; added session and
  companion fields normalize existing records without a mandatory conversion.
  Usage remains compatible with SDK 1.9.0 and the minimum host requirement.
  Before installation, stop processes using the data roots and back up `~/.cats`
  and configured overrides. Preserve those roots on failure, reinstall 0.15.0 or
  return to 0.14.4, and restore backups only while all users of those roots are
  stopped. Returning restores the old Cat-management routes and prior native
  history behavior; it does not remove already-created native conversations.
- **Signing and updates.** Dispatch desktop-release.yml from the frozen bump
  source with `tag=v0.15.0`, the full Runtime SHA above and `unsigned=false`.
  Expected Standard trust is macOS **signed + notarized**, Windows **unsigned:
  no certificate**, Linux **n/a**. Native checks and build receipts establish
  actual trust. Windows x64/arm64 NSIS installers, universal macOS DMG/ZIP and
  Linux amd64/arm64 DEBs retain their existing update paths. Unsigned macOS
  installations require manual replacement.
- **Validation boundary.** Selected Platform main and Runtime #215 passed their
  required CI. Isolated Windows Codex acceptance exercised actual Catlas jobs,
  confirmed zero saved native threads/rollouts and same-ID persistent resume.
  Setup and missing-admission regressions passed after updating the Runtime
  fixture. Version, source and artifact-pin checks apply to this bump. Full
  release CI, source bundles, packaged identity, signing, updater metadata,
  checksums and provenance gate publication. Installed upgrade/rollback and
  native macOS/Linux interaction were not exercised by that local acceptance.
  Boss Cat and product-scope proposals added to docs are not shipped features.

Publication results: the `v0.15.0` GitHub Standard Preview, its platform/source
receipts and Actions run.

## 2026-11-10 — Desktop 0.14.4 standard preview: faster chat deletes and a quieter idle sidecar

Selected distribution: Desktop **0.14.4 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. This compatible 0.14 patch makes deleting a
chat from RECENTS show progress and spend less time waiting. It also stops a
paused companion lane from rewriting the profile every minute.
Platform npm, Runtime npm, cats-one, Apps and Plugins are separate release targets.

- **Delete progress on the row.** A RECENTS item being deleted swaps its overflow
  button for a spinner and stops selecting; a parallel group shows the spinner on
  its header and locks its rows. Delete stays disabled on other recents until
  the delete in flight settles (cats-platform#389).
- **Cheaper state reads and writes.** Replacing one Core record no longer
  deep-copies its whole collection, so the Chat-to-Core projection on every store
  read and write is no longer quadratic in profile size (cats-platform#390). The
  Chat store reuses its normalized snapshot while the state file's text is
  unchanged. Every read still loads the file, so other writers are seen; text that
  needed an upgrade, repair or migration is never reused (cats-platform#391).
- **Deletes are not cancelled by a slow Runtime.** Deleting a chat waits for
  Runtime to delete its sessions with a 60-second limit instead of the general
  5-second one. Previously a slower provider delete failed the chat delete while
  Runtime still finished it. A session Runtime no longer has is no longer recorded
  as a maintenance error, which rewrote the profile during the delete
  (cats-platform#392).
- **Background polls wait for the previous answer.** The operator snapshot
  (5 s) and the desktop-control panel (2 s) skip a tick while their previous
  request is out, so a slow server no longer collects a queue of identical
  requests that hold the connections a delete needs (cats-platform#393).
- **A paused companion lane is left alone.** When a companion's direct lane is
  paused on a session error, the life loop no longer reports it woken every
  minute, logging an "awake" event and rewriting the whole profile, its backup and
  the activity log each time. It backs off for five minutes and records the
  failure once. The lane stays paused until its owner resets or retargets it, as
  its error says (cats-platform#394).
- **Exact inputs.** Runtime **0.6.2**, source
  `1bbba8d0f12450af8c9fcdedcb55d7051fe69f5f`, is current Runtime main at
  selection, with no changes left out. Usage **0.5.4** remains at
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Shared conversation UI
  0.1.0 retains content digest
  `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680`
  and tarball SHA-256
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
  Shared tooling selects cats-one main
  `0ddce6621b4f0b60b93bfee7c617ee5ecab01eb9`; its nine pinned files retain
  identical bytes and executable modes.
  The workflow records the merged Platform bump SHA and all packaged sources.
- **Compatibility and recovery.** Public API, App SDK, configuration and stored
  data retain their formats; there is no migration. The read cache lives in
  memory only. Usage's minimum host version accepts 0.14.4. Before installing,
  stop processes using the data roots and back up `~/.cats` and configured
  overrides. Preserve them on failure and reinstall 0.14.4 or return to 0.14.3
  without conversion. Restore backups only while processes using those roots are
  stopped.
- **Signing and updates.** Dispatch desktop-release.yml from the merged bump
  source with `tag=v0.14.4`, the full Runtime SHA above and `unsigned=false`.
  Expected Standard trust is macOS **signed + notarized**, Windows **unsigned:
  no certificate**, Linux **n/a**. Native checks and build receipts establish
  actual trust. NSIS, same-team signed macOS and Linux DEB retain their update
  paths; portable and unsigned macOS installations require manual replacement.
- **Validation boundary.** cats-platform#389 to cats-platform#394 each passed
  full CI before merging. Offline replays ran under the Cats Electron runtime on
  copies of a 5.5–6.1 MB profile. A chat delete's store work fell from 3.0–3.2 s
  to 0.7–0.8 s, and a background poll's two Core reads from about 0.7 s to 0.2 s.
  Old and new projection outputs were byte-identical. A companion life tick on the
  paused lane cost 1.4–1.9 s per minute before these changes; with #394 the loop
  backs off instead. The isolated source candidate built, reached first-run setup
  with Platform and Runtime ready, and stopped cleanly. Not exercised locally: a
  delete in an installed build, visible-window CPU, the cost of `/api/app-shell`
  (which still awaits Runtime health and setup state), native macOS and Linux, and
  installed upgrade and rollback. Full release CI, packaged source, signing,
  checksum and provenance gates remain required.

Publication results: the `v0.14.4` GitHub Standard Preview, platform receipts and
Actions run. Verification checks immutable status, tag source, complete public
assets and hashes, updater metadata and build provenance.

## 2026-11-09 — Desktop 0.14.3 standard preview: reliable npm provider installation

Selected distribution: Desktop **0.14.3 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. This compatible 0.14 patch repairs provider
installation and makes Codex initialization advisory during Catlas creation.
Platform npm, Runtime npm, cats-one, Apps and Plugins are separate release targets.

- **Install on current Node LTS.** Provider installers use npm's normal engine
  policy instead of adding `--engine-strict`. This lets Cline install on Node 26
  when a transitive dependency still declares Node 20/22/24. Explicit user engine
  policy remains effective; the separate npm self-update retains its engine guard.
- **Run the selected install script.** Newer npm receives one-off approval for
  the selected CLI at its resolved exact version. Older npm keeps its normal
  behavior. No persistent approval or blanket transitive-script authorization is
  added; user policies such as `ignore-scripts` remain effective. Installation
  and Repair verify both the exact package and a bounded successful CLI
  `--version` response. Repair can restore an already-current broken installation.
- **Create Catlas while initialization is unverified.** The Codex initialization
  terminal and explicit recheck remain available. Initialization status no longer
  locks creation or runs a diagnostic during submission. Actual model turns retain
  Runtime's permission checks; finish Codex setup before chatting if needed.
- **Exact inputs.** Runtime **0.6.2**, source
  `1bbba8d0f12450af8c9fcdedcb55d7051fe69f5f`, is current Runtime main at
  selection, with no changes left out. Usage **0.5.4** remains at
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Shared conversation UI
  0.1.0 retains content digest
  `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680`
  and tarball SHA-256
  `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
  Shared tooling selects cats-one main
  `0ddce6621b4f0b60b93bfee7c617ee5ecab01eb9`; its nine pinned files retain
  identical bytes and executable modes.
  The workflow records the merged Platform bump SHA and all packaged sources.
- **Compatibility and recovery.** Public API, App SDK, configuration and stored
  data retain their formats; there is no migration. Usage's host requirement
  accepts 0.14.3. Before installing, stop processes using the data roots and back
  up `~/.cats` and configured overrides. Preserve them on failure and reinstall
  0.14.3 or return to 0.14.2 without conversion. Returning restores the previous
  setup behavior. Restore backups only while processes using those roots are stopped.
- **Signing and updates.** Dispatch desktop-release.yml from the merged bump
  source with `tag=v0.14.3`, the full Runtime SHA above and `unsigned=false`.
  Expected Standard trust is macOS **signed + notarized**, Windows **unsigned:
  no certificate**, Linux **n/a**. Native checks and build receipts establish
  actual trust. NSIS, same-team signed macOS and Linux DEB retain their update
  paths; portable and unsigned macOS installations require manual replacement.
- **Validation boundary.** cats-platform#386 and cats-platform#387 passed full
  CI and independent review. Isolated Windows installs on Node 26.13.0/npm 11.20.0
  passed actual Cline 3.0.74, OpenCode 1.19.5 and Kilo 7.8.27 version probes;
  same-version OpenCode Repair recovered a deliberately broken command. Windows
  provider regressions passed 13 tests, existing observations 15, and setup asset
  checks 6. Linux/macOS helper regressions passed 25 tests under WSL. The Desktop
  host build and isolated source-candidate startup/shutdown passed. Basic CLI
  startup does not assert authentication or a model turn. Native macOS helper
  execution, clean-machine UAC and installed upgrade/rollback were not exercised
  locally. Full release CI, packaged source, signing, checksum and provenance
  gates remain required.

Publication results: the `v0.14.3` GitHub Standard Preview, platform receipts and
Actions run. Verification checks immutable status, tag source, complete public
assets and hashes, updater metadata and build provenance.

## 2026-11-05 — Desktop 0.14.2 standard preview: initialize Codex before starting Catlas

Selected distribution: Desktop **0.14.2 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. This compatible 0.14 patch adds Codex
first-time setup to the existing Windows onboarding flow. Platform npm, Runtime
npm, cats-one, Apps and Plugins are separate release targets.

- **Complete Codex setup after login.** The native Windows Codex row offers a
  real Command Prompt terminal in an owned empty temporary workspace. Codex
  handles sandbox choices, configuration and UAC. PowerShell scripts stays
  optional; opening a terminal does not count as initialization completing.
- **Check the actual target before enabling Catlas.** Every Codex submission
  and retry asks the host for fresh readiness before posting account completion.
  Known WSL, Docker and non-CLI targets do not require the native Windows sandbox.
  Unverified native setup keeps account entry intact and offers the sign-in page,
  another tool or Catlas off. Unknown or ambiguous targets, and native launch
  arguments concealed by Runtime's public configuration, stay unverified.
  While tool discovery is pending, no default is submitted; explicitly choosing
  Not now permits finishing immediately and survives a late discovery reply.
- **Keep checks read-only and bounded.** The probe sends only initialize,
  initialized and windowsSandbox/readiness. It creates no thread or model turn,
  writes no provider configuration and installs no sandbox. Shutdown waits for
  owned process cleanup. Runtime retains its actual-session permission guard;
  this Desktop UI preflight is not an API authorization flag.
- **Exact inputs.** Runtime **0.6.2**, source
  `1bbba8d0f12450af8c9fcdedcb55d7051fe69f5f`, is current Runtime main at
  selection, with no changes left out. Usage **0.5.4** remains at
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. The shared conversation UI
  remains 0.1.0, content digest
  `957e4717942c5e987270769a4dea593e2d26b321715abf6dfed1046eb507c680`,
  tarball SHA-256 `363e784f2d0571522006797b01772be55384ecec4ae0bccb254eabd7b6783501`.
  The workflow records the merged Platform bump commit and all packaged sources.
- **Compatibility and recovery.** Public API, App SDK, configuration and stored
  data retain their formats; there is no migration. Usage's host requirement
  accepts 0.14.2. Before installing, stop processes using the data roots and back
  up `~/.cats` and configured overrides. Preserve these directories on failure
  and reinstall 0.14.2 or return to 0.14.1 without conversion. Restore backups
  only while all processes using those roots are stopped.
- **Signing and updates.** Dispatch desktop-release.yml from the merged bump
  source with `tag=v0.14.2`, the full Runtime SHA above and `unsigned=false`.
  The workflow creates the preview tag and immutable prerelease. Expected
  Standard trust is macOS **signed + notarized**, Windows **unsigned: no
  certificate**, Linux **n/a**. Configured native checks and receipts establish
  actual trust. NSIS, same-team signed macOS and Linux DEB retain their update
  paths; portable and unsigned macOS installations require manual replacement.
- **Validation boundary.** The source fix passed 90 focused host, probe, renderer
  and boundary tests, ten Chrome wizard scenarios, affected TypeScript checks
  and Desktop/server/renderer builds. Four private Codex 0.166.0 configurations
  remained byte-identical after native checks. The isolated source candidate
  reached first-run setup and drained normally. Independent review found no
  remaining blockers. A further 26 Google onboarding and Catlas-page regression
  checks passed after correcting the pending-discovery Not now selection.
  Full candidate CI and the existing release source, package, signing, checksum
  and provenance gates remain required. Real clean-machine UAC initialization
  and installed upgrade/rollback were not
  exercised locally; startup and fixture results are separate evidence.

Publication results: the `v0.14.2` GitHub Standard Preview, platform receipts and
Actions run. Verification checks immutable status, tag source, the complete
public asset set and hashes, updater metadata and build provenance.

## 2026-11-05 — Desktop 0.14.1 standard preview: reliable clean-machine setup

Selected distribution: Desktop **0.14.1 standard-profile preview**, using App SDK
**1.9.0** and bundled **Usage 0.5.4**. Platform npm, Runtime npm, cats-one, Cats Bot,
Apps and Plugins remain separate release targets.

- **Windows installation paths survive elevation.** Node.js, Git, GitHub CLI and
  Visual C++ Runtime preserve paths containing spaces, Unicode and quotes when
  asking for administrator permission. A cancelled launch or missing/unreadable
  elevated result returns a structured failure instead of silently losing JSON.
- **Provider installers preserve temporary paths.** Antigravity, Grok, Muse and
  Goose use the same native argument serialization, including a TEMP directory
  with spaces, and retain the child installer's exit status.
- **Successful MSI installs can request a Windows restart.** Node.js, GitHub CLI
  and Visual C++ Runtime accept MSI 3010 as success with an explicit system-restart
  result. They never reboot Windows automatically. Genuine installer errors remain
  failures. Desktop retains system-restart advice for the current host session
  through rechecks and subsequent helper runs, including a ready CLI, in Settings,
  first-run setup and bootstrap recovery. The wizard never substitutes a Restart
  Cats button. Runtime PATH refresh cannot clear an explicit Node.js/GitHub CLI reboot.
- **DryRun previews do not install.** Windows Node.js, Git, GitHub CLI and Visual
  C++ Runtime, and macOS/Linux Node.js, return planned actions before elevation,
  download or installation, including Apply, Upgrade and Force modes.
- **First-run wizard.** This carries the 0.14.0 source changes described below:
  one wizard, explicit read/check actions, only selected rows applied, and a final
  start-at-login choice. Compared with the previous published Desktop 0.13.4, it
  also carries Runtime's unreadable-provider-configuration backup and the 0.14.x
  product-knowledge declarations. No 0.14.0 installation is required first.
- **Exact source and artifacts.** Runtime **0.6.2**, source
  `1bbba8d0f12450af8c9fcdedcb55d7051fe69f5f`, is current Runtime main at source
  selection, with no changes left out. Usage **0.5.4** stays at
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. The source manifest and
  packaged OS receipts record the merged bump commit and exact Runtime/App inputs.
- **Compatibility and recovery.** This patch preserves 0.14 public API, App SDK,
  configuration and stored-data formats and introduces no migration. The 0.14.0
  section below describes the compatible wizard changes from 0.13.4. Usage 0.5.4's
  minimum host requirement accepts 0.14.1. Before installation, stop processes
  using the data roots and back up `~/.cats`, including configured overrides.
  On installation/startup failure, keep those directories and configuration backups
  intact and reinstall 0.14.1 or the previous published 0.13.4. Returning to 0.13.4
  needs no data conversion and restores its previous setup behavior. Restore a
  backup only while all processes using the roots are stopped.
- **Signing and updates.** Dispatch `desktop-release.yml` from the merged bump
  source with `tag=v0.14.1`, the full Runtime SHA above and `unsigned=false`.
  The workflow creates the prerelease and tag. Expected Standard trust is macOS
  **signed + notarized**, Windows **unsigned: no certificate**, Linux **n/a**;
  platform receipts and native checks establish the actual trust. Windows NSIS,
  signed macOS with the same Developer ID team and Linux DEB retain their update
  paths. Portable and unsigned macOS installations require manual replacement.
- **Validation boundary.** The installer fixes passed 140 focused checks on
  Windows, including real PowerShell 5.1 child processes, elevation relay fixtures,
  native argv round trips, MSI exit results and mutation-blocked previews. All 38
  Windows PowerShell sources parsed. Unix previews ran in Git Bash; native macOS
  and Linux and a real clean-machine UAC installation were not exercised locally.
  The host build and 61 consumer checks passed; the real first-run page fixture
  passed 51 distinct scenarios with zero page errors. Ready/missing reboot advice
  screenshots were visually checked. Release-contract checks passed 145 cases.
  Independent review found no remaining blockers. Candidate CI supplies full test
  validation; publication checks all architectures, packaged identity, updater
  metadata, complete sources, checksums, provenance and configured signing.
  Installed upgrade/rollback acceptance remains separate from packaging evidence.

Publication results: the `v0.14.1` GitHub Standard Preview, its platform receipts
and Actions run. Verification checks immutable status, tag source, the complete
public asset set and hashes, updater metadata and build provenance.

## 2026-11-04 — Desktop 0.14.0 standard preview: first run is one wizard that runs only what you ask

Selected distribution: Desktop **0.14.0 standard-profile preview**, using App SDK
**1.9.0** and bundled **Usage 0.5.4**. Platform npm, Runtime npm, cats-one, Cats Bot,
Apps and Plugins are separate release targets.

0.14.0 is a minor because #382 replaces the first-run workflow
([ADR-146](decisions/146-make-desktop-first-run-one-wizard-that-runs-only-what-the-owner-asks.md)).
Stored data stays compatible with 0.13, and an owner who has finished setup does not
see the wizard.

- **First run is one five-step wizard** (#382,
  [SPEC-136](specs/SPEC-136-desktop-first-run-wizard.md)). Desktop draws choose tools,
  this computer, and sign-in and models. Platform draws your account, and Catlas and
  start. A browser without Desktop sees the last two only.
  - **Nothing runs until asked.** Choosing tools starts no process, and no tool is
    preselected. Check this computer saves the choice and then reads. With nothing
    chosen, the button is Continue without tools.
  - **Only a ticked row changes the computer.** Rows start unticked and run top down,
    one at a time, with a fresh read after each. A row shows the command, the script's
    SHA-256 and how to do it by hand. Nothing installs a dependency implicitly, so the
    wizard never starts a Node.js installer its page did not name.
  - **Tools keep the provider/model selector's order.** The this computer page alone
    groups them by dependency, because Node.js has to come before what needs it.
  - **Sign-in opens a real terminal** with a fixed command for each tool. A tool without
    a verified command gets Runtime's hint and documentation link.
  - **Ollama and connections say what they are.** Ollama shows its three stages, and
    its first model downloads through the loopback endpoint Runtime has saved. OpenClaw
    and remote Ollama are connections, which never say "installed".
  - **Failures stay readable.** A failed tool never blocks finishing, and every setup
    failure reaches the details page, on the Desktop and Platform pages alike. Without
    Desktop there is no details page.
  - **The final button lists what it does**, including how many changes setup made to
    the computer. Start at login is now a visible checkbox, ticked by default, and it
    takes effect when that button is pressed. Quitting earlier registers nothing.
- **Decisions this release carries.** ADR-146 names four first-run behaviors that
  reverse earlier records, and each can be reversed without undoing the rest:
  - D1: no background checks during first run;
  - D2: Node.js leaves the picker and the this computer page uses rows;
  - D3: Apply and Detect after applying leave onboarding, and Settings → Runtime keeps
    both;
  - D4: the selector's order replaces native-then-npm.
- **Current Runtime source.** Compared with Desktop 0.13.4, the bundled Runtime adds
  only cats-runtime#213. Saving over a `providers.yaml` Runtime could not read now keeps
  a copy beside it (`providers.yaml.invalid-*.bak`, the five newest), and refuses the
  save with a 409 if that copy cannot be made. The wizard's first page offers this
  replacement, so this release needs that commit.
- **Bundled product knowledge.** The Catlas and orchestrator bundles advance to revision
  `2026-11-04.1` with `platformRange: "0.14.x"`. Without the change, the 0.13-only
  declarations would disable them on the new host. Their contents and capability
  requirements are unchanged.
- **Exact source and artifacts.**
  - Runtime **0.6.2**, source `1bbba8d0f12450af8c9fcdedcb55d7051fe69f5f`,
    Runtime main at source selection, with no changes left out.
  - Usage **0.5.4** remains
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - The complete source manifest and each packaged OS receipt record the merged
    Platform bump commit and these exact Runtime/App inputs.
- **Compatibility and recovery.** Core format, App SDK, public API and configuration
  requirements do not change, and no data migration is introduced. Usage 0.5.4 declares
  `catsPlatform` `^0.6.0`, a minimum host version (ADR-128), so it accepts 0.14.0.
  - **An owner who finished setup** keeps their start-at-login preference, applied at
    each launch as before, and later launches keep the background checks.
  - **A 0.13.4 profile that never finished setup** opens the wizard, which reads its
    saved selection. 0.13.4 registered start at login at first launch. 0.14.0 leaves
    that entry alone until the final button writes the choice.
  - **No new preference or state key.** Three things can newly appear on disk, and none
    needs conversion:
    - `setup-wizard-draft.json` beside the host state, written only when the wizard asks
      for a restart, then read once and removed. 0.13.4 ignores it.
    - New event kinds in the existing bounded setup history. 0.13.4 keeps them as
      ordinary entries.
    - `providers.yaml.invalid-*.bak`, as above. 0.13.4 ignores these copies.
  - **Returning to 0.13.4** needs no conversion and restores its older first-run screens
    and Runtime behavior.
  - Before upgrading, stop Cats processes using these data roots and back up
    `~/.cats`, including any configured Desktop, Platform or Runtime data-root
    overrides. If installation or startup fails, keep the data and reinstall
    0.14.0 or return to 0.13.4 without resetting data. Restore a backup only with
    all processes using those roots stopped.
- **Signing and updates.** Manually dispatch `desktop-release.yml` from the merged
  bump source with `tag=v0.14.0`, the Runtime SHA above and `unsigned=false`. The
  workflow creates a prerelease and its tag; no tag push selects this preview.
  - Expected standard trust: macOS **signed + notarized**, Windows
    **unsigned: no certificate**, Linux **n/a**. Actual trust is recorded by the
    platform receipts and signature/notarization checks.
  - Standard-profile Windows NSIS, signed macOS using the same Developer ID team
    and Linux DEB installs retain their update paths. Portable builds use manual
    replacement; an unsigned Mac install needs a manual standard install.
- **Validation boundary.** #382 and cats-runtime#213 each passed the full hosted CI, and
  an independent review of the whole change had its 12 findings fixed.
  - The real wizard page against a fake host passed 44 of 44
    (`scripts/test-first-run-wizard-renderer.mjs`).
  - Isolated Electron candidates on Windows, with the real main process, preload, Runtime
    and Platform, went from tools to the Lobby and from Platform back to the this
    computer page and forward. Start at login unticked persisted as false, and `host.log`
    held fixed words. The build after the review repeated only back and forward.
  - All 23 row helpers ran in check mode through the host's own code on a development
    machine, with nothing applied.
  - Affected suites with each file isolated on Windows: 1,236 passed, 7 skipped, and 1
    failed, `desktop renderer CDP writes the decoded screenshot`. It expects a Unix file
    mode and fails the same way on unmodified main on that machine.
  - Runtime's affected suite: 31 passed, and the refused-backup case is skipped on
    Windows.
  - Not covered, on any OS:
    - a real install through a ticked row, because a candidate cannot run helpers,
      including installs on a clean Windows 11 VM and declining UAC;
    - first runs on macOS and Linux;
    - opening a real terminal and signing in through it;
    - pulling a real Ollama model;
    - start at login left unticked, and restarting Cats from the wizard, on an installed
      copy;
    - an installed 0.13.4-to-0.14.0 update, including an existing profile.
  - The release workflow enforces packaged startup, offline App activation,
    complete-source identity, signing, updater metadata and asset provenance. A public
    source ZIP is verified against its published manifest/checksum.
  - Installed Desktop updater and clean-machine installation acceptance are separate
    from these checks.
  - Publication results: the `v0.14.0` GitHub prerelease and its Actions run.

## 2026-11-04 — Desktop 0.13.4 standard preview: fresh Windows npm-provider checks

Selected distribution: Desktop **0.13.4 standard-profile preview**, using App SDK
**1.9.0** and bundled **Usage 0.5.4**. This is a compatible 0.13 patch. Platform
npm, Runtime npm, cats-one, Cats Bot, Apps and Plugins are separate release targets.

- **Fresh Windows accounts can plan provider installation.** When the npm global
  directory did not exist yet, npm's `ENOENT` stderr terminated the read-only
  provider check under Windows PowerShell 5.1 before it could return JSON. The
  shared npm installer now treats that native missing-directory result as an
  absent package or unknown version, allowing npm-folder setup and provider
  installation to be planned together. Check-only mode does not create the folder.
  - The same handling covers an installed CLI whose npm version cannot be read
    and Pi's superseded-package probes. Permission errors and PowerShell errors
    that merely mention `ENOENT` still propagate.
- **Current Runtime source.** Compared with Desktop 0.13.3, the bundled Runtime
  includes native Muse and ACP work tools (cats-runtime#208), refreshed Copilot
  models and Fusion tier (#209), separate startup and turn-inactivity timeouts
  (#211), and preserved Grok session provenance during discovery (#212).
- **Exact source and artifacts.**
  - Runtime **0.6.2**, source `c1d0111dd8d2bd4668e0d6d4f93afc20af9bd77b`,
    Runtime main at source selection, with no changes left out.
  - Usage **0.5.4** remains
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - The complete source manifest and each packaged OS receipt record the merged
    Platform bump commit and these exact Runtime/App inputs.
- **Compatibility and recovery.** Core format, App SDK, public API and configuration
  requirements do not change, and no data migration is introduced. Usage's existing
  host/SDK compatibility remains applicable. Returning to 0.13.3 needs no format
  conversion and restores its older helper and Runtime behavior.
  - Before upgrading, stop Cats processes using these data roots and back up
    `~/.cats`, including any configured Desktop, Platform or Runtime data-root
    overrides. If installation or startup fails, keep the data and reinstall
    0.13.4 or return to 0.13.3 without resetting data. Restore a backup only with
    all processes using those roots stopped.
- **Signing and updates.** Manually dispatch `desktop-release.yml` from the merged
  bump source with `tag=v0.13.4`, the Runtime SHA above and `unsigned=false`. The
  workflow creates a prerelease and its tag; no tag push selects this preview.
  - Expected standard trust: macOS **signed + notarized**, Windows
    **unsigned: no certificate**, Linux **n/a**. Actual trust is recorded by the
    platform receipts and signature/notarization checks.
  - Standard-profile Windows NSIS, signed macOS using the same Developer ID team
    and Linux DEB installs retain their update paths. Portable builds use manual
    replacement; an unsigned Mac install needs a manual standard install.
- **Validation boundary.** The focused Windows helper suite passed 15 tests under
  Windows PowerShell 5.1 and the helper fix passed independent review. The Cats Bot
  consumer regression passed 25 tests with one Unix-only case skipped, and its
  typecheck passed; this does not publish a Cats Bot update. The affected customer
  confirmed that creating the missing folder allowed Bot launch and conversation.
  - Full candidate validation uses the required CI checks. The release workflow
    enforces packaged startup, offline App activation, complete-source identity,
    signing, updater metadata and asset provenance. A public source ZIP is verified
    against its published manifest/checksum.
  - Installed Desktop updater and clean-machine installation acceptance are
    separate from these checks.
  - Publication results: the `v0.13.4` GitHub prerelease and its Actions run.

## 2026-11-02 — Desktop 0.13.3 standard preview: Windows updates no longer stop Cats Bot

Selected distribution: Desktop **0.13.3 standard-profile preview**, using App SDK
**1.9.0** and bundled **Usage 0.5.4**. This is a compatible 0.13 patch. Platform
npm, Runtime npm, cats-one, Apps and Plugins are separate release targets.

- **Windows updates stop only Desktop (#376).** The NSIS installer and uninstaller
  closed every process whose path started with the install folder, with no separator,
  so `Programs\Cats` also matched `Programs\Cats Bot`. Installing or uninstalling
  Desktop terminated a running Cats Bot without an exit record, and nothing started it
  again. The running-app check now matches only `Programs\Cats\`.
  - It also finds a single remaining Desktop process, which the previous check read as
    none on Windows PowerShell 5.1, and it never stops the process running the check.
  - When PowerShell is unavailable, the check still matches `Cats.exe` by image name
    for the current user. macOS and Linux packages are unchanged.
- **One more stop during the transition.** An upgrade runs the uninstaller of the
  installed copy, so updating from 0.13.2 or earlier still stops a running Cats Bot
  once. Start Cats Bot again after that update, or sign in again if it starts at login.
  Updates from 0.13.3 onward leave it running.
- **Exact source and artifacts.**
  - Runtime **0.6.2**, source `c6e575b672ecaf3d6113c08260720b57c7d62765`, the same
    source Desktop 0.13.2 selected. Later Runtime changes, including native Muse and
    ACP work tools (#208) and the Copilot catalog refresh (#209), are not included.
  - Usage **0.5.4** remains
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - The complete source manifest and each packaged OS receipt record the merged
    Platform bump commit and the exact Runtime/App inputs above.
- **Compatibility and recovery.** Core format, App SDK, public API and configuration
  requirements do not change, and no data migration is introduced. Usage's existing
  host/SDK compatibility remains applicable. Returning to 0.13.2 needs no format
  conversion and restores the previous check, so its updates stop Cats Bot again.
- **Signing and updates.** Manually dispatch `desktop-release.yml` from the merged bump
  source with `tag=v0.13.3`, the Runtime SHA above and `unsigned=false`. The workflow
  creates a prerelease and its tag; no tag push selects this preview.
  - Expected standard trust: macOS **signed + notarized**, Windows
    **unsigned: no certificate**, Linux **n/a**. Actual trust is recorded by the
    platform receipts and signature/notarization checks.
  - Standard-profile 0.13.2 Windows NSIS, signed macOS using the same Developer ID team
    and Linux DEB installs retain their update paths. Portable builds use manual
    replacement; an unsigned Mac install needs a manual standard install.
- **Validation boundary.** #376 passed its required CI and two rounds of independent
  review. The complete `installer.nsh` compiled through electron-builder 26.16.1 for
  both installer and uninstaller. Throwaway x64 installers ran silently against
  sentinel processes in a sibling folder: the previous check reproduced the stop, the
  new check spared the sibling on a fresh install, an upgrade, a single remaining
  process and a direct uninstall, and an upgrade from the previous check stopped it once.
  - The interactive wizard, arm64, a packaged Desktop build and an installed
    Desktop-with-Cats-Bot update were not exercised by these checks.
  - The release workflow enforces packaged startup, offline App activation,
    complete-source identity, signing, updater metadata and asset provenance. A public
    source ZIP is verified against its published manifest/checksum.
  - An installed 0.13.2-to-0.13.3 updater acceptance is separate from these checks.
  - Publication results: the `v0.13.3` GitHub prerelease and its Actions run.

## 2026-11-02 — Desktop 0.13.2 standard preview: host diagnostics and setup sign-in advice

Selected distribution: Desktop **0.13.2 standard-profile preview**, using App SDK
**1.9.0** and bundled **Usage 0.5.4**. This is a compatible 0.13 patch. Platform
npm, Runtime npm, cats-one, Apps and Plugins are separate release targets.

- **Windows Claude subscription sign-in (#373).** Setup asks the installed CLI for
  `auth status --json` through the existing hidden process runner, with a 10-second
  timeout. Only a successful boolean `loggedIn` marks authentication ready, so a
  signed-in subscription no longer asks for login when `ANTHROPIC_API_KEY` is absent.
  API-key and fixture overrides remain, and the CLI's output is never returned.
  macOS and Linux helpers are unchanged.
- **Stale setup advice (#374).** A newer Runtime inventory observation for the same
  installed CLI now supersedes an older helper recommendation: explicit missing auth
  stays, an auth-only recommendation is omitted when auth is not required, and unknown
  auth offers a neutral read-only check. Failed or incomplete actions and other restart
  or elevation advice remain. The original helper record is kept unchanged and labelled
  as the previous setup result, in English and Traditional Chinese.
- **Bounded host diagnostics (#372).** Installed Desktop now writes `host.log` for
  startup and exit, launch context, bootstrap and service state, display and window
  geometry, and renderer or GPU exits. Records exclude arbitrary error messages,
  conversation text, titles, URLs and environment or argument dumps, and detailed
  movement logging is opt-in. The host log keeps a 256 KiB current file and three
  backups. Platform and Runtime stdout/stderr logs keep a 256 KiB current file and one
  `.previous` snapshot, including oversized existing files. A diagnostic storage
  failure does not stop service startup. There are no crash dumps or uploads. See
  [Desktop diagnostic logs](deployment.md#desktop-diagnostic-logs).
- **Exact source and artifacts.**
  - Runtime **0.6.2**, source `c6e575b672ecaf3d6113c08260720b57c7d62765`, the same
    source Desktop 0.13.1 selected. Later Runtime changes, including native Muse and
    ACP work tools (#208) and the Copilot catalog refresh (#209), are not included.
  - Usage **0.5.4** remains
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - The complete source manifest and each packaged OS receipt record the merged
    Platform bump commit and the exact Runtime/App inputs above.
- **Compatibility and recovery.** Core format, App SDK, public API and configuration
  requirements do not change, and no data migration is introduced. Usage's existing
  host/SDK compatibility remains applicable.
  - Log rotation bounds ordinary diagnostic logs, not user data. An oversized existing
    Platform or Runtime log is reduced to the bounded files on start.
  - Returning to 0.13.1 needs no format conversion. It restores the Windows Claude
    misdetection, the stale setup advice and the previous logging: `host.log` is no
    longer written, and each start replaces the service logs' `.previous` snapshots.
- **Signing and updates.** Manually dispatch `desktop-release.yml` from the merged bump
  source with `tag=v0.13.2`, the Runtime SHA above and `unsigned=false`. The workflow
  creates a prerelease and its tag; no tag push selects this preview.
  - Expected standard trust: macOS **signed + notarized**, Windows
    **unsigned: no certificate**, Linux **n/a**. Actual trust is recorded by the
    platform receipts and signature/notarization checks.
  - Standard-profile 0.13.1 Windows NSIS, signed macOS using the same Developer ID team
    and Linux DEB installs retain their update paths. Portable builds use manual
    replacement; an unsigned Mac install needs a manual standard install.
- **Validation boundary.** #372 passed 56 affected diagnostics, supervisor and placement
  tests after its final change, including a full two-service startup case. An isolated
  candidate acceptance on this Runtime source ran before that final change, and monitor
  hot-plug, DPI changes and GPU loss were not exercised. #373 passed 8 targeted Windows installer
  tests and a read-only run on an affected Windows machine. #374 passed 72 focused
  setup, auth, inventory, readiness and bootstrap tests. Each had independent review.
  - The release workflow enforces packaged startup, offline App activation,
    complete-source identity, signing, updater metadata and asset provenance. A public
    source ZIP is verified against its published manifest/checksum.
  - An installed 0.13.1-to-0.13.2 updater acceptance is separate from these checks.
  - Publication results: the `v0.13.2` GitHub prerelease and its Actions run.

## 2026-11-01 — Desktop 0.13.1 standard preview: refreshed provider model catalogs

Selected distribution: Desktop **0.13.1 standard-profile preview**, using App SDK
**1.9.0** and bundled **Usage 0.5.4**. This is a compatible 0.13 patch. Platform
npm, Runtime npm, cats-one, Apps and Plugins are separate release targets.

- **Current provider/model choices.** Runtime #207 refreshes the requested
  Codex, Claude, Antigravity, Grok, Muse and Cursor catalogs from account/picker
  evidence, preserving per-model controls, labels and native execution IDs.
  - Codex adds **GPT-6.1 Terra**, third in picker order: Low, Medium, High,
    Extra high, Max and Ultra; default **Low**, context **500000**.
  - Cursor adds **DeepSeek V4.1 Flash 1017**, retaining its exact native variants
    and picker-preselected defaults.
  - Counts are 8 Codex, 12 Claude, 5 Antigravity, 4 Grok, 3 Muse and 49 Cursor
    entries. No existing model was removed or changed. Other provider scopes
    retain their catalogs; custom model-string input remains available.
  - Copilot retains its earlier 14-entry catalog and date: both machine and
    interactive reads returned feature HTTP 403 after sign-in. This release
    does not claim a fresh Copilot account catalog.
  - Desktop and Playground consume one Runtime factory. Existing resumed
    sessions retain resolved bindings; new selections use the current catalog.
- **Exact source and artifacts.**
  - Runtime **0.6.2**, source
    `c6e575b672ecaf3d6113c08260720b57c7d62765`; catalog sourceDigest
    `b9f8c46b2b9add026804082b219a0d3350ab17f264b2c481beb00dc3cfacff64`.
    Compared with the Runtime source selected for 0.13.0, only the authored and
    generated catalog files differ in the packaged inputs; executable code is unchanged.
  - Usage **0.5.4** remains
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - The complete source manifest and each packaged OS receipt record the merged
    Platform bump commit and the exact Runtime/App inputs above.
- **Compatibility and recovery.** Core stays format 6, App SDK stays 1.9.0,
  and no persisted format, public API or configuration requirement changes.
  No data migration is introduced. The 0.13.x product-knowledge ranges and
  Usage's existing host/SDK compatibility remain applicable.
  - Returning to 0.13.0 needs no format conversion. Its older factory omits the
    two added choices; select an older offered model or a supported custom raw
    model string when necessary. Existing user data is not rewritten by the bump.
- **Signing and updates.** Manually dispatch `desktop-release.yml` from the
  merged bump source with `tag=v0.13.1`, the Runtime SHA above and `unsigned=false`.
  The workflow creates a prerelease and its tag; no tag push selects this preview.
  - Expected standard trust: macOS **signed + notarized**, Windows
    **unsigned: no certificate**, Linux **n/a**. Actual trust is recorded by
    the platform receipts and signature/notarization checks.
  - Standard-profile 0.13.0 Windows NSIS, signed macOS using the same Developer
    ID team and Linux DEB installs retain their update paths. Portable builds
    use manual replacement; an unsigned Mac install needs a manual standard install.
- **Validation boundary.** Runtime #207 passed full hosted preflight. Its
  focused checks passed 110 catalog/Playground tests and 31 HTTP catalog cases;
  independent review found no data or binding issue. Platform's 13 focused
  consumer tests and real HTTP/Playground projection checks passed.
  - The release workflow enforces packaged startup, offline App activation,
    complete-source identity, signing, updater metadata and asset provenance.
    A public source ZIP is verified against its published manifest/checksum.
  - An installed 0.13.0-to-0.13.1 updater acceptance is separate from these checks.
  - Publication results: the `v0.13.1` GitHub prerelease and its Actions run.

## 2026-11-01 — Desktop 0.13.0 standard preview: assistant language follows the display language

Selected distribution: Desktop **0.13.0 standard-profile preview**. App SDK
**1.9.0**, bundled **Usage 0.5.4**. Platform npm is not part of this release:
the registry keeps 0.12.4 as `latest`, and `npm-publish.yml` is not dispatched.
Runtime npm 0.6.2 and launcher cats-one 0.6.0 are unchanged. Optional Marketplace
Apps keep their existing releases.

0.13.0 is a minor because #366 changes a script CLI contract (PLAN-129). The
product and its stored data stay compatible with 0.12.

- **The assistant language can follow the display language** (#368). In
  Settings → General → Assistant response language:
  - The new first choice is **Same as display language (<language>)**. Its
    label names the display language actually in use, so it shows what
    Auto-detect resolved to.
  - The supported languages follow, and **Unspecified** moves to the end.
  - A new chat with this choice is told to reply in that resolved display
    language. The default stays Unspecified, so nothing changes for an owner who
    has not picked the new choice.
  - Existing chats keep the language they were created with, as for every other
    choice.
- **The macOS tray update alert opens where macOS places it** (#364). Since
  0.9.2 it came forward as a sheet hanging below the middle of the screen.
  - Desktop now becomes active through a transparent 1×1 window, which is
    destroyed once it gets focus, within at most one second.
  - The standard alert then opens at its native position, with no Cats window
    behind it.
  - Quitting during that wait dismisses the check instead of opening the alert.
  - Windows and Linux are unchanged.
- **macOS setup and the system Bash** (#363). The npm-folder check of an
  already configured npm no longer aborts under macOS's Bash 3.2 with partial
  JSON. Both Unix helper copies were fixed.
- **Development scripts** (#366, PLAN-129). Desktop and Cats Bot now share
  their development and build mechanisms:
  - CDP restart, isolated source candidates, exact Git source reads, icon
    rendering, notices and release primitives;
  - source-vendored with pinned commits, SHA-256 and licenses.
  - **Script CLI change:** `sync-agent-skills` `--clean` / `-Clean` now keeps
    unrelated discovery skills instead of clearing the whole discovery folder.
  - macOS and Linux gain `remove-merged-branches.sh`.
  - None of this changes the installed app. The scripts ship in the Platform npm
    package, which shares this version line, so the `--clean` change sets the
    minor.
- **Compatibility and recovery.**
  - Core stays format 6, the public App SDK is unchanged, and there is no data
    migration.
  - The one new stored value is `assistantResponseLanguage: "display"` in
    `platform-preferences.json`, written only when an owner picks the new
    choice.
  - Returning to 0.12.4 needs no conversion. 0.12.4 treats `display` as invalid
    and uses Unspecified, as it does for any unknown value. Its next preferences
    save writes `unspecified`, so after coming back to 0.13.0 the owner picks the
    choice again. The tray alert returns to the sheet below the middle of the
    screen.
  - Usage 0.5.4 declares `catsPlatform` `^0.6.0`, a minimum host version
    (ADR-128), so it accepts 0.13.0.
- **Bundled product knowledge.** The Catlas and orchestrator bundles advance to
  revision `2026-11-01.1` with `platformRange: "0.13.x"`. Without the change, the
  0.12-only declarations would disable them on the new host. Their bilingual
  contents and capability requirements are unchanged.
- **Exact source and artifacts.**
  - Runtime package **0.6.2**, built from
    `38e5475a4ffcbe0d31880c4b28f41a6eadcfd56c`. This is the source that 0.12.3
    and 0.12.4 bundled and that npm 0.6.2 was published from. Runtime `main`
    through `d9a6d68f` adds only CI workflow, test and documentation changes.
  - Usage stays at
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - The complete-source manifest and every OS receipt record the selected merged
    Platform bump commit and this exact Runtime SHA.
- **Signing and updates.** Dispatch `desktop-release.yml` from `main` while its
  head is the merged bump commit, with `tag=v0.13.0`, the Runtime SHA above and
  `unsigned=false`.
  - Standard trust with the configured shared credentials: macOS **signed +
    notarized**, Windows **unsigned: no certificate**, Linux **n/a**. Actual
    trust comes from the workflow receipts.
  - When output trust matches, standard-profile 0.12.4 Windows NSIS, signed macOS
    and Linux DEB installations keep their update paths. Portable builds are
    replaced by hand.
- **Validation boundary.**
  - Each change passed the full hosted CI and its regression tests.
  - #368: 140 affected tests, including new tests for option order and labels in
    English and Traditional Chinese, the preference round trip, and resolution to
    the display locale.
  - #364: the presenter's 11 tests and 173 focused update and tray tests. The
    alert position was measured with a minimal Electron 41.2.0 probe on macOS 27.
  - #363: regressions under the system Bash 3.2.
  - #366: real isolated Desktop and Bot candidates reached setup and stopped
    cleanly.
  - Not covered:
    - the Settings dropdown in the running Desktop app;
    - the installed app's tray-click update path, other Spaces, full-screen
      apps and multiple monitors;
    - an installed 0.12.4-to-0.13.0 update.
  - The release workflow enforces packaged startup, offline App activation,
    complete-source identity, signing, updater metadata and public-asset
    provenance.
  - Publication results: the `v0.13.0` GitHub prerelease and its Actions run.

## 2026-10-31 — Platform npm and Desktop 0.12.4 standard preview: Git in setup and clean-machine Windows fixes

Selected distribution: Desktop **0.12.4 standard-profile preview** and Platform
npm **0.12.4** with explicit `latest`, from one merged bump commit. App SDK
**1.9.0**, bundled **Usage 0.5.4**. Runtime npm 0.6.2 and launcher cats-one 0.6.0
are unchanged; cats-one's `^0.12.3` range accepts 0.12.4 on a fresh resolution.
Optional Marketplace Apps keep their existing releases.

- **Git is a setup prerequisite** (ADR-144, #358). Desktop checks Git in the
  background for every user and installs it only when the user clicks Set up Git.
  - Windows installs the full Git for Windows: winget first, then the official
    x64 or ARM64 installer through UAC.
  - macOS installs Homebrew's git; without Homebrew it names Homebrew as a manual
    step.
  - Linux only checks, and names the `apt-get`, `dnf` or `yum` command to run.
  - An empty commit identity is a manual step, not a failure.
  - Git is checked before GitHub CLI, so it does not lead the startup
    recommendation. Its relaunch notice stays until Desktop restarts, because
    Runtime remembers a missing git for its whole life.
- **Clean Windows setup** (#355).
  - Claude Code's folder, `%USERPROFILE%\.local\bin`, is added to the user PATH,
    so a new terminal can run `claude` to sign in.
  - Setup downloads, and the vendor installers they start, add TLS 1.2 where
    Windows PowerShell 5.1 still defaults to TLS 1.0. A system default is left
    alone.
- **Setup notices settle** (#356). A relaunch or restart that a Windows helper
  asked for after changing the user PATH clears with the next Runtime scan, which
  re-reads PATH from the registry. A native installer's request also needs that
  scan to find its CLI.
- **The VC++ runtime step is narrower** (#357). It is offered only for Kiro CLI,
  Goose, Cursor's crepectl and providers not checked yet. Codex, Claude Code,
  Grok, Antigravity, Muse, Devin and Junie no longer require it; their DLL
  imports were checked.
- **Compatibility and recovery.** This is a compatible 0.12 patch:
  - Core stays format 6, and preferences and the public App SDK are unchanged.
  - There is no data migration.
  - Returning to 0.12.3 needs no conversion. It drops the Git prerequisite and
    the setup fixes above.
- **Exact source and artifacts.**
  - Runtime package **0.6.2**, built from
    `38e5475a4ffcbe0d31880c4b28f41a6eadcfd56c`, the same source 0.12.3 bundled
    and npm 0.6.2 was published from.
  - Usage stays at
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - The complete-source manifest and every OS receipt record the selected merged
    Platform bump commit and this exact Runtime SHA.
- **Signing and updates.** Dispatch `desktop-release.yml` from the merged bump
  commit with `tag=v0.12.4`, the Runtime SHA above and `unsigned=false`.
  - Standard trust with the configured shared credentials: macOS **signed +
    notarized**, Windows **unsigned: no certificate**, Linux **n/a**. Actual
    trust comes from the workflow receipts.
  - When output trust matches, standard-profile 0.12.3 Windows NSIS, signed macOS
    and Linux DEB installations keep their update paths; portable builds use
    manual replacement.
- **npm.** Dispatch `npm-publish.yml` from the same commit with
  `dist_tag=latest`. The workflow skips its test gate when CI already passed on
  that commit on `main` (#361), runs it otherwise, and builds fresh artifacts in
  `prepack` before trusted publication.
- **Validation boundary.**
  - Each change passed the full hosted CI and its regression tests; #358's
    affected suites ran 118 tests.
  - In a clean Windows 11 26H2 Hyper-V VM, at medium integrity with UAC on, Cats
    Bot's pinned copies of the #355 helpers installed every native provider and
    Node.js. The VM could not force the legacy TLS 1.0 default, so that path
    rests on unit tests.
  - In the same VM, `Install-Git.ps1` checked, installed Git for Windows
    2.56.0.windows.4 through UAC after winget failed (0x8A15005E), then reported
    ready with the commit-identity step. `git --version` ran in `cmd.exe` and in
    PowerShell.
  - Desktop's own Git card and setup bridge, and the #356 and #357 changes, were
    not driven on a clean machine. The macOS and Linux git helpers have unit tests
    and shell checks only.
  - Not covered: an installed 0.12.3-to-0.12.4 update.
  - The release workflow enforces packaged startup, offline App activation,
    complete-source identity, signing, updater metadata and public-asset
    provenance.
  - Publication results: the `v0.12.4` GitHub prerelease and its Actions run, and
    the npm registry entry and its `npm-publish.yml` run.

## 2026-10-30 — Platform npm and Desktop 0.12.3 standard preview: shared conversation components and a link-safe uninstaller

Selected distribution: Desktop **0.12.3 standard-profile preview** and Platform
npm **0.12.3** with explicit `latest`, from one merged bump commit. App SDK
**1.9.0**, bundled **Usage 0.5.4**. Runtime npm 0.6.2 and launcher cats-one 0.6.0
are separate releases; optional Marketplace Apps keep their existing releases.

- **Conversations share their components with Cats Bot.** Desktop's message
  bubbles, Markdown, actions and ordered text, tool and status segments come from
  one packed package, `@cats-inc/platform-ui-web` 0.1.0, which Cats Bot vendors
  too. Grouping inside a message survives streaming, completion, cancellation and
  reopening. Execution and approval authority are unchanged (#351).
- **The Windows uninstaller no longer follows links.** With "Remove all user
  data" checked, it used to enter junctions and directory symlinks under `~/.cats`
  and `%APPDATA%\Cats` and empty their targets, such as a junctioned
  `node_modules` in an agent workspace. Removal now deletes a link without
  entering it, and lists any folder it could not remove (#353).
  - A real uninstall also removes the Start at login entry that points at this
    installation. Installing over a copy keeps it.
  - The box now also deletes the update cache `%LOCALAPPDATA%\cats-updater`.
  - A per-machine install keeps the data and the login entry, as before.
- **Platform npm moves from 0.9.3 to 0.12.3.** npm consumers, including the
  launcher, receive everything in the Desktop 0.9.4 to 0.12.2 entries below. That
  includes three minor boundaries:
  - 0.10: ingress schema-3 credentials with a validated, protected-backup
    migration. Headless protected migration requires the native broker.
  - 0.11: the image service's operating-hours fields are removed.
  - 0.12: the Core snapshot moves to format 6 with a one-time backed-up upgrade;
    0.11.x and earlier refuse format 6.

  Back up the Platform profile before the first 0.12.3 start. The migrations run
  in Platform; the launcher implements none.
- **Compatibility and recovery.** For Desktop this is a compatible 0.12 patch:
  Core stays format 6, and preferences and the public App SDK are unchanged.
  There is no new data migration. Returning to 0.12.2 needs no conversion, but it
  brings back the link-following uninstaller.
- **Exact source and artifacts.**
  - Runtime package **0.6.2**, built from
    `38e5475a4ffcbe0d31880c4b28f41a6eadcfd56c` (Runtime #203). It adds only release
    notes to `399e63571be8188fc685ba3925ff47f80a256f27`, which 0.12.2 bundled, and
    npm 0.6.2 is published from it.
  - Usage stays at
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - The complete-source manifest and every OS receipt record the selected merged
    Platform bump commit and this exact Runtime SHA.
- **Signing and updates.** Dispatch `desktop-release.yml` from the merged bump
  commit with `tag=v0.12.3`, the Runtime SHA above and `unsigned=false`.
  - Standard trust with the configured shared credentials: macOS **signed +
    notarized**, Windows **unsigned: no certificate**, Linux **n/a**. Actual
    trust comes from the workflow receipts.
  - When output trust matches, standard-profile 0.12.2 Windows NSIS, signed macOS
    and Linux DEB installations keep their update paths; portable builds use
    manual replacement.
- **npm.** Dispatch `npm-publish.yml` from the same commit with
  `dist_tag=latest`. The workflow runs the full test gate and a fresh prepack
  build before trusted publication.
- **Validation boundary.**
  - #351 passed the full hosted CI, 95 affected regressions, root package and
    install contracts, isolated Desktop and Bot checks, and independent review.
  - #353's NSIS tests pass, and its link-safe removal and login-entry macros ran
    in throwaway NSIS builds against temporary folders and a test key. No full
    Desktop package was built for it, and no interactive uninstall ran.
  - Neither covers an installed 0.12.2-to-0.12.3 update, or an npm profile
    upgrade from 0.9.3 or from the launcher's earlier 0.8.x line.
  - The release workflow enforces packaged startup, offline App activation,
    complete-source identity, signing, updater metadata and public-asset
    provenance.
  - Publication results: the `v0.12.3` GitHub prerelease and its Actions run, and
    the npm registry entry and its `npm-publish.yml` run.

## 2026-10-29 — Desktop 0.12.2 standard preview: Codex tool and App consent

Selected distribution: Desktop **0.12.2 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. Platform/Runtime npm, launcher and optional
Marketplace Apps keep their existing releases.

- **Codex consent reaches the conversation.** The bundled Runtime recognizes
  Codex's native marked MCP approval form as `tool_approval`, including plugin
  App consent from `node_repl` and Cats tools from `cats-desktop`. The card shows
  the provider's request and bounded input summary with **Allow**, **Decline** and
  **Cancel request**. Replies return to the original execution without another
  model message. The native App controls its grant scope; Allow does not promise
  a one-use or permanent grant. Terminal receipts remove the prompt.
- **Interactive policy is required.** Legacy skip can resolve to Codex `never`
  and suppress requests. For a new conversation, choose **Choose access and
  approval separately**, the needed access ceiling and **Ask when requested by
  the agent**. English and Traditional Chinese help now explain this. Existing
  conversations retain their admitted policy. Explicit interactive policies also
  make injected MCP tools ask before each call, including read-only tools.
- **Cats desktop-control grants stay separate.** Its global/conversation
  switches, local-owner requirement, explicit approval policy, per-App grant and
  Stop remain in force. Accepting a provider request does not grant a Cats App
  target or bypass Windows permission UI.
- **Compatibility and recovery.** This is a compatible 0.12 patch. Core remains
  format 6, preferences and the public App SDK are unchanged, and there is no new
  data migration. Back up the Platform profile before an update as usual. A
  failed update must preserve that profile; existing 0.12 recovery procedures
  apply. Returning to 0.12.1 requires no data conversion but loses this consent
  fix. Older pre-0.12 versions still cannot read Core format 6.
- **Exact source and artifacts.**
  - Runtime package **0.6.2**, built from
    `399e63571be8188fc685ba3925ff47f80a256f27` (Runtime PR #202).
  - Usage stays at
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
    producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - The complete-source manifest and every OS receipt record the selected merged
    Platform bump commit and this exact Runtime SHA.
- **Signing and updates.** Dispatch `desktop-release.yml` from the merged bump
  commit with `tag=v0.12.2`, the Runtime SHA above and `unsigned=false`. Standard
  trust with the configured shared credentials is expected to be macOS
  **signed + notarized**, Windows **unsigned: no certificate**, Linux **n/a**. When output
  trust matches this expectation, standard-profile 0.12.1 Windows NSIS, signed
  macOS and Linux DEB installations retain their existing update paths; portable
  builds use manual replacement. Actual trust comes from the workflow receipts.
  If macOS credentials are absent, the preview workflow can produce unsigned
  output, which cannot self-update an existing signed macOS installation.
- **Validation boundary.** The feature passed 63 focused checks, independent
  review and full CI. An isolated Windows Electron source candidate with real
  Runtime and a scripted Codex wire fixture verified actual Allow/Decline/Cancel
  clicks, one native turn per case, original execution identity and scrubbed
  receipts. Real Codex 0.165 consent evidence is recorded in Runtime PR #202 and
  Bots PR #44. Paint screenshots in those native checks were blank/title-only or
  black; this release fixes consent, not capture quality or general desktop input.
  Candidate checks are not an installed 0.12.1-to-0.12.2 upgrade test. The release
  workflow enforces packaged startup, offline App activation, helper architecture
  and license checks, complete-source identity, signing, updater metadata and
  public-asset provenance. Publication results: the `v0.12.2` GitHub prerelease
  and its Actions run.

## 2026-10-29 — Desktop 0.12.1 standard preview: Cats desktop control on Windows

Selected distribution: Desktop **0.12.1 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. Platform/Runtime npm, launcher and optional
Marketplace Apps keep their existing releases.

- **Let a Cat see and operate apps on this Windows computer.**
  - **Switches.** Settings > Runtime adds **Desktop control** (toggle **Allow desktop
    control**; Windows only, off by default), and each conversation has its own switch.
  - **When it applies.** Both switches must be on, and the conversation's explicit execution
    policy must ask for approval (`on-request` or `untrusted`). Chat sessions then get the
    `cats-desktop` MCP server.
  - **Tools.**
    - Observe: `request_app_access`, `list_windows`, `screenshot_window`, `read_ui` and
      `open_app`.
    - Act: `click`, `invoke_element`, `type_text`, `key`, `scroll` and the two clipboard
      tools.
  - **Who can use them.** The tools serve only turns the owner sends from Cats on this
    computer. Scheduled, heartbeat, Telegram, Mobile and other remote turns get
    `not_owner_present`. The owner grants each app on a card in the conversation, and the
    provider asks before every tool call.
  - **Grants.** Terminals, IDEs and browsers can only be observed. Cats itself and Windows
    consent and credential UI can never be granted. Grants are kept in memory only, per
    conversation.
- **Holding control and Stop.**
  - **Notice.** While a Cat operates an app, a small topmost notice in the bottom-right corner
    names the app and offers Stop. It never takes focus. The tray adds
    "Stop desktop control (app)", and the conversation has Stop too.
  - **What Stop does.** It revokes the grants and cancels input in progress, typing included.
    Ids issued before Stop stop working, and later calls answer `stopped`.
  - **Pauses.** Input pauses with `operator_active` while the owner uses the keyboard or mouse,
    and every action answers `locked` while the screen is locked.
- **Privacy.** Desktop never stores or logs screenshots, UI text, typed text or clipboard
  content. When the helper exits unexpectedly, the log keeps only exception types and stack
  frames.
- **Windows helper.** Windows packages add `cats-desktop-control-windows`, a .NET 8 helper
  published self-contained for each architecture, with the .NET license texts.
  - It starts on first use and exits after 5 idle minutes.
  - It runs as the current user and unelevated, and refuses elevated targets.
  - Like the rest of the Windows build it has no code-signing certificate.
  - On macOS and Linux, desktop control shows as unavailable (`not_windows`).
- **Compatibility.** There is no data migration.
  - **Preferences.** Platform preferences gain `desktopControlEnabled` (default off) and
    `desktopControlConversations` (default empty). Desktop 0.12.0 reads a 0.12.1 preferences
    file and ignores both fields; if it rewrites the file, they are dropped.
  - **Unchanged.** The Core snapshot stays format 6, and the public App SDK is unchanged. The
    Catlas and orchestrator bundles keep `platformRange: "0.12.x"`.
- **Exact source and artifacts.**
  - **Runtime.** `0b387ae5abfc2a789fde590b8450a723f077fd60` (package **0.6.2**, bundled from
    source). Since 0.12.0's `af405ff7` it changes only research documents, so the packaged
    Runtime code is unchanged. Desktop control relies on Runtime's existing session MCP
    injection and execution-policy report.
  - **Usage.** Remains
    `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
    SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`, producer
    `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - **Receipts.** Every OS/source receipt records the merged bump commit and the same Runtime
    SHA.
- **Signing.** Dispatch `desktop-release.yml` from the merged bump commit with `tag=v0.12.1`,
  the Runtime SHA above and `unsigned=false`.
  - Standard trust: macOS **signed + notarized**, Windows **unsigned: no certificate**, Linux
    **n/a**.
  - Standard-profile installs of 0.12.0 self-update on each OS under the existing trust rules.
- **Checks.**
  - **Native acceptance.** Recorded in PLAN-126, on Windows 11 with Claude Code 2.1.312:
    - Phase A passed 13 of 13.
    - Phase B's final run passed 17 of 18. The model declined to type into a password box; an
      earlier run showed the guard returning `password_field`.
    - Both ran a development build of the helper against throwaway windows. They did not use a
      packaged installer.
  - **Fixture suites.** The server, helper client and host-notice suites pass.
  - **Not verified.** The native runs drove the desktop control service directly, not a
    Desktop window. Not covered:
    - the helper from a packaged installer;
    - the Settings switch and grant cards in a running Desktop;
    - the owner-present `local` stamp from a signed-in Desktop window, which every tool
      call depends on;
    - the notice and tray in a running Desktop;
    - the 5-minute idle exit;
    - the clipboard tools on a real desktop;
    - the lock pause;
    - Codex.
  - **Hosted gates.** The PR runs full CI. The release workflow gates packaged startup, App
    activation, the .NET license notices of each packaged helper, complete-source identity,
    signatures and public assets.
  - Publication results: the `v0.12.1` GitHub prerelease and its Actions run.

## 2026-10-28 — Desktop 0.12.0 standard preview: native provider requests and Claude Code controls

Selected distribution: Desktop **0.12.0 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. Platform/Runtime npm, launcher and optional
Marketplace Apps retain their existing releases.

- **Answer provider requests in the conversation.** Chat, Code and supervised
  Work conversations show the provider's own approvals, questions and MCP
  form/URL requests as cards. The answer returns to the same running request
  instead of a new turn. Duplicate, expired, unauthorized or retargeted answers
  have no effect. Live cards return after a renderer reload and end after a
  Runtime restart, cancel or provider resolution. The control API accepts only
  owner/admin browser sessions over direct loopback; Mobile bearer, forwarded
  and non-local requests are refused. Headless and relay runs without a
  conversation do not offer an interaction host.
- **See what a session can actually use.** Session details show the effective
  execution policy as Runtime reports it, built-in tools, configured MCP servers
  and connectors, and browser/desktop dependency status. They keep "installed",
  "visible to the session" and "connected" apart. Conversations can select an
  explicit access, network and approval policy. A policy the target cannot
  enforce is refused before the session is created, and the editor says why.
  Claude Code has no native Windows sandbox, so it accepts only full access
  with network.
- **Claude Code.** When the policy asks for approval, MCP and Claude in Chrome
  tool calls show a card (allow once, allow for this session, deny) instead of
  being denied. Settings >
  Runtime adds **Claude in Chrome**, off by default. When on, only Chat and Code
  conversations ask Runtime for browser tools; Work runs, scheduled tasks and
  relay runs never do, although the user's own Claude Code "Enabled by default"
  Chrome setting still applies to every launch. A change applies when the next
  session or worker starts. Claude Code and the extension decide which browser
  actions ask: reading tabs (`tabs_context_mcp`) ran without a request in testing.
  Claude Code offers computer use only to interactive macOS sessions, so Windows
  shows it as `unavailable` with the reason.
- **0.12 compatibility boundary.** The Core snapshot moves from format 5 to 6 so
  an older reader cannot ignore the new `runtimeExecutionPolicy` and widen
  access. On first start, Desktop validates the recognized format under the store
  lock, saves the original bytes once to
  `chat-state.local.json.pre-provider-policy.bak` and atomically replaces the
  primary file. Existing conversations keep their current access settings; no
  reset is needed. An unknown policy or newer format in the primary or the
  regular `.bak` fails closed and is never overwritten. If the backup or write
  fails, the original stays intact; fix the I/O cause and restart to finish.
  Quitting within moments of that first start can interrupt the write the same
  way; the next start completes it and may leave an orphaned `.tmp` file beside
  the state. Desktop 0.11.x and earlier refuse format 6 ("Profile or owner
  management data is unsupported or damaged") without rewriting it, so a
  binary-only downgrade is not supported. To return to an older build, close
  Cats, keep a copy of the new data, and restore the pre-upgrade backup, which
  discards later changes. Platform preferences gain `claudeInChromeEnabled`
  (default off). The public App SDK is unchanged.
- **Bundled product knowledge.** Catlas and orchestrator bundles advance to
  revision `2026-10-28.1` with `platformRange: "0.12.x"`, because the 0.11-only
  declarations would disable them on the new host. Their bilingual contents and
  capability requirements are unchanged.
- **Exact source and artifacts.** Runtime advances to
  `af405ff718dacca2a9d6acd58447081a09d96086` (package **0.6.2**, bundled from
  source). It carries Runtime #193–#201; the Claude Code controls need at least
  `b750d27e` (#200). Runtime adds new admission-marker files for host-required
  sessions and does not migrate existing Runtime data. Usage remains
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Its Platform minimum
  `^0.6.0` and SDK range `^1.2.0` remain accepted by the host contracts. Every
  OS/source receipt records the merged bump commit and the same Runtime SHA.
- **Signing and checks.** Dispatch `desktop-release.yml` from the merged bump
  commit with `tag=v0.12.0`, the Runtime SHA above and `unsigned=false`.
  Standard trust: macOS **signed + notarized**, Windows **unsigned: no
  certificate**, Linux **n/a**. Standard-profile installs of 0.11.x self-update
  on each OS under the existing trust rules. An isolated upgrade check used real
  0.11.1 bytes: the installed 0.11.1 packaged sidecar created a private temporary
  profile, and 0.11.1 store code added a Codex conversation with read-only legacy
  access. The 0.12.0 sidecar upgraded it to format 6 with a byte-identical backup
  and unchanged access; a repeat start changed nothing; 0.11.1 refused the
  upgraded file without rewriting it; a blocked backup kept the original and a
  retry finished. These runs used a sidecar with an unavailable Runtime fixture,
  not an installed Electron upgrade. Release preparation also passed 289
  release-version, App SDK, packaging, knowledge-bundle, policy-upgrade and
  Chrome-setting checks, with server and Desktop host builds. Real-CLI acceptance
  (Codex 0.164.0, Claude Code 2.1.312, Windows) is recorded in PLAN-124 and
  PLAN-125. Not verified: a successful Chrome or desktop action in a connected
  browser, the cards on screen in a packaged build, real MCP form/URL servers,
  and macOS/Linux provider sessions. The PR runs full CI; the release workflow
  gates packaged startup, App activation, complete-source identity, signatures
  and public assets. Publication results: the `v0.12.0` GitHub prerelease and
  its Actions run.

## 2026-10-27 — Desktop 0.11.1 standard preview: Catlas curation and titles

Selected distribution: Desktop **0.11.1 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. Platform/Runtime npm, launcher and optional
Marketplace Apps retain their existing releases.

When Catlas is active, new non-DM composer conversations can receive a short
summarized title after the first completed reply. Manual names and existing
conversations are protected. Greetings rotate, and Chat, Code and Work helper
rows combine curated starters with recommendations grounded in pending decisions,
blocked work and active projects. Lobby recommendations only open existing records;
chips never send a message automatically. Turning Catlas off restores builtins
with protected owner configuration applied.

An active Catlas sends its bound provider the first owner message and first reply
(up to 2,000 characters each) for titles, and bounded IDs, titles, statuses and
context for recommendations. DMs, private escalations and external-transport
conversations are excluded from refresh snapshots. External or unknown-origin
record text is never sent to the prompt-generating call; a separate session may
rank navigation IDs only. There is no web/feed access. Today's provider read-only
sandbox and non-text rejection remain the boundary; a provider-neutral tool-less
session option is not yet available.

Assist config v1 upgrades through validation, an exact backup, atomic replacement
and verification, with restoration on failure. Custom greetings/chips, explicit
empty chip lists, seeded greeting selection, disabled scopes and refresh preferences
are retained as protected owner config. Unknown config/cache versions are preserved
with diagnostics. Generated catalogs, signals and the last 100 call receipts are
local state and are erased by Platform data reset.

The assist JSON response now uses greeting pools and explicit `open`/`prefill`
entries. Shared Desktop readers ship together; custom app-shell consumers need
this new shape. The owner explicitly selected **0.11.1** on 2026-10-27, overriding
the earlier 0.12 planning boundary for this Desktop preview. This does not claim
compatibility with old assist JSON readers. Existing owner data retains its
validated, backed-up migration and failure recovery; the public App SDK is unchanged.

- **Exact source and artifacts.** Runtime remains
  `5212fa59ee44fbee7eea0d85e7482933824ff775` (package **0.6.2**). Usage remains
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Its Platform minimum
  `^0.6.0` and SDK range `^1.2.0` remain accepted by the host contracts.
  Every OS/source receipt records this PR's selected Platform commit and the
  same Runtime SHA.
- **Signing and checks.** Dispatch `desktop-release.yml` from the merged bump
  commit with `tag=v0.11.1`, the Runtime SHA above and `unsigned=false`.
  Standard trust: macOS **signed + notarized**, Windows **unsigned: no
  certificate**, Linux **n/a**. Local validation passed 280 targeted cases,
  server/renderer/test/mobile type checks, renderer builds and isolated Windows
  Desktop smoke. The data-upgrade tests include backup, atomic replacement,
  restart and failed-conversion recovery. Version preparation also passed 19
  release-version, public App SDK and packaged-App verifier checks, with server
  and Desktop host builds. Live-provider recommendation quality
  is unverified. The PR runs full CI; the release workflow gates packaged startup,
  App activation, complete-source identity, signatures and public assets.
  Publication results: the `v0.11.1` GitHub prerelease and its Actions run.

## 2026-10-27 — Desktop 0.11.0 standard preview: image service without operating hours

Selected distribution: Desktop **0.11.0 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. This selects Desktop publication only;
Platform/Runtime npm, launcher and optional Marketplace Apps retain their releases.

- **Image generation has no operating hours.** Both requested images and images
  proposed during a companion heartbeat use the same service without an extra
  image window or service-level sleep check. Companion rhythm only schedules
  proactive interactions. Accepted jobs can finish and reach the original
  conversation/Telegram binding after the Cat sleeps. Closing a completed chat
  worker revokes its tool grant without cancelling its accepted image work;
  active-turn close and explicit cancel/delete retain cancellation behavior.
- **Clear settings and failures.** The image-hours control and the editable/public
  `windowStart`/`windowEnd` policy fields are removed. Custom clients must stop
  submitting those fields; their removal is the **0.11 minor compatibility
  boundary**. The displayed timezone controls daily budget accounting. Permission,
  trigger modes, expiry, quotas, interval and original binding checks still apply.
  A temporary service or authorization failure carries its real safe reason into
  the Cat turn instead of silently presenting a missing Platform integration.
- **Bundled product knowledge.** Catlas and orchestrator bundles target the
  verified 0.11 host line; their bilingual contents and capability requirements
  are unchanged. The release checks exercise model delivery and packaged assets.
- **Existing profiles and data.** SQLite schema 1 and valid existing ledger
  records, image assets, policy revisions, budgets and binding grants are retained.
  Old window strings remain inert private storage metadata and are not exposed,
  editable or evaluated. New records use neutral serialization values; there is
  no data rewrite or new migration. No reset, allowance refill or Telegram rebind
  is needed. Older installations retain the validated, backed-up upgrade and
  protected recovery rules introduced in 0.10.0; this release does not add a
  binary-only rollback path to 0.9.
- **Exact source and artifacts.** Runtime remains
  `5212fa59ee44fbee7eea0d85e7482933824ff775` (package **0.6.2**). Usage remains
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Its Platform minimum
  `^0.6.0` and SDK range `^1.2.0` remain accepted by the host's respective
  minimum-version and SDK-range contracts. Every OS/source receipt records the
  selected Platform bump commit and this same Runtime SHA.
- **Signing and validation.** Dispatch `desktop-release.yml` from the selected
  bump commit with `tag=v0.11.0`, the Runtime SHA above and `unsigned=false`.
  Expected standard trust: macOS **signed + notarized**, Windows **unsigned: no
  certificate**, Linux **n/a**. The implementation passed full CI with **5,957
  passing, zero failing and 60 skipped tests**, plus 281 focused checks. An
  isolated Windows candidate built and drained normally. Real native Codex called
  the image tool in an in-flight heartbeat at 22:39 with legacy hours and sleep
  metadata present; normal worker close preserved its held job, and after a whole
  Runtime restart the same native session called image status at 23:39 without
  regenerating. This used synthetic private state; provider image execution and
  Telegram delivery were covered by fixtures, with no live-profile test writes.
  Release preparation also passed 62 focused knowledge-delivery, packaging and
  public App SDK checks with the 0.11 host and revised bundles.
  The release workflow gates packaged startup, offline App activation, source
  identity, signatures and public assets. Publication results: the `v0.11.0`
  GitHub prerelease and its Actions run.

## 2026-10-26 — Desktop 0.10.2 standard preview: DM continuity after sleep and restart

Selected distribution: Desktop **0.10.2 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. This selects Desktop publication only;
Platform/Runtime npm, launcher and optional Marketplace Apps retain their releases.

- **One continuing DM.** Sleep releases the worker while retaining its Runtime
  attachment. Compatible wake and service-restart paths resume the same native
  provider conversation. Explicit execution-target changes take priority; a
  failed compatible resume preserves the attachment and reports the error.
  Model-only choices and older leases no longer cause unintended replacements.
- **Context reaches autonomous turns.** Heartbeats receive the same DM's
  transcript continuity package, Cat identity, response language and Cat/channel
  checkpoints. Unspecified language follows the owner conversation. Filtered
  memory facts, owner preferences and open loops now reach the model rather than
  remaining only in hydration metadata. Memory failures retry without silently
  sending a context-free greeting. Existing contextless sessions also receive
  the bounded package on their next heartbeat after updating.
- **Long conversations and compatibility.** The existing continuity package is
  capped at 12,000 characters and uses a lossy digest for long history; this is
  not lossless recall or completed high-level memory consolidation. This
  compatible 0.10 patch adds no public API or stored-data format change. No reset,
  Telegram relink or new migration is required. The validated, backed-up upgrade
  and protected recovery rules from 0.10.0 still apply; binary-only rollback to
  0.9 is not introduced.
- **Exact source and artifacts.** Runtime remains
  `5212fa59ee44fbee7eea0d85e7482933824ff775` (package **0.6.2**). Usage remains
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Every OS/source receipt
  records the selected Platform bump commit and this same Runtime SHA.
- **Signing and validation.** Dispatch `desktop-release.yml` from the selected
  bump commit with `tag=v0.10.2`, the Runtime SHA above and `unsigned=false`.
  Expected standard trust: macOS **signed + notarized**, Windows **unsigned: no
  certificate**, Linux **n/a**. The fix passed full CI with **5,933 passing,
  zero failing and 60 skipped tests**. An isolated Windows source candidate
  passed the focused compiled-output checks; real Codex acceptance preserved
  native identity and recalled an unreplayed secret across worker sleep and a
  whole Runtime restart. A new session's first heartbeat recalled the same DM's
  meeting place and companion memory in Chinese. These used synthetic private
  state, with no real Cat/Telegram writes. The release workflow gates packaged
  startup, offline App activation, source identity, signatures and public assets.
  Publication results: the `v0.10.2` GitHub prerelease and its Actions run.

## 2026-10-26 — Desktop 0.10.1 standard preview: companion wake and proactive messages

Selected distribution: Desktop **0.10.1 standard-profile preview**, App SDK
**1.9.0**, bundled **Usage 0.5.4**. This selects Desktop publication only;
Platform/Runtime npm, launcher and optional Marketplace Apps retain their releases.

- **Proactive messages after waking or restarting.** Existing Cat direct
  conversations retain their identity and history. Their newly attached Runtime
  execution session can remain `initializing` until its first turn; the life loop
  now probes that session and schedules its first heartbeat without requiring an
  owner message. Successful heartbeats, including a quiet reply, advance only the
  matching initializing lease to ready. Closed or replacement leases stay intact.
- **Bounded recovery and useful outcomes.** Initialization without an attached
  session waits up to five minutes before using the existing activation/backoff
  path. Active owner turns retain ownership. Heartbeat logs include kind and
  spoke/quiet/busy/failed outcomes without conversation content. Existing sleep
  intent, quiet-lane checks, image grants, limits and Telegram routing remain in
  force; the model still chooses whether to speak at each scheduled opportunity.
- **Compatibility and data.** This compatible 0.10 patch changes no public API,
  SDK or persisted-data format. No additional migration, reset or Telegram relink
  is required. The validated, backed-up migration and protected recovery rules
  introduced by 0.10.0 remain applicable to older installations; this patch does
  not introduce a binary-only rollback path to 0.9.
- **Exact source and artifacts.** Runtime remains
  `5212fa59ee44fbee7eea0d85e7482933824ff775` (package **0.6.2**). Usage remains
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. The workflow records the
  selected Platform bump commit and the same Runtime SHA in every OS/source receipt.
- **Signing and validation.** Dispatch `desktop-release.yml` from the selected
  bump commit with `tag=v0.10.1`, the Runtime SHA above and `unsigned=false`.
  Expected standard trust: macOS **signed + notarized**, Windows **unsigned: no
  certificate**, Linux **n/a**. The existing platform-specific update trust
  requirements remain in force. The companion fix passed CI with **5,924 tests,
  zero failures and 60 skipped**; its isolated Windows source candidate passed
  72 related compiled-output tests plus 108 boundary/transport checks and drained
  normally. Installed-provider/Telegram daytime acceptance remains separate.
  The release workflow enforces full tests, packaged startup and offline App
  activation on three OSes, source/receipt identity, signing and public asset
  checks. Publication results: the `v0.10.1` GitHub prerelease and its Actions run.

## 2026-10-25 — Desktop 0.10.0 standard preview: identity and managed remote access

Selected distribution: Desktop **0.10.0 standard-profile preview**, App SDK
**1.9.0**. Usage **0.5.4** retains its bundled artifact. Ask **0.1.0** is a
separate optional Marketplace App, like Studio **0.4.1**; neither is added to the
default Desktop bundle. This selects Desktop and Ask/catalog publication, with
no Platform/Runtime npm, launcher or unrelated App release.

- **One account, two sign-in methods.** Onboarding supports email/password or
  configured native Google sign-in. Existing password accounts can explicitly
  link the same Google account after password verification; Google-only owners
  can add their first password after fresh Google verification. The native flow
  opens the system browser with PKCE, state/nonce and an ephemeral loopback
  callback. Desktop-only credentials and proofs stay outside renderer/public
  ingress. Publisher Google client registration is still absent, so the default
  distribution truthfully shows Google as unavailable; real Google consent and
  per-OS callback acceptance are not claimed. Remote Web/cloud login stays deferred.
- **Managed ngrok.** Settings > Remote access accepts the user's own authtoken,
  keeps it OS-encrypted through the private Desktop broker, and offers explicit
  startup auto-connect. A blank advanced address requests automatic allocation;
  its observed public URL may change after reconnect. Explicit domains retain
  their intent and provider rejection stays visible. Assigned URLs are no longer
  replayed as requested custom domains, fixing `ERR_NGROK_313` after restart.
  Platform and Apps share one public ingress; Funnel and the remaining Mobile/
  Telegram follow-through are outside this slice.
- **Reset closes remote access first.** Data Reset ends authenticated streams,
  cancels ingress retries and durably disables connection/auto-connect before
  erasing account/conversation data. Unconfirmed cleanup, migration or persistence
  failures block erasure. Provider settings and encrypted credentials remain for
  explicit re-enablement after setup.
- **Compatibility and upgrades.** The new ingress schema-3 credential/config and
  private broker protocol set a new 0.x minor boundary. Recognized schema-2 and
  prototype settings undergo validated, protected-backup, atomic migration with
  interrupted-write/restart recovery. Unknown or unresolved inputs remain intact
  and need action; plaintext fallback is forbidden. Older hosts cannot consume
  the new credential settings, so rollback needs the protected source/recovery
  procedure rather than a binary-only downgrade. Auth remains schema 1; existing
  password hashes, account/owner IDs and conversation/Runtime data are preserved
  without reset or forced relink. Core/App formats and SDK 1.9 remain unchanged.
  Headless protected migration requires the native broker.
- **Bundled product knowledge.** Catlas and Orchestrator advance to revision
  `2026-10-25.1` with `platformRange: "0.10.x"`; entry content remains unchanged.
  The former 0.9-only declarations would otherwise disable these bundles on the
  new host. Existing local contributions remain stored; the existing digest gate
  marks drafts against an older bundle stale; adoption requires a fresh draft
  against the current bundle and explicit owner review. No contribution file is
  rewritten. The 50 affected knowledge/agent/guide regressions passed on 0.10.0.
- **Exact inputs.** Runtime is
  `5212fa59ee44fbee7eea0d85e7482933824ff775` (package **0.6.2**).
  Usage remains
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`, producer
  `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. The release workflow records this
  Runtime SHA and the selected Platform bump commit in all OS/source receipts.
  Ask uses `ask-v0.1.0`, the exact producer commit in its provenance and archive
  SHA-256 `0f3853ca845b5435faf2f091b79049d5f960c4f3921565501d06eb1bed91e217`;
  its catalog promotion verifies hosted bytes before listing it.
- **Signing and validation.** Dispatch `desktop-release.yml` from the selected
  bump commit with `tag=v0.10.0`, the Runtime SHA above and `unsigned=false`.
  Expected standard trust: macOS **signed + notarized**, Windows **unsigned: no
  certificate**, Linux **n/a**. Existing standard-profile self-update paths retain
  their platform trust requirements. Integrated identity/ingress CI passed 5,912
  tests with zero failures and 60 skipped. The isolated Windows source candidate
  passed actual managed ngrok connection, complete host restart with encrypted
  credential reuse and Reset; public admission probes originated on the host.
  Independent source review found no remaining blocker. Independent-device,
  installed-upgrade, live Google, native wake and packaged provider acceptance
  remain separate. The release workflow enforces full tests, three-OS packaged
  startup/App activation, complete-source identity, signing and asset checks.
  Publication results: the `v0.10.0` GitHub prerelease and its Actions run;
  Ask's immutable release and signed Marketplace catalog are separate hosted records.

## 2026-10-24 — Desktop 0.9.7 standard preview: CLI catalogs and Auggie effort

Selected distribution: Desktop **0.9.7 standard-profile preview**, App SDK **1.9.0**.
Bundled **Usage 0.5.4** and optional Market **Studio 0.4.1** retain their existing
artifacts. This selects Desktop publication only.

- **Current configured CLI catalogs.** All sixteen provider/channel scopes expose
  615 model/family choices in Runtime's Playground and Platform selectors. The
  refresh includes 30 additions, 29 owner-approved withdrawals and seven Junie
  picker-spelling corrections. Custom model strings and other channels retain
  their behavior. Runtime owns the single factory; Platform consumes its labels,
  defaults and per-entry controls without another model table.
- **Auggie effort.** Models with observed JSON effort levels expose their exact
  choices and send `--reasoning-effort`. Models without those levels and custom
  strings have no inferred effort control. Existing sessions retain their resolved
  bindings. Junie Eco remains evidence-only by owner choice.
- **Startup recovery.** The main-line fix in #312 bounds prerequisite reads,
  retries failed/still-pending checks three times without restarting ready
  services, and exposes Retry plus diagnostic details after 80 seconds. Late
  readiness clears the failure. This addresses a Desktop that could remain on
  checking prerequisites after both sidecars were ready.
- **Compatibility and data.** This compatible 0.9 patch retains SDK 1.9, public
  contracts, Core/App data and Runtime's catalog schema 2/binding version 1.
  No new data migration or reset is required; existing upgrade validation, backups
  and failure recovery remain in force. Older Runtime binaries cannot execute the
  new Auggie binding, so this preview bundles the selected Runtime 0.6.2 source.
- **Exact sources and artifacts.** Runtime source is
  `5212fa59ee44fbee7eea0d85e7482933824ff775` (package **0.6.2**, #191). The release
  workflow records Platform's selected source SHA and this same Runtime SHA in
  every OS/source receipt. Usage remains
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`, producer
  source `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Studio remains outside the default
  bundle. No npm, App or cats-one publication is selected.
- **Signing and validation.** Dispatch `desktop-release.yml` from the merged source
  with `tag=v0.9.7`, the immutable Runtime SHA above and `unsigned=false`. Standard
  trust is macOS **signed + notarized**, Windows **unsigned: no certificate**, Linux
  **n/a**. Previous standard-profile Windows/Linux installs can self-update within
  their architecture; macOS retains signed-to-signed updates with the same Developer
  ID team. Focused catalog/selector/UI and TypeScript checks passed; all sixteen
  actual API projections and all 615 Playground choices matched. An isolated source
  Desktop candidate built, displayed provider selection and drained cleanly. Native
  CLI evidence is Windows-only; Junie's prelaunch-to-exit settings hash differed,
  as documented in the catalog evidence. CI and the release workflow enforce full
  tests, three-OS packaged startup, App activation, source identity/receipts,
  signing and asset checks. Installed upgrade acceptance is separate from source
  candidate checks. Publication results: the `v0.9.7` GitHub prerelease and its
  Actions run.

## 2026-10-24 — Desktop 0.9.6 standard preview: Telegram Cat image grants

Selected distribution: Desktop **0.9.6 standard-profile preview**, App SDK
**1.9.0**. Bundled **Usage 0.5.4** and optional Market **Studio 0.4.1** retain
their existing artifacts. This selects Desktop publication only.

- **Telegram image requests retain permission.** Ordinary inbound messages
  re-confirm the Cat's existing direct conversation. Previously, that confirmation
  minted a new routing revision, immediately invalidating the owner-approved image
  grant and hiding the Cat image tools; further messages could also suppress an
  image awaiting delivery. Re-confirming the same room now preserves the revision.
  Moving to another room, including moving away and back, still revokes the old
  grant. Token, account, policy and delivery-boundary checks remain enforced.
- **Recover an already invalidated grant.** The Cat's **Behavior > Controlled
  images** card identifies a changed Telegram link. Confirm its recipient and
  select **Save permission** once, even without editing another field. This is an
  explicit owner confirmation, preserves used allowance, and never silently
  reauthorizes an old destination or replays an old job. Cat image-tool instructions
  also distinguish managed Platform generation/delivery from provider-native images.
- **Exact source and artifacts.** Runtime remains
  `2837edbb284b2a0eeca0b8111803822978ae8c32` (package **0.6.1**), the source selected
  by Desktop 0.9.5. The release workflow records Platform's selected source SHA and
  the same Runtime SHA in every packaged/source receipt. The bundled Usage archive
  is `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`, producer
  source `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`. Studio remains outside the default
  bundle; no App, Runtime/Platform npm or cats-one publication is selected.
- **Compatibility and data.** This compatible 0.9 patch retains SDK 1.9, public
  generation contracts, Core data, schema 1 Cat policies/jobs, Runtime receipts and
  existing IDs/assets/budgets. No data reset or schema migration is required.
  Existing same-room bindings without a routing revision retain their identity.
  Previously invalidated enabled grants need the explicit confirmation above.
- **Signing and validation.** Dispatch `desktop-release.yml` from the merged source
  with `tag=v0.9.6`, the immutable Runtime SHA above and `unsigned=false`. Standard
  trust is macOS **signed + notarized**, Windows **unsigned: no certificate**, Linux
  **n/a**; existing standard-profile self-update behavior remains supported.
  Focused regression and TypeScript checks passed, including manual and heartbeat
  MCP-to-image/Telegram-receipt fixtures and the compiled isolated Desktop candidate.
  Real provider generation, live Telegram delivery and installed upgrade acceptance
  are separate from that fixture evidence. CI and the release workflow enforce full
  tests, three-OS packaged startup, App activation, source identity, signing and asset
  checks. Publication results: the `v0.9.6` GitHub prerelease and its Actions run.

## 2026-10-24 — Desktop 0.9.5 standard preview: Cursor images

Selected distribution: Desktop **0.9.5 standard-profile preview**, App SDK **1.9.0**.
Optional Market Studio **0.4.1** adds Cursor and orders services Codex, Antigravity,
Grok, Muse, Cursor; entry defaults to available Grok. **Usage 0.5.4 is unchanged**.
No Platform/Runtime npm or cats-one publication is selected.

- **Cursor profile support.** Runtime projection, SDK types and the shared image
  ledger accept Cursor consistently, preserving its pinned GLM 5.3 / max configuration
  and original JPEG/PNG bytes. The native runner accepts one image call plus one
  GenerateImage schema lookup, checks source ownership and stops its process tree.
  Windows uses CLI project permissions and runner checks because Cursor's native
  sandbox is macOS/Linux-only. The enabled profile passed native Windows acceptance:
  one image call, 1024-square JPEG, 90,500 original bytes, stopped after collection.
  Runtime's Cursor evidence records the separately authorized extra image after a
  failed save; prior Chat generation is not substituted for this acceptance.
- **Existing Muse output recovery.** The selected Runtime also recognizes its native
  JPEG filenames and can recollect a matching completed result for an existing
  source failure, without another generation. Original bytes and request identity
  are retained.
- **Source and artifact selection.** Runtime source
  `2837edbb284b2a0eeca0b8111803822978ae8c32` (package version **0.6.1**) carries
  the validated and enabled Cursor runner; its full required preflight passed.
  Studio tag `studio-v0.4.1` identifies source
  `e3f0a64bd133ccfe6031685888574891e6cd15ad`, archive 140830 bytes, SHA-256
  `398cb051f4130bd049e6485e89a1cd2e01189abf5723564496349fddcaa453ff`.
  Studio stays outside the default Desktop bundle. The existing Usage URL/hash
  remains pinned in the Desktop lock. The workflow records Platform's own source
  SHA and the identical Runtime SHA in every OS/source receipt.
- **Compatibility and data.** SDK 1.9 adds the provider enum compatibly. SDK 1.x
  consumers and Studio's ^1.8.0 floor remain supported; services appear from current
  capabilities. Existing Core/App works, schema 1 Cat ledger and Runtime receipts
  retain their formats and IDs. No data reset or additional migration is required;
  existing validated receipt upgrades and unknown-data preservation stay in force.
- **Signing and checks.** Dispatch `desktop-release.yml` with `tag=v0.9.5`, the final
  immutable Runtime SHA and `unsigned=false`. Standard trust is macOS **signed +
  notarized**, Windows **unsigned: no certificate**, Linux **n/a**. Existing same-line
  self-update paths are unchanged. Author-run regression, SDK conformance and actual
  Studio archive/host fixture acceptance passed; no independent review is claimed.
  CI and the release workflow enforce full tests, three-OS startup, App activation,
  source identity/receipts, signing and asset validation. Publication results are the
  `v0.9.5` GitHub prerelease and its Actions run.

## 2026-10-23 — Prepared Desktop 0.9.4 standard preview startup repair

Desktop **0.9.4 standard-profile preview** fixes the startup failure in the
0.9.3 installer. This selects Desktop publication only; App SDK remains
**1.8.0**, bundled Usage remains **0.5.4**, and Studio **0.4.0** remains an
optional Market App. No npm, Runtime, cats-one or App publication is selected.

- **Runtime starts with the bundled image codecs.** PNG imports previously
  threw `Dynamic require of "util" is not supported` from the ESM bundle,
  leaving Desktop on its bootstrap error screen. Runtime initializes its
  CommonJS builtin loader with `createRequire(import.meta.url)` (#188).
- **The shipped Runtime must actually start.** Platform's release verifier now
  starts an isolated copy of the packaged Runtime and requires its ready event
  and health response to match the child's PID and version (#308). Every OS
  receipt must include `runtimeStartup` as well as `platformStartup` before
  publication. A healthy Platform with an unavailable-Runtime fixture alone
  cannot satisfy this gate.
- **Exact source and App pins.** All OS builds and the complete source set
  select Runtime `3f9fc67be9394072727ef5f17583b4bf4c5d0140` (package **0.6.1**),
  including the bundle startup repair. Platform includes
  `f10169f81040ee8f63886337b305923edb014865`; the release descriptor and source
  manifest record the immutable version-preparation commit selected for dispatch.
  The sole bundled App stays at
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer source `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
- **Compatibility and upgrade.** This is a compatible 0.9 patch. Public APIs,
  CLI/config contracts and persisted formats do not change; no migration or
  data reset is required from 0.9.3. Usage's Platform ^0.6.0 / SDK ^1.2.0 and
  Studio's Platform ^0.6.0 / SDK ^1.8.0 declarations accept this host and SDK.
- **Signing and updates.** Dispatch `desktop-release.yml` with `tag=v0.9.4`,
  the Runtime SHA above and `unsigned=false`. Expected platform trust is macOS
  **signed + notarized**, Windows **unsigned: no certificate**, Linux **n/a**.
  Standard-profile 0.9.x installations retain their existing update paths:
  the same macOS Developer ID team/universal ZIP, architecture-matched Windows
  installers and Linux packages. No installed upgrade is performed by preparation.
- **Validation.** The underlying Runtime and Platform repairs passed their
  full required CI and independent review. Focused regressions passed (4 Runtime,
  9 Platform), and the repaired installed resources passed isolated startup of
  both sidecars using the real Cats.exe. CDP confirmed the installed 0.9.3
  local repair reached `ready_for_chat`; the new 0.9.4 installers must pass the
  three-OS startup, App activation, identity, source, signing and release-asset
  gates before publication. Real image generation and Telegram transmission
  remain outside this release acceptance.

## 2026-10-23 — Prepared 0.9.3 shared images and controlled Cat generation

Selected distributions are Platform npm **0.9.3** (public App SDK **1.8.0**) and
Desktop **0.9.3 standard-profile preview**. Studio **0.4.0** is an optional,
independent App; **Usage 0.5.4 is unchanged**. No cats-one release is selected.

- Cat and Studio adapters use one Platform image execution service. New Apps may
  use `catsApp.media.images` with SDK floor 1.8. Existing Apps retain `images.*`
  and their negotiated schema, App/account scope, original IDs and saved bytes.
  Contract 2 profiles support the enabled Grok/Muse/Codex/Antigravity generation
  configurations and measured JPEG/PNG output. Editing and cross-caller sharing
  remain outside this release.
- Ordinary Cats can receive an owner/admin-controlled, default-off image grant:
  exact Cat/conversation/Telegram binding, manual/proactive choices, provider
  profile, daily/total attempt allowance, minimum interval, timezone/window and
  expiry. Neither Boss status nor Studio installation grants this authority.
  The native Cat turn receives scoped image tools; held image work starts only
  after the source turn is known to have finished. Runtime safely yields only
  that source if its singleton or pool slot is needed.
- A generated image is retained once, appended to the original direct lane and
  delivered through the selected Telegram bot as media with a caption. Policy,
  Cat/account state and exact binding are checked again at the network boundary.
  Definite retries reuse the original asset; ambiguous delivery stays unknown
  and needs explicit owner confirmation to resend. Owners can stop future
  delivery without changing the unknown past result. Restart, cancellation,
  deletion and cross-process reset are fenced against stale work.
- **Exact selections.** Runtime source is
  `ba7b05d56d909cee5bcc019b0b561f76fbebae66` (**0.6.1**). Desktop keeps the
  existing Usage archive URL and SHA-256
  `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`.
  Optional Studio `studio-v0.4.0` selects source
  `3a156bd4ccb9b35d57111ef00aa82e2c9791ab44` and archive SHA-256
  `87188be8f8226c39e34f83ecba694553e019d8095351fa8ccda562527e4f1eb1`;
  it stays outside the default Desktop bundle. The Desktop workflow records its
  own immutable source SHA and the same Runtime SHA in the complete source set.
- **Compatibility and data.** Additive SDK/host APIs preserve the 0.9 host line
  and SDK 1.x contracts. Cat policies/jobs use a new, lazy, isolated SQLite
  schema 1 ledger and managed assets; existing Core/App records are not moved.
  App cancellation metadata is optional; old records read unchanged except an
  old `cancelling` phase retains its already-declared cancellation intent. No
  existing user data conversion or profile reset is required. Unknown ledger
  schema or corruption is preserved and refuses new generation. Runtime owns
  the tested schema 1 image receipt backup/atomic upgrade carried by 0.6.0.
- **Signing and validation.** npm uses the existing trusted publisher. Desktop
  uses the **standard** profile: macOS signed/notarized, Windows unsigned while
  no certificate is configured, Linux n/a; no unsigned override. Scoped service,
  MCP, ledger, owner/binding and Telegram tests passed, including actual archive
  acceptance through production SDK/routes with fixture Runtime, plus independent
  review. The isolated Windows source candidate passed readiness and setup.
  Full Platform CI and Runtime release preflight passed. The native MCP replacement
  regression is fixed in Runtime 0.6.1, including a real zero-input create/replace
  probe. The final source turn reached the Codex service but received 401 Unauthorized;
  no image was admitted or generated, so real generation acceptance remains unverified.
  The owner explicitly deferred real Telegram transmission for this task. Verify
  publication via Actions, registry and Release/source assets; no later status-only
  commit or published Release edit is part of this preparation.

## 2026-10-23 — Desktop 0.9.2 standard preview with App work deletion

Desktop **0.9.2** is the owner-selected standard-profile preview with Runtime
**0.5.4**, App SDK **1.6.0** and Usage **0.5.4**. Public APIs, configuration
contracts and persisted formats remain compatible within the 0.9 host line, and
no data migration is required. No Platform npm, Runtime npm or cats-one
publication is selected. Studio 0.3.2 and Usage 0.5.4 are published separately in
cats-apps and offered through the Market catalog.

- **Apps can delete finished image work** (#304).
  - App SDK 1.6.0 adds `images.delete(id)` for succeeded, failed and cancelled jobs.
    It removes the job's Core task/run/artifact, its saved original and its owner
    lifecycle entries. The Runtime receipt is dropped best effort.
  - Active or unconfirmed jobs answer `image_not_deletable`. Jobs that a Work link or
    another Core record references answer `image_in_use` and keep their file.
  - A deleted request ID stays reserved in `image-deletions.json`. Resending it
    answers `image_request_conflict`, so deletion never leads to a second generation.
  - Unknown or damaged reservation data is preserved and refuses image requests
    instead of being overwritten.
  - Studio 0.3.2 shows the delete action only on hosts with this SDK.
- **The App shell carries App identity** (#301). The App route shows the lobby
  subtitle, and its package facts show the version and a localized status. Apps no
  longer repeat their name, Home button or version. `runtime_capacity_full` joins
  the image errors an App can receive.
- **Optional Runtime data reset** (ADR-135). The Platform reset dialog gains an
  unchecked **Also reset Runtime data** option. Every reset requires typing `RESET`.
  - The option erases only the Desktop-managed Runtime's `config`, `data` and
    `sessions` directories. The next start then needs provider selection again.
  - Installed CLIs, their sign-ins, external workspaces, Apps and Desktop startup/tray
    preferences remain.
  - With the option unchecked, Runtime files are untouched.
- **Composer and transcript layout.** Drafts and parallel mirrors resize after clears,
  restores, remounts and width changes. Context menus stay above parallel cards and
  inside the viewport (#296, #297). Wide tables and unbroken code scroll inside their
  message instead of widening the transcript past the composer (#302).
- **macOS update dialogs come to the front** when Cats is hidden to the tray (#298).
  Windows and Linux are unchanged.
- **Runtime 0.5.4.** Studio images report `runtime_capacity_full` when the worker
  pool is full. The `CATS_RUNTIME_MAX_SESSIONS` default rises from 10 to 50; Desktop
  does not override it, and an explicitly configured value is kept. Studio generation
  uses `grok-4.7` at `xhigh` effort, and new provider selections get the documented
  per-instance timeouts. See the Runtime release guide.
- **Upgrading.** From 0.9.0 or 0.9.1, nothing is required. From 0.8.x, the Platform
  reset described for 0.9.0 is still required before updating.
- **Exact Runtime source.** Every OS build and the complete source archive bundle
  Runtime `55878d6dcc72b3fae156b8b998b7ea79370bd35f` (package 0.5.4). Platform
  source is the immutable merge commit selected for dispatch and recorded by the
  release descriptor and source manifest.
- **Exact App selection.** Usage 0.5.4 is selected from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.4/usage-0.5.4.catsapp`,
  SHA-256 `46f6ca1ada461a5e6c828e3218c7a11054ffa9f28ead4940a9ed2643703610d9`,
  producer source `714c3dc1a393b6e4488ec8c6de5e1df1831925e8`.
  - The public download matches the lock.
  - Its Platform ^0.6.0 floor and SDK ^1.2.0 range accept host 0.9.2 / SDK 1.6.0.
  - Studio remains outside the default bundle.
  - Both knowledge bundles' `0.9.x` ranges include 0.9.2.
- **Signing and updates.** Dispatch desktop-release.yml with tag=v0.9.2, the Runtime
  SHA above and unsigned=false; the workflow creates the preview tag.
  - Expected trust: macOS signed + notarized; Windows unsigned (no certificate) for
    both installers; Linux n/a for both packages.
  - Standard-profile 0.9.x installs keep their update path: macOS uses the universal
    ZIP and the same Developer ID team, Windows stays unsigned to unsigned, and Linux
    uses its matching .deb.
  - No installed upgrade is exercised during release preparation.
- **Validation.**
  - #301, #302 and #304 passed required PR CI (validate and nodejs 24).
  - #304 also passed the Studio browser harness on the Studio 0.3.2 candidate
    (2 submissions, 1 cancel, 2 deletions, 0 CLI calls) and on Studio 0.3.1/0.3.0.
    The Usage harness passed on the Usage 0.5.4 candidate.
  - This preparation changes version fields, the SDK version, the Usage pin and
    notes. The SDK conformance, public entry, image and source bundle tests passed
    locally.
  - Required Platform PR CI gates the merge.
  - The Desktop workflow verifies three-OS source receipts, offline App activation,
    isolated sidecar startup, complete source downloads, signing checks, update
    metadata, checksums and provenance before publication.
  - Publication results:
    [v0.9.2 GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.9.2)
    and its workflow run.

## 2026-10-22 — Desktop 0.9.1 standard preview with the Work landing restored

Desktop **0.9.1** is the owner-selected standard-profile preview with Runtime
**0.5.3** and Usage **0.5.3**. It returns Cats Work to its +New Work landing and
widens what Reset Platform data returns to defaults. Public APIs, configuration
contracts and persisted formats remain compatible within the 0.9 host line, and
no data migration is required. No Platform npm, Runtime npm, cats-one or App
publication is selected.

- **Work lands on +New Work.** Switching to Cats Work, the `/work` index and
  unknown Work routes open the new-work draft again. Overview stays in the
  sidebar, and the retained War Room/Cockpit links still redirect to it. This
  corrects 0.9.0, where Overview had also become the default landing without
  that landing being confirmed (#292).
- **Reset Platform data returns preferences and browser state to defaults.**
  Besides the erased Platform data, reset now returns the interface and reply
  language, lobby animation and Code preview server preferences to their
  defaults. After the server confirms, the app clears its browser storage: cat
  covers, sidebar and panel layout, Guide Cat state and other per-record UI
  state. The Desktop start-at-login, open-window-on-startup and system tray
  choices remain, as do the other boundaries in
  [Reset Platform data](deployment.md#reset-platform-data). The Settings
  disclosure lists the new scope in both languages. No reset is performed by
  release automation (#294).
- **Upgrading.** From 0.9.0, nothing is required. From 0.8.x, the Platform
  reset described for 0.9.0 is still required before updating; under 0.9.1 that
  reset also returns the preferences above to their defaults.
- **Configuration templates.** Platform's `.env.example` now lists the Code
  live preview, Artifact Canvas policy, companion life loop, Telegram `/work`
  golden path, `CATS_RUNTIME_ENV_FILE` and Desktop port/readiness/shutdown/update
  check variables the configuration already read, and a test keeps it in step
  with the server and Desktop host configuration. Runtime's template adds its
  ACP stdio proxy pair. `CATS_MAX_BOSS_CATS` has been ignored since 0.9.0 and
  can be removed from existing `.env` files. No variable changes meaning
  (#293, Runtime #176).
- **Exact Runtime source.** Every OS build and complete source archive bundle
  Runtime `635b450f9acea209a1d6408de0116ecf911a5184` (package 0.5.3). It differs
  from Desktop 0.9.0's Runtime only by its `.env.example` and setup guide
  (#176). Platform source is the immutable merge commit selected for dispatch
  and recorded by the release descriptor and source manifest.
- **Exact App selection.** Usage 0.5.3 stays selected from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.3/usage-0.5.3.catsapp`,
  SHA-256 `80255075c08a73a67e08c9772fa9edf381c8bc165364b81d9ad39d54ca6a3794`,
  producer source `715ae28e0d8265d850567dfc4cd370e32b313e4a`. The public
  download matches the lock, and its Platform ^0.6.0 floor and SDK ^1.2.0 range
  accept host 0.9.1 / SDK 1.5.0. The App SDK is unchanged at 1.5.0. Studio
  remains outside the default bundle; both knowledge bundles' `0.9.x` ranges
  include 0.9.1.
- **Signing and updates.** Dispatch desktop-release.yml with tag=v0.9.1, the
  Runtime SHA above and unsigned=false; the workflow creates the preview tag.
  Expected trust is macOS signed + notarized, Windows unsigned (no certificate)
  for both installers, and Linux n/a for both packages. Standard-profile 0.9.0
  installs retain their update path across architectures: macOS uses the
  universal ZIP and the same Developer ID team, Windows stays unsigned to
  unsigned, and Linux uses its matching .deb. No installed upgrade is exercised
  during release preparation.
- **Validation.** #292, #293 and #294 each passed required PR CI (validate and
  nodejs 24); #294's nodejs 24 job passed on rerun after an unrelated Code task
  supervision test failed once, having passed on the same code twice before.
  Focused path, configuration-template, reset-route and renderer tests ran
  locally; the installed app was not exercised by eye, and no reset was run on a
  real profile. This preparation changes only version fields and notes, and the
  public Usage archive was checked against the lock and host 0.9.1 / SDK 1.5.0.
  Required Platform PR CI gates the merge. The Desktop workflow verifies three-OS
  source receipts, offline App activation, isolated sidecar startup, complete
  source downloads, signing checks, update metadata, checksums and provenance
  before publication. Publication results:
  [v0.9.1 GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.9.1)
  and its workflow run.

## 2026-10-20 — Desktop 0.9.0 standard preview with Code work areas

Desktop **0.9.0** is the owner-selected standard-profile preview with Runtime
**0.5.3** and Usage **0.5.3**. The minor boundary covers the participant-model
cutover and Code/Work lifecycle API changes. No Platform npm, Runtime npm,
cats-one or App publication is selected.

- **Required Platform reset.** Before updating from 0.8.x, stop active work
  and use **Settings > Data > Reset Platform data**. This is the owner-approved
  one-time exception in [ADR-132 §9](decisions/132-separate-participants-audience-and-the-orchestrator-binding.md):
  old zero-participant conversations and old new-chat defaults are unsupported;
  there is no automatic conversion. Reset erases Platform conversations,
  account/setup state, memory, attachments, evidence, schedules and history
  caches. Export anything needed first. Host preferences, installed Apps/plugins
  and their data, Desktop/Runtime profiles, CLI logins/native transcripts and
  external workspace files remain; Desktop window placement returns to its
  default. See [Reset Platform data](deployment.md#reset-platform-data) for the
  complete boundaries and retry/recovery behavior. No reset is performed by
  release automation.
- **Participants, audience and coordinator.** A conversation is a DM or a room
  of explicit participants. Drafts start with the remembered participant; the
  first add action adds exactly one more. Audience selection belongs to the
  current participants, and participant popovers move or clear the coordinator.
  The default-chat mode, implicit conversation target, God/Lead Cat concepts and
  Start fresh action are removed. Conversations and artifacts record their
  owner (#282, #285, #288).
- **Code work areas.** A single Codespace can be an ordinary parent directory,
  with multiple repositories at arbitrary depth. Participants keep that shared
  session cwd. The Work areas panel and participant popovers inspect each
  execution's observed repositories, original checkouts and physical worktrees,
  including shared checkouts used by multiple participants. Observations do not
  grant access or create/manage worktrees. They do not prove a checkout belongs
  to the selected Codespace across hosts. No bubble annotations or multiple
  selected Codespaces are included. Native provider evidence is currently
  partial: structured Claude Read/Write/Edit events are supported; shell/prose
  inference and other native providers' observations remain unsupported
  (Platform #290, Runtime #175).
- **Code and Work owner actions.** Codespaces, planning records, artifacts,
  Runs/Missions, schedules, Preview and Relay gain contextual management,
  recovery and checked cleanup. Cleanup protects active work, approvals,
  referenced evidence, transcripts and output files. Detailed-log retention is
  opt-in and defaults off. Work consolidates under Overview while retaining
  supported deep links. Schedule DELETE now rejects enabled rules or rules with
  receipts; use the checked owner cleanup path. Optional lifecycle/schedule
  extensions validate input, preserve malformed/future data and use tested
  backup/atomic recovery; this is separate from the participant reset above
  ([ADR-133](decisions/133-give-code-and-work-owner-actions-and-source-aware-lifecycle.md), #286).
- **App Market.** Desktop can browse official Apps from the signed catalog,
  review the exact version/permissions and install through the existing package
  boundary. Catalog verification, rollback protection, bounded HTTPS downloads
  and changed-catalog rejection gate installation. The Market remains a preview;
  installed-App automatic updates are not implied (#287, #289).
- **Exact sources and App selection.** Every OS build and complete source ZIP
  use Runtime `c6de062a608f837daecf5cfe3d0e46f0b3003888` (package 0.5.3).
  Platform is the immutable completed bump/merge commit selected for dispatch,
  recorded in the release descriptor and source manifest. Usage 0.5.3 stays
  pinned to `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.3/usage-0.5.3.catsapp`,
  SHA-256 `80255075c08a73a67e08c9772fa9edf381c8bc165364b81d9ad39d54ca6a3794`,
  producer source `715ae28e0d8265d850567dfc4cd370e32b313e4a`. The host honors
  its Platform ^0.6.0 minimum and SDK ^1.2.0 range at host 0.9.0 / SDK 1.5.0;
  the SDK remains 1.5.0. Studio remains outside the default bundle. Both
  knowledge bundles advance to revision 2026-10-20.1 and compatible 0.9.x scope.
- **Signing and updates.** Dispatch desktop-release.yml with tag=v0.9.0,
  the exact Runtime SHA above and unsigned=false; the workflow creates the
  preview tag. Expected trust is macOS signed + notarized, Windows unsigned
  (no certificate) for both installers, and Linux n/a for both packages.
  Standard-profile 0.8.4 retains the binary update path: macOS universal ZIP
  with the same Developer ID team, Windows unsigned to unsigned and Linux's
  matching architecture .deb. The Platform reset remains required. Installed
  upgrades are not exercised by release preparation.
- **Validation and hosted results.** Platform #290 and Runtime #175 passed
  their full required CI after regression fixes. Focused lifecycle, attribution,
  transport and renderer checks passed; isolated native Claude evidence and a
  two-participant/cross-repository HTTP fixture passed. Final Code work-area
  Electron visual acceptance was not completed, and startup/build evidence is
  not a visual pass. Earlier owner-action native acceptance is recorded in
  PLAN-119 with its integration limits. Required PR CI gates the version
  change. Desktop publication enforces three-OS source receipts, exact offline
  App activation, isolated packaged-sidecar startup, complete sources, signing
  checks, update metadata, checksums and provenance. Publication results:
  [v0.9.0 GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.9.0)
  and its workflow run.

## 2026-10-20 — Desktop 0.8.4 standard preview with participant avatars

Desktop **0.8.4** is the owner-selected standard-profile preview with Runtime
**0.5.3** and Usage **0.5.3**. It moves participant editing from the audience
chip and the side panel onto the composer and the conversation header
([ADR-131](decisions/131-let-the-audience-chip-choose-the-audience-and-the-avatar-choose-the-model.md)).
Public APIs, configuration contracts and persisted formats remain compatible
within the 0.8 host line; every moved workflow stays available, and no data
migration is required. No Platform npm, Runtime npm or cats-one publication is
selected.

- **Audience chip.** The chip chooses who hears the next message and in what
  order. Its rows no longer list each participant's model or open a picker; a
  row's model is a tooltip. A lone participant's chip still opens that
  participant's picker (#277).
- **Participant avatars.** In a draft, a composer roster avatar opens its
  participant's picker; in a started conversation, a header avatar does, so a
  conversation of temporary participants can now change each one's model. A
  temporary participant's popover also edits its name and role hint, saving when
  a field is left, on Enter or when the popover closes, while Escape discards the
  field. A participant added from an assistant preset is read-only in the draft
  and an ordinary temporary participant once the conversation exists. A header
  avatar marked for a choice no longer offered still opens Settings (#277, #278).
- **Adding and removing.** A group draft's add button offers a temporary
  participant, existing cats and existing assistant presets; a parallel draft
  whose lead lane has members offers cats for its shared pool. The button keeps
  its one-click add where nothing else could join, on a new chat it seeds into a
  group and on a fresh parallel draft. In a group draft with an addable cat,
  adding a temporary participant takes two clicks. A started conversation's
  header add button opens the add-cat panel. Removing stays on each avatar's ×.
  When the add buttons, hints and their accent tones appear is unchanged,
  including under the advanced draft controls setting, which a new visibility
  test locks (#276, #278).
- **Side panel.** Draft and conversation side panels no longer have a
  participants section, including the temporary-participant form and rename. The
  quick add names a new participant automatically; its model and role hint are
  set in its popover. The side panels open on the folder and keep run status and
  Code's session profile. An unused composer participant stack and its styles
  are removed (#279, #280).
- **Exact Runtime source.** Every OS build and complete source archive bundle
  Runtime `367f99d4d9488054954cecc08e8ed199a3441df0` (package 0.5.3), unchanged
  since Desktop 0.8.3. Platform source is the immutable merge commit selected
  for dispatch and recorded by the release descriptor and source manifest.
- **Exact App selection.** Usage 0.5.3 stays selected from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.3/usage-0.5.3.catsapp`,
  SHA-256 `80255075c08a73a67e08c9772fa9edf381c8bc165364b81d9ad39d54ca6a3794`,
  producer source `715ae28e0d8265d850567dfc4cd370e32b313e4a`. The public
  download matches the lock, and its Platform ^0.6.0 floor and SDK ^1.2.0 range
  accept host 0.8.4 / SDK 1.5.0. The App SDK is unchanged at 1.5.0. Studio
  remains outside the default bundle; both knowledge bundles' `0.8.x` ranges
  include 0.8.4.
- **Signing and updates.** Dispatch desktop-release.yml with tag=v0.8.4, the
  Runtime SHA above and unsigned=false; the workflow creates the preview tag.
  Expected trust is macOS signed + notarized, Windows unsigned (no certificate)
  for both installers, and Linux n/a for both packages. Standard-profile 0.8.3
  installs retain their update path across architectures: macOS uses the
  universal ZIP and the same Developer ID team, Windows stays unsigned to
  unsigned, and Linux uses its matching .deb. No installed upgrade is exercised
  during release preparation.
- **Validation.** #276–#280 each passed required PR CI (validate and nodejs 24)
  with focused renderer, style and boundary suites run locally; the installed
  app was not exercised by eye during development. This preparation changes only
  version fields and notes, and the public Usage archive was checked against the
  lock and host 0.8.4 / SDK 1.5.0. Required Platform PR CI gates the merge. The
  Desktop workflow verifies three-OS source receipts, offline App activation,
  isolated sidecar startup, complete source downloads and update metadata before
  publication. Results belong to the
  [v0.8.4 GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.8.4)
  and its workflow run.

## 2026-10-20 — Desktop 0.8.3 standard preview with refreshed model catalogs

Desktop **0.8.3** is the owner-selected standard-profile preview with Runtime
**0.5.3** and Usage **0.5.3**. Platform source is unchanged since Desktop 0.8.2;
this compatible patch delivers Runtime's refreshed model catalogs. Public APIs,
configuration contracts and persisted formats remain compatible within the 0.8
host line, and no data migration is required. No Platform npm, Runtime npm or
cats-one publication is selected.

- **Model menus.** Antigravity (agy 1.4.2) adds Gemini 4 Argon with a
  low/medium/high effort control as its first entry, so a fresh agy selection
  starts at Gemini 4 Argon low; Argon execution was not exercised. Codex
  gpt-6.1-sol's context limit rises to 500000 (Codex 0.163.0). Grok's four
  models show 256000, the window a Grok 1.0.62 session starts with; its 500K
  window can be chosen only in the Grok TUI, and Desktop has no window control.
  Claude (2.1.303) and Muse (1.4.10) keep their models, efforts and defaults.
  Saved selections and existing sessions keep their resolved models. A profile
  without a catalog override adopts the new factory; an operator override keeps
  its own scopes (Runtime #172, #173).
- **Exact Runtime source.** Every OS build and complete source archive bundle
  Runtime `367f99d4d9488054954cecc08e8ed199a3441df0` (package 0.5.3), the merge commit of its
  version preparation. Platform source is the immutable merge commit selected
  for dispatch and recorded by the release descriptor and source manifest.
- **Exact App selection.** Usage 0.5.3 stays selected from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.3/usage-0.5.3.catsapp`,
  SHA-256 `80255075c08a73a67e08c9772fa9edf381c8bc165364b81d9ad39d54ca6a3794`,
  producer source `715ae28e0d8265d850567dfc4cd370e32b313e4a`. The public
  download matches the lock, and its Platform ^0.6.0 and SDK ^1.2.0 ranges
  accept host 0.8.3 / SDK 1.5.0. The App SDK is unchanged at 1.5.0. Studio
  remains outside the default bundle; knowledge bundles retain their compatible
  0.8.x ranges.
- **Signing and updates.** Dispatch desktop-release.yml with tag=v0.8.3, the
  Runtime SHA above and unsigned=false; the workflow creates the preview tag.
  Expected trust is macOS signed + notarized, Windows unsigned (no certificate)
  for both installers, and Linux n/a for both packages. Standard-profile 0.8.2
  installs retain their update path across architectures: macOS uses the
  universal ZIP and the same Developer ID team, Windows stays unsigned to
  unsigned, and Linux uses its matching .deb. No installed upgrade is exercised
  during release preparation.
- **Validation.** The catalog refresh passed catalog generation/check, probe
  validation of all five scopes, its focused catalog, model, Playground and
  runtime-server suites, typecheck and release-preflight in Runtime #172; the
  Runtime 0.5.3 version change passed release-preflight. This preparation
  changes only version fields and notes, and the public Usage archive was
  checked against the lock and host 0.8.3 / SDK 1.5.0. Required Platform PR CI
  gates the merge. The Desktop workflow verifies three-OS source receipts,
  offline App activation, isolated sidecar startup, complete source downloads
  and update metadata before publication. Results belong to the
  [v0.8.3 GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.8.3)
  and its workflow run.

## 2026-10-15 — Desktop 0.8.2 standard preview with fresh Codex defaults and Usage

Desktop **0.8.2** is the owner-selected standard-profile preview with Usage
**0.5.3** and Runtime **0.5.2**. This compatible patch preserves public APIs,
configuration contracts and persisted formats within the 0.8 host line; no data
migration is required. No Platform npm, Runtime npm or cats-one publication is
selected.

- **Fresh provider defaults.** Runtime Dashboard/Playground, fresh Chat/Core
  state, Cat/Assistant and Code creation, and `/setup` Catlas use Codex as their
  initial provider in product display order. Playground still selects the first
  usable provider. Explicit provider/instance/model selections, saved defaults,
  existing actors and historical missing-field snapshot normalization remain
  intact. Existing sessions and omitted-provider execution API defaults retain
  their established behavior.
- **Grok and Muse quota.** The host can refresh both providers through their
  CLI-owned account paths without reading local credentials or calling provider
  HTTP endpoints. Grok billing connects, but the current authenticated response
  lacks subscription allowance numbers, so its quota stays unavailable. Muse
  native Windows with existing Git winpty reads Current/Weekly percentages from
  an unlogged Turns 0 TUI. Native reset text is displayed without inventing an
  exact reset instant, timezone or window duration. Muse macOS/Linux, WSL/Docker,
  custom launcher arguments and missing-helper paths remain unsupported.
- **SDK and App compatibility.** App SDK **1.5.0** records the compatible
  Grok/Muse refresh capabilities and optional bounded `resetLabel`. Usage retains
  its Platform ^0.6.0 floor, SDK ^1.2.0 range and published Platform 0.6.0 builder.
  Older hosts retain their existing quota queries. Desktop 0.8.0 requires this
  coordinated host/Runtime update to query Grok/Muse; replacing Usage alone does
  not provide the collectors.
- **Exact Runtime source.** Every OS build and complete source archive bundle
  Runtime `a7323e2a0fd98d327558be1d05cada7669fdd1c7` (package 0.5.2), the merge
  commit of its fresh-default fix and version preparation. Platform source is
  the immutable merge commit selected for dispatch and recorded by the release
  descriptor and source manifest.
- **Exact App selection.** Bundle published Usage 0.5.3 from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.3/usage-0.5.3.catsapp`,
  SHA-256 `80255075c08a73a67e08c9772fa9edf381c8bc165364b81d9ad39d54ca6a3794`.
  Its producer source is `715ae28e0d8265d850567dfc4cd370e32b313e4a`.
  The public archive, asset digest, lock and provenance agree and match the
  browser-accepted archive. The package validates at host 0.8.2 / SDK 1.5.0.
  Studio remains outside the default bundle; knowledge bundles retain their
  compatible 0.8.x ranges.
- **Signing and updates.** Dispatch desktop-release.yml with tag=v0.8.2, the
  immutable Runtime source above and unsigned=false; the workflow creates the
  preview tag. Expected trust is macOS signed + notarized, Windows unsigned (no
  certificate) for both installers, and Linux n/a for both packages. Standard
  0.8.0 installs retain their update path across architectures: macOS uses the
  universal ZIP and the same Developer ID team, Windows stays unsigned to
  unsigned, and Linux uses its matching .deb. No installed upgrade is exercised
  during release preparation.
- **Validation.** Grok/Muse CLI → Runtime → host validation passed without a
  model turn in the implementation PRs. Fresh/saved provider behavior and setup
  submission passed 59 focused cases; related Chat/store/routing selection
  passed 126 cases, and SDK public-entry/conformance passed 36 cases. Additional
  setup recovery/default and partial-update coverage passed 22 cases. Server and
  renderer builds plus test/renderer typechecks passed. The final Usage archive
  passed isolated acceptance in the production browser host for query actions,
  unknown Grok quota, Muse zero-used/reset text, filters, offline/stale
  state, host restart, narrow layout and disable behavior. Required full Runtime
  and Platform PR CI gate merge. The Desktop workflow verifies three-OS source
  receipts, offline App activation, isolated sidecar startup, complete source
  downloads and update metadata before publication. Results belong to the
  expected [v0.8.2 GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.8.2)
  and its workflow run.

## 2026-10-14 — Desktop 0.8.1 standard preview with Kiro quota

Desktop **0.8.1** is the owner-selected standard-profile preview with Usage
**0.5.2** and Runtime **0.5.1**. This is a compatible patch within the 0.8
host line: public APIs, configuration contracts and persisted formats remain
compatible, and no data migration is required. No Platform npm, Runtime npm or
cats-one publication is selected.

- **Kiro quota.** Usage can query the logged-in native Kiro CLI through its V3
  account-usage endpoint, alongside Claude, Codex, Copilot and Antigravity. The
  query creates no chat session or model turn; passive polling reads cached
  telemetry. Kiro credit quantities retain decimals, and a calendar-only reset
  date is shown without inventing an exact time. Unsupported or ambiguous
  allowance buckets stay unavailable. Native shared transport is supported;
  WSL/Docker quota queries remain unsupported.
- **SDK and App compatibility.** App SDK **1.4.0** records the compatible Kiro
  refresh capability and optional calendar reset date. Usage keeps its host
  floor ^0.6.0, SDK ^1.2.0 and published Platform 0.6.0 builder. Older hosts
  retain the four existing quota providers and do not expose a Kiro query
  button. Desktop 0.8.0 needs this host/Runtime update to query Kiro; replacing
  only Usage is insufficient.
- **Exact Runtime source.** Every OS build and complete source archive bundle
  Runtime `44dcc37ff1636f0f5598f0874c4a64657da8b8d0` (package 0.5.1), the merge
  commit of its version preparation. Platform source is the immutable merge
  commit selected for dispatch and recorded in the release descriptor and
  source manifest.
- **Exact App selection.** Bundle published Usage 0.5.2 from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.2/usage-0.5.2.catsapp`,
  SHA-256 `6338ece00357f8eaff44b18fc42ef28647cce8242e5ede88bce48f6e1744c597`.
  Its producer source is `7392186971df919162cdebc6ea40dcedc411ceba`. The public
  download, asset digest, lock and provenance agree and match the locally
  accepted archive. The selected package validates at host 0.8.1 / SDK 1.4.0.
  Studio remains outside the default bundle. Knowledge bundles keep their
  compatible 0.8.x ranges.
- **Signing and updates.** Dispatch desktop-release.yml with tag=v0.8.1, the
  full Runtime SHA above and unsigned=false; the workflow creates the preview
  tag. Expected trust is macOS signed + notarized, Windows unsigned (no
  certificate) for both installers, Linux n/a for both packages. Standard
  0.8.0 installs retain their update path on every architecture: macOS uses the
  universal ZIP and the same Developer ID team, Windows stays unsigned to
  unsigned, and Linux uses its matching .deb. No installed upgrade is exercised
  during release preparation.
- **Validation.** Native Kiro collection and the authenticated Runtime/Platform
  bridge were verified without a model turn in the implementation PRs. This
  preparation passed 11 focused App tests, 36 SDK public-entry/conformance
  tests, renderer/test typechecks and the web build. The final App archive
  passed isolated browser acceptance on the production renderer for credit
  precision, date-only resets, unsupported-provider gating and existing App
  lifecycle behavior. Runtime's required release preflight passed. Required
  Platform PR CI gates the merge; the Desktop workflow verifies three-OS
  packaged source receipts, offline App activation, isolated sidecar startup,
  complete source downloads and update metadata before publication. Results
  belong to the [v0.8.1 GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.8.1)
  and its workflow run.

## 2026-10-14 — Platform 0.8.0 npm and Desktop standard preview

Platform **0.8.0** is the owner-selected Platform npm `latest` release and Desktop
standard-profile preview, together with Runtime npm 0.5.0 and cats-one 0.5.0. It
is a **minor** because Desktop bundles Runtime **0.5.0**, itself a minor: Kiro
now runs on its V3 headless engine, Runtime's `sessions_dir` and
`KIRO_SESSIONS_DIR` replace `db_path` and `KIRO_DB_PATH`, Kiro CLI 2.30.0 is the
first verified release, and Kiro sessions kept only in the older SQLite store
are no longer listed (Runtime ADR-045). Platform's own public APIs,
configuration contracts and persisted formats are unchanged, and no data
migration is required.

- **Model menus.** Every provider now offers its complete model catalog. Cursor,
  OpenCode, Kilo, Cline and Devin moved from six-model shortlists to full lists
  with their own Variant, thinking-level, effort, speed or parameter controls,
  and the other eleven catalogs were refreshed (Runtime #163, #165).
- **Kiro in Desktop.** The candidate profile no longer sets `KIRO_DB_PATH`,
  which pointed at a file Runtime no longer reads; the profile's home override
  already isolates Kiro's V3 store. The Windows Kiro helper's metadata now
  describes its per-user install (#260).
- **Minimum window.** The sidebar stays beside the canvas at the 960×600
  Desktop minimum window, and canvas content responds to the canvas width
  rather than the viewport (#259). Provider pickers follow one display order
  (#261).
- **Platform npm.** npm `latest` was 0.7.0. This version also carries every
  change shipped in the Desktop 0.7.1 to 0.7.14 previews; their entries below
  describe them.
- **Runtime source.** Every OS build and the complete source archive bundle
  Runtime `48ef89528a4c211a7fd96bc076de3797d21197e0` (package version 0.5.0), the merge commit of
  its release preparation. The Platform source is the immutable merge commit
  selected for dispatch and recorded by the release descriptor and source
  manifest.
- **Knowledge and Apps.** The Orchestrator and code-entry knowledge bundles move
  to `platformRange: "0.8.x"` as revision `2026-10-14.1`; their entries are
  unchanged. The App SDK is unchanged, so Usage 0.5.1 stays selected from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.1/usage-0.5.1.catsapp`,
  SHA-256 `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`
  (ADR-128 makes the SDK version the only App gate). The minimal SDK example
  declares `catsPlatform ^0.8.0`. No App release is selected. cats-one 0.5.0
  moves its ranges to Runtime `^0.5.0` and Platform `^0.8.0`.
- **Signing and updates.** Dispatch `desktop-release.yml` with `tag=v0.8.0`,
  the full Runtime SHA above and `unsigned=false`; the workflow creates the
  preview tag. Expected trust is macOS signed + notarized, Windows unsigned (no
  certificate) for both installers, Linux n/a for both packages.
  Standard-profile 0.7.14 installs keep their update path on every architecture:
  macOS uses the universal ZIP and the same Developer ID team, Windows stays
  unsigned to unsigned, and Linux installs the matching `.deb`. No installed
  upgrade is exercised before dispatch.
- **Validation.** Version consistency is checked locally; required PR CI gates
  the merge. The npm workflow runs the full test gate before trusted
  publication, and the Desktop workflow validates all three packaged source
  receipts, offline App activation, isolated sidecar startup, the complete
  source archive and update metadata before publication. Publication results
  belong to the npm registry entry, the
  [`v0.8.0` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.8.0)
  and their workflow runs.

## 2026-10-13 — Desktop 0.7.14 standard preview

Desktop **0.7.14** is the owner-requested standard-profile preview that adds a
Windows arm64 installer and a Linux x86_64 `.deb` to the GitHub release. This
is a compatible patch: existing public APIs, configuration contracts and
persisted formats remain compatible, and no data migration is required.

- **New release assets.** Windows now ships `Cats-0.7.14-setup-x64.exe` and
  `Cats-0.7.14-setup-arm64.exe`, macOS keeps `Cats-0.7.14-universal.dmg` with its
  updater ZIP, and Linux ships `Cats-0.7.14-amd64.deb` (x86_64) and
  `Cats-0.7.14-arm64.deb`. Windows uses one installer per architecture rather
  than a combined installer, so each download stays single-architecture and the
  x64 asset keeps its name ([ADR-130](decisions/130-ship-per-architecture-windows-and-linux-desktop-installers.md)).
- **Update feeds.** Both Windows installers are listed in the one `latest.yml`,
  and electron-updater picks the installer named for the running architecture.
  Linux x64 reads the new `latest-linux.yml`; Linux arm64 keeps
  `latest-linux-arm64.yml`; macOS keeps `latest-mac.yml`.
- **Native voice helper.** Each Windows installer carries the self-contained
  .NET voice helper published for its own architecture, so Windows on Arm runs
  it natively rather than under x64 emulation.
- **Release gates.** Windows and Linux each package both architectures in one
  release job. Asset validation now requires an installer for every released
  platform architecture and the four update feeds, and checks that each feed
  offers an update for every architecture it serves and none for another. The
  bundle verifier checks every unpacked Windows app's voice helper has the same
  PE machine as its `Cats.exe`, and the Windows signature step checks every
  installer.
- **Not yet run on the new hardware.** The Windows arm64 and Linux x64 builds
  are cross-packaged on x64 runners and pass the architecture-independent CI
  checks (resources, offline App activation, isolated sidecar startup under the
  runner's Node, licenses, helper architecture). Their Electron hosts have not
  run on Windows on Arm or x86_64 Linux before dispatch.
- **Other changes since 0.7.13.** A repository bound to a channel no longer shows
  `.cats-attachments/` as untracked: Cats writes a `*` `.gitignore` inside the
  folder and leaves the repository's own ignore files alone (#257). Unused
  parallel draft, provider catalog and picker message leftovers from the
  composer popover change are removed, with no behavior change (#256).
- **Runtime source.** Keep the Runtime pin from 0.7.10 through 0.7.13,
  `f64f347d2820a08fc24b4e82448c69542fc88771` (package version 0.4.1), on every
  OS build and in the complete source archive. The Platform source is the
  immutable merge commit selected for dispatch and recorded by the release
  descriptor and source manifest.
- **Apps.** Reuse Usage 0.5.1 from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.1/usage-0.5.1.catsapp`,
  SHA-256 `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.** Dispatch `desktop-release.yml` with `tag=v0.7.14`,
  the full Runtime SHA above and `unsigned=false`; the workflow creates the preview
  tag. Expected trust is macOS signed + notarized, Windows unsigned (no
  certificate) for both installers, Linux n/a for both packages. Standard-profile
  0.7.13 installs keep their update path: macOS uses the universal ZIP and the
  same Developer ID team, Windows x64 stays unsigned to unsigned through
  `Cats-0.7.14-setup-x64.exe`, and Linux arm64 uses the arm64 `.deb`. Windows
  arm64 and Linux x64 have no earlier Desktop release, so they start with a
  manual install. No installed upgrade is exercised before dispatch.
- **Validation.** 128 focused tests pass locally across release asset
  validation, installer arguments, Windows helper architecture, packaging
  configuration, source bundle, App bundle verification and native notices,
  including new tests for multi-architecture arguments, per-architecture
  installers, feed coverage and the helper's PE machine. A local `win-arm64`
  publish of the voice helper succeeded and its .NET notices staged. Version
  consistency is checked locally; required PR CI gates the merge. The release
  workflow validates all three packaged source receipts, offline App activation,
  isolated sidecar startup, complete source archive and update metadata before
  publication. Publication results belong to the
  [`v0.7.14` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.14)
  and its workflow run.

## 2026-10-06 — Desktop 0.7.13 standard preview

Desktop **0.7.13** is the owner-requested standard-profile preview that brings
the composer model popover to parallel drafts and opens Code tasks on their own
conversation surface. This is a compatible patch: existing public APIs,
configuration contracts and persisted formats remain compatible, and no data
migration is required.

- **Parallel lane pickers.** Parallel drafts (parallel chat, peer coding and
  parallel work) use the composer chip's popover like the rest of the composer.
  A lane that is just a model edits that lane's target; a lane with cats or
  temporary participants edits them like any draft participant. The side
  panel's per-lane picker sections are removed. Started parallel conversations
  already used the popover in 0.7.12, because each lane is its own conversation.
- **Cat picks in parallel drafts.** A cat's pick is one draft choice shared by
  every lane the cat joins. After the parallel group is created, the pick is
  applied to each of those lane conversations through the participant update
  API, before the first message is sent; the cat's default model is untouched
  and the create contract is unchanged.
- **Code tasks open on their own surface.** Starting a Code task from Chat now
  opens the created conversation on Code's route with a first-dispatch handoff,
  so Code preview tools find the open canvas instead of returning
  `canvas_not_open`. Conversations already shown under the wrong product return
  to their stored origin, keeping canvas routes, running controls and identity.
  A failed first send keeps the created conversation or parallel group, the
  error, the text and the attachments, including model-save and upload failures,
  and draft controls stay locked and cancellable while the send is acknowledged.
- **Runtime source.** Keep the Runtime pin from 0.7.10 through 0.7.12,
  `f64f347d2820a08fc24b4e82448c69542fc88771` (package version 0.4.1), on all
  three operating systems and in the complete source archive. The Platform source
  is the immutable merge commit selected for dispatch and recorded by the release
  descriptor and source manifest.
- **Apps.** Reuse Usage 0.5.1 from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.1/usage-0.5.1.catsapp`,
  SHA-256 `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.** Dispatch `desktop-release.yml` with `tag=v0.7.13`,
  the full Runtime SHA above and `unsigned=false`; the workflow creates the preview
  tag. Expected trust is macOS signed + notarized, Windows unsigned (no
  certificate), Linux n/a. Standard-profile 0.7.12 installs keep their update path:
  macOS uses the universal ZIP and the same Developer ID team, Windows stays
  unsigned to unsigned, and Linux uses the `.deb` path. No installed upgrade is
  exercised before dispatch.
- **Validation.** The Code surface change merged through its own focused checks,
  isolated Electron checks and required PR CI (#254). For the parallel change,
  renderer, server, desktop and test typechecks pass locally; the mobile typecheck
  is left to CI. 765 focused tests pass across the picker, popover, draft,
  parallel, cross-surface, composer, settings, setup and boundary suites,
  including new tests for lane pickers, the lane membership rule and the parallel
  create, update, send order. Version consistency is checked locally; required PR
  CI gates the merge. The release workflow validates all three packaged source
  receipts, offline App activation, isolated sidecar startup, complete source
  archive and update metadata before publication. Publication results belong to
  the [`v0.7.13` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.13)
  and its workflow run.

## 2026-10-06 — Desktop 0.7.12 standard preview

Desktop **0.7.12** is the owner-requested standard-profile preview that moves
model selection into the composer and cleans up the provider/model picker. This
is a compatible patch: existing public APIs, configuration contracts and
persisted formats remain compatible, and no data migration is required.

- **Composer model popover.** Clicking the composer's audience chip opens a
  popover beside it instead of the side panel. The default chat and a single cat
  open straight into the provider/model picker. In a group, the audience list
  shows each participant's model and drills into that participant's picker in
  the same popover, with a back button, so only one floating layer is ever open.
  Start fresh moves under the default chat's picker. The side panel's execution
  section is removed, including the read-only participant summary that group
  conversations showed. Parallel-chat lanes keep their side-panel pickers.
- **Where a model choice is saved.** In a conversation, a pick changes that
  conversation's own participant target, which is what a send uses. In a new
  conversation, cat picks stay draft overrides and are applied to the created
  conversation through the participant update API before the first message is
  sent; the create contract is unchanged. A draft direct lane no longer changes
  the cat's default model. A cat's default model changes only in its own
  settings (the cat page, linked from the popover, or Settings → Cats and
  Assistants).
- **Picker cleanup.** The picker no longer prints long descriptive text: the
  instance's event-capability summary, model picker notes, mode descriptions,
  the base-mode-only and request-scope notes, and control descriptions. Problem
  notices, the Advanced/Read-only badge, the model-list basis icon and the Mode
  row stay.
- **Picker loading indicator.** Reopening a picker over a complete cached
  catalog no longer flashes the loading indicator, and background re-reads of a
  complete catalog stay quiet. The indicator still shows during the first load
  and while a read is recovering, as SPEC-013 requires.
- **Runtime source.** Keep the Runtime pin from 0.7.10 and 0.7.11,
  `f64f347d2820a08fc24b4e82448c69542fc88771` (package version 0.4.1), on all
  three operating systems and in the complete source archive. The Platform source
  is the immutable merge commit selected for dispatch and recorded by the release
  descriptor and source manifest.
- **Apps.** Reuse Usage 0.5.1 from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.1/usage-0.5.1.catsapp`,
  SHA-256 `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.** Dispatch `desktop-release.yml` with `tag=v0.7.12`,
  the full Runtime SHA above and `unsigned=false`; the workflow creates the preview
  tag. Expected trust is macOS signed + notarized, Windows unsigned (no
  certificate), Linux n/a. Standard-profile 0.7.11 installs keep their update path:
  macOS uses the universal ZIP and the same Developer ID team, Windows stays
  unsigned to unsigned, and Linux uses the `.deb` path. No installed upgrade is
  exercised before dispatch.
- **Validation.** Renderer, server, desktop and test typechecks pass locally; the
  mobile typecheck is left to CI. 631 focused tests pass across the picker,
  popover, side-panel, draft, settings, setup and boundary suites, including new
  tests for the popover, its write targets, draft pick application and the quiet
  reopen. Version consistency is checked locally; required PR CI gates the merge.
  The release workflow validates all three packaged source receipts, offline App
  activation, isolated sidecar startup, complete source archive and update
  metadata before publication. Publication results belong to the
  [`v0.7.12` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.12)
  and its workflow run.

## 2026-10-06 — Desktop 0.7.11 standard preview

Desktop **0.7.11** is the owner-requested standard-profile preview with the
Code session-continuity and Artifact Canvas confirmation fixes. This is a
compatible patch: existing public APIs, configuration contracts and persisted
formats remain compatible, and no data migration is required.

- **Code session continuity.** Persisted execution leases retain their existing
  model options, so unchanged conversation turns reuse the same Runtime session,
  working directory and files. Older leases missing those options recover them
  from the matching Runtime session. Unavailable or invalid evidence preserves
  the session and workspace and returns an actionable retry error. Actual model
  or option changes still follow the normal session-switching rules.
- **Artifact Canvas confirmation.** Canvas tools commit the artifact and activity
  and attach its lease before publishing the navigation intent. Success requires
  a visible viewer's load receipt bound to its renderer session, intent and
  artifact. Missing, failed or timed-out viewers return coded errors with reusable
  artifact handles. Successful confirmation certifies viewer loading.
- **Shared provider/model reads.** Pickers use the shared registry and catalog
  reads by default, keeping successful observations and retry behavior consistent
  across their product surfaces.
- **Runtime source.** Keep the 0.7.10 pin,
  `f64f347d2820a08fc24b4e82448c69542fc88771` (package version 0.4.1), on all
  three operating systems and in the complete source archive. The Platform source
  is the immutable merge commit selected for dispatch and recorded by the release
  descriptor and source manifest.
- **Apps.** Reuse Usage 0.5.1 from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.1/usage-0.5.1.catsapp`,
  SHA-256 `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.** Dispatch `desktop-release.yml` with `tag=v0.7.11`,
  the full Runtime SHA above and `unsigned=false`; the workflow creates the preview
  tag. Expected trust is macOS signed + notarized, Windows unsigned (no
  certificate), Linux n/a. Standard-profile 0.7.10 installs keep their update path:
  macOS uses the universal ZIP and the same Developer ID team, Windows stays
  unsigned to unsigned, and Linux uses the `.deb` path. No installed upgrade is
  exercised before dispatch.
- **Validation.** The implementation's 133 focused checks pass with natural test
  process exit. Its full PR CI passed with 5,560 passing tests and zero failures;
  isolated Electron checks confirmed viewer loading, same-artifact reopening,
  missing-subscriber failure, hidden-viewer timeout and a Start-button interaction.
  Version consistency is checked locally; required PR CI gates the bump merge.
  The release workflow validates all three packaged source receipts, offline App
  activation, isolated sidecar startup, complete source archive and update
  metadata before publication. Publication results belong to the
  [`v0.7.11` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.11)
  and its workflow run; downloaded public source assets are verified afterward.

## 2026-10-04 — Desktop 0.7.10 standard preview

Desktop **0.7.10** is the owner-requested standard-profile preview with the
current provider catalogs from Runtime **0.4.1**. This is a compatible patch:
public APIs, configuration contracts and persisted formats are unchanged, and
no data migration is required.

- **Provider model choices.** Antigravity now offers Claude Opus 5.5 and Sonnet
  5.5, each with low, medium and high effort, replacing the withdrawn Claude
  4.6 Thinking families. The bundled Runtime also includes the intervening
  Junie, Copilot, Auggie, Kiro and Pi catalog refreshes. Cursor's signed-in
  follow-up confirms its six curated families.
- **Catalog maintenance.** Runtime's operator probe produces a compact handoff
  with actionable scopes and retained evidence. Permission failures remain
  operator actions, and degraded evidence cannot falsely confirm catalog rows.
- **Runtime source.** Pin `f64f347d2820a08fc24b4e82448c69542fc88771` (package version 0.4.1)
  on all three operating systems and in the complete source archive. The
  Platform source is the immutable merge commit selected for the dispatch and
  recorded by its release descriptor and source manifest.
- **Apps.** Reuse Usage 0.5.1 from
  `https://github.com/cats-inc/cats-apps/releases/download/usage-v0.5.1/usage-0.5.1.catsapp`,
  SHA-256 `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.** Dispatch `desktop-release.yml` with `tag=v0.7.10`,
  the full Runtime SHA above and `unsigned=false`; the workflow creates the
  preview tag. Expected trust is macOS signed + notarized, Windows unsigned
  (no certificate), Linux n/a. Standard-profile 0.7.9 installs keep their update
  path: macOS uses the universal ZIP and the same Developer ID team, Windows
  stays unsigned to unsigned, and Linux uses the `.deb` path. No installed
  upgrade is exercised before dispatch.
- **Validation.** Runtime's focused catalog, probe, Antigravity, Playground and
  HTTP tests passed, with independent review. Version consistency is checked
  locally; required PR CI gates both merges. The release workflow must validate
  all three packaged source receipts, offline App activation, isolated sidecar
  startup, complete source archive and update metadata before publication.
  Publication results belong to the
  [`v0.7.10` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.10)
  and its workflow run; downloaded public source assets are verified afterward.

## 2026-10-03 — Desktop 0.7.9 standard preview

Desktop **0.7.9** is the owner-requested standard-profile preview. On macOS it is
a universal build again, so Apple Silicon runs Cats natively instead of under
Rosetta 2. This is a compatible patch with no public API, configuration or
stored-format change to existing data and no migration.

- **macOS universal build.**
  - The macOS assets are now `Cats-0.7.9-universal.dmg` and
    `Cats-0.7.9-universal.zip`, replacing the `-x64` names. One app contains both
    the Intel and the Apple Silicon code.
  - The x64-only target was chosen on 2026-09-18 because no Apple Silicon machine
    could run the arm64 half before release. One is now available, which was the
    recorded condition for going back to universal (SPEC-111 section 8, ADR-117
    section 6).
  - The voice-input helper is built for both architectures. The App ingress
    addon ships only ngrok's universal binary, which ngrok loads first; its
    single-architecture copies are left out of the macOS app.
  - A local `npm run desktop:package:macos` without `--arch` now builds the
    voice helper universal, to match the package.json target.
- **Internal cleanup with no visible change.**
  - The shared chat view folder and its components were renamed to
    `conversation-view` / `Conversation*` (ADR-129 naming), and modules nothing
    imported were removed (#247).
  - The unused draft default-recipient change chain was removed (#246).
- **Runtime.** Keep the 0.7.8 pin, `8729cd6cb17ab52a034e2365baffcd82915a8af8`
  (package version 0.4.0), on every OS and in the complete source archive.
- **Apps.** Reuse Usage 0.5.1, SHA-256
  `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.**
  - The manual `desktop-release.yml` dispatch uses `tag=v0.7.9`, the full Runtime
    SHA above and `unsigned=false`; the workflow creates the preview tag.
  - Expected trust profile: macOS signed + notarized, Windows unsigned (no
    certificate), Linux n/a.
  - The macOS update feed keeps its name, `latest-mac.yml`. Its universal ZIP has
    no `arm64` in the name, so electron-updater picks it on Intel Macs, on Apple
    Silicon, and for an x64 0.7.8 running under Rosetta 2. Standard-profile 0.7.8
    installs therefore update into the universal app, signed by the same
    Developer ID team. Windows stays unsigned to unsigned, and Linux uses the
    `.deb` update path. No installed upgrade is exercised before the dispatch.
- **Validation.**
  - #246 and #247 ran full PR CI. This change ran its packaging and release-asset
    tests locally before the PR.
  - The universal package is first built by the dispatch's macOS job. A
    multi-architecture Swift build needs full Xcode, which the hosted runner has
    and the Intel Mac with Command Line Tools only does not.
  - The arm64 half of the app had not run anywhere before the dispatch. The
    first Apple Silicon run is the owner's install of this preview.
  - Publication results: the [`v0.7.9` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.9)
    and its workflow run.

## 2026-10-03 — Desktop 0.7.8 standard preview

Desktop **0.7.8** is the owner-requested standard-profile preview. Direct messages
now live only in Chat, and a Cat can no longer end up with two direct-message
lanes. This is a compatible patch. `POST /api/channels` can now answer `200` with
a Cat's existing direct lane, as documented in `docs/api.md`. There is no
configuration or stored-format change to existing data and no migration.

- **Direct messages live in Chat**
  ([ADR-129](decisions/129-keep-direct-messages-in-chat-and-share-one-conversation-draft.md)).
  - `/code/dm/:catId` and `/work/dm/:catId` now open `/chat/dm/:catId` before the
    Code or Work app starts, so old links and bookmarks keep working, in Chat.
  - A direct message started from Code or Work before this release opens in Chat
    as the same channel.
  - The Work War Room "Open {name}" button opens the Cat's profile page instead
    of a Work direct message.
  - In Code and Work, `/new?cat=<id>` opens an ordinary new draft with that Cat
    preselected, as Chat does, instead of the old direct-message draft.
- **One direct-message lane per Cat.**
  - Sending the first message of a one-to-one direct message reuses the Cat's
    existing, non-archived lane instead of adding a second one.
  - Before, a second lane could appear when the lane had been created in
    another window or by Telegram before the draft refreshed.
  - Drafts that add other Cats or temporary participants still create their own
    room.
  - Existing duplicate lanes are left as they are.
- **Internal cleanup with no visible change.**
  - The legacy shared draft was removed and the remaining shared draft renamed
    `NewConversationDraft`.
  - Unused per-product view-state and navigation modules were removed.
- **Runtime.** Keep the 0.7.7 pin, `8729cd6cb17ab52a034e2365baffcd82915a8af8`
  (package version 0.4.0), on every OS and in the complete source archive.
- **Apps.** Reuse Usage 0.5.1, SHA-256
  `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.**
  - The manual `desktop-release.yml` dispatch uses `tag=v0.7.8`, the full Runtime
    SHA above and `unsigned=false`; the workflow creates the preview tag.
  - Expected trust profile: macOS signed + notarized, Windows unsigned (no
    certificate), Linux n/a.
  - Standard-profile 0.7.7 installs keep their update path: macOS uses the same
    Developer ID team, Windows stays unsigned to unsigned, and Linux uses the
    `.deb` update path. No installed upgrade is exercised.
- **Validation.**
  - Each change (#241, #242, #243, #244) ran full PR CI. Focused local suites and
    type checks ran before each PR.
  - The direct-lane reuse is covered by model tests and an HTTP test that creates
    the same direct message twice.
  - The redirects and the War Room link are covered by route and source tests,
    not exercised in a running desktop app.
  - No packaged installer with these changes was checked on a desktop before the
    dispatch.
  - Publication results: the [`v0.7.8` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.8)
    and its workflow run.

## 2026-10-03 — Desktop 0.7.7 standard preview

Desktop **0.7.7** is the owner-requested standard-profile preview. Windows and Linux
show Catlas's colour face without the navy tile everywhere the app icon appears,
and Reset Platform data also returns the window to its default placement. This is
a compatible patch with no public API, configuration or stored-format change to
existing data and no migration.

- **Windows and Linux app icons.** Catlas's colour face on a transparent background,
  cropped to fill the icon, replaces the navy tile for `Cats.exe` and its desktop
  and Start-menu shortcuts, the NSIS installer, uninstaller and installer-header
  icons, the Linux desktop icons and the window icon.
  - The taskbar button follows the Start-menu shortcut through the app's
    AppUserModelID, so it now shows the face too. In 0.7.6 only the title bar did,
    and the taskbar button kept the tile.
  - The cream whiskers are faint on light backgrounds such as Windows 11's default
    light taskbar.
  - Windows can keep showing an existing shortcut's old icon until its icon cache
    refreshes.
  - The macOS app icon keeps the navy tile, and the tray and menu-bar icons on every
    platform are unchanged from 0.7.6.
- **Reset Platform data.** Besides erasing the data, reset deletes
  `<CATS_DESKTOP_DIR>/window-state.json` and moves the main window back to the
  default placement (85% of the primary work area, between 1280×800 and 1680×1050,
  maximized when that does not fit) before the setup page loads. It leaves full
  screen first. Restoring the window is best effort: if it fails, the reset is
  still reported as successful. The en and zh-TW reset descriptions say so.
- **Runtime.** Keep the 0.7.6 pin, `8729cd6cb17ab52a034e2365baffcd82915a8af8`
  (package version 0.4.0), on every OS and in the complete source archive.
- **Apps.** Reuse Usage 0.5.1, SHA-256
  `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.**
  - The manual `desktop-release.yml` dispatch uses `tag=v0.7.7`, the full Runtime
    SHA above and `unsigned=false`; the workflow creates the preview tag.
  - Expected trust profile: macOS signed + notarized, Windows unsigned (no
    certificate), Linux n/a.
  - Standard-profile 0.7.6 installs keep their update path: macOS uses the same
    Developer ID team, Windows stays unsigned to unsigned, and Linux uses the
    `.deb` update path. No installed upgrade is exercised.
- **Validation.**
  - Both changes ran full PR CI.
  - For the icons, the icon generator and Desktop packaging tests also ran locally,
    and the icons were checked in rendered previews only, not on a Windows or Linux
    desktop.
  - The window reset was not exercised live, because that erases real Platform data.
  - No packaged installer with these changes was checked on a desktop before the
    dispatch.
  - Publication results: the [`v0.7.7` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.7)
    and its workflow run.

## 2026-10-03 — Desktop 0.7.6 standard preview

Desktop **0.7.6** is the owner-requested standard-profile preview. A direct-message
draft with a cover keeps its composer level with the Catlas pill, the macOS menu-bar
icon gains Catlas's mouth, and Windows and Linux get their own tray and window
icons. This is a compatible patch with no public API, configuration or
stored-format change to existing data and no migration.

- **Direct-message draft with a cover.** The cover stays at the top of the draft,
  and the large avatar, the name and **View cat profile** sit directly above the
  composer, whose center stays at half the window height, level with the Catlas
  pill. In a short window the avatar first overlaps the cover's bottom edge, by at
  most 32px (40px when narrow), before it pushes the composer down. Other draft
  headers keep the stacked cover.
- **macOS menu-bar icon.** Catlas's mouth is cut out next to the eyes, so it shows
  the menu-bar colour like they do.
- **Windows and Linux tray icon.** Still the navy tile, now with the menu-bar
  silhouette in white on it: the head, thicker white whiskers, and the eyes and
  mouth cut out to the tile.
- **Windows and Linux window icon.** The title bar, and the taskbar button of an
  unpinned running window, show Catlas's colour face on a transparent background,
  cropped to fill the icon. Its cream whiskers are faint on a light title bar.
  Pinned taskbar and Start-menu entries use the app icon, and the app icons on
  every platform are unchanged from 0.7.5.
- **Runtime.** Keep the 0.7.5 pin, `8729cd6cb17ab52a034e2365baffcd82915a8af8`
  (package version 0.4.0), on every OS and in the complete source archive.
- **Apps.** Reuse Usage 0.5.1, SHA-256
  `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.**
  - The manual `desktop-release.yml` dispatch uses `tag=v0.7.6`, the full Runtime
    SHA above and `unsigned=false`; the workflow creates the preview tag.
  - Expected trust profile: macOS signed + notarized, Windows unsigned (no
    certificate), Linux n/a.
  - Standard-profile 0.7.5 installs keep their update path: macOS uses the same
    Developer ID team, Windows stays unsigned to unsigned, and Linux uses the
    `.deb` update path. No installed upgrade is exercised.
- **Validation.**
  - Both changes ran their own full PR CI.
  - The draft layout was previewed in an installed Desktop 0.7.5 renderer over CDP
    with the CSS injected.
  - For the icons, the icon generator and Desktop packaging tests ran locally, and
    the icons were checked in rendered previews only, not on a Windows or Linux
    desktop.
  - No packaged installer with these changes was checked on a desktop before the
    dispatch.
  - Publication results: the [`v0.7.6` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.6)
    and its workflow run.

## 2026-10-02 — Desktop 0.7.5 standard preview

Desktop **0.7.5** is the owner-requested standard-profile preview. The window now
sizes itself from the screen and reopens where you left it, an open Artifact Canvas
gets more room, and the Catlas pill and macOS menu-bar icon read better. This is a
compatible patch with no public API, configuration or stored-format change to
existing data and no migration.

- **Window size and placement.**
  - The main window reopens with its last normal size, position and maximized
    state. These are saved in `<CATS_DESKTOP_DIR>/window-state.json` (version 1),
    a new file; without it, or when the saved display is gone, the default applies.
  - The default is 85% of the primary screen's work area, centered, between
    1280×800 and 1680×1050. Screens below 1280×800 open maximized.
  - The smallest drag size drops from 960×700 to 960×600.
- **Artifact Canvas.** Opening a canvas collapses an expanded product sidebar to its
  rail, and closing it expands the sidebar again. The saved sidebar preference is
  not changed, and a sidebar you collapsed yourself stays collapsed.
- **New-chat composer.** A new chat's composer sits at half the window height, level
  with the floating Catlas pill. The +Group toolbar is back to 28px high.
- **Catlas pill.** The avatar fills its round pill instead of showing as a narrow
  navy bar, and the face is slightly larger.
- **macOS menu-bar icon.** The template is 20pt (40px @2x) instead of 16pt and
  follows Catlas's head, eyes and whiskers, with thicker whiskers. The Windows and
  Linux tray icons and the app icons on every platform are unchanged from 0.7.4.
- **Runtime.** Keep the 0.7.4 pin, `8729cd6cb17ab52a034e2365baffcd82915a8af8`
  (package version 0.4.0), on every OS and in the complete source archive.
- **Apps.** Reuse Usage 0.5.1, SHA-256
  `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.**
  - The manual `desktop-release.yml` dispatch uses `tag=v0.7.5`, the full Runtime
    SHA above and `unsigned=false`; the workflow creates the preview tag.
  - Expected trust profile: macOS signed + notarized, Windows unsigned (no
    certificate), Linux n/a.
  - Standard-profile 0.7.4 installs keep their update path: macOS uses the same
    Developer ID team, Windows stays unsigned to unsigned, and Linux uses the
    `.deb` update path. No installed upgrade is exercised.
- **Validation.**
  - Window placement, the canvas sidebar and the composer changes ran their own
    full PR CI.
  - For the icons and the Catlas pill, the icon generator, Desktop packaging and
    Catlas sidecar tests ran locally, and the pill fix was previewed in an
    installed Desktop renderer over CDP.
  - No packaged installer with these changes was checked on a desktop before the
    dispatch.
  - Publication results: the [`v0.7.5` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.5)
    and its workflow run.

## 2026-10-01 — Desktop 0.7.4 standard preview

Desktop **0.7.4** is the owner-requested standard-profile preview. When a catalog
update removes a saved model, option value (such as an effort) or mode, Cats marks
it and leaves the choice to the user instead of quietly substituting one. Choices
that are still offered keep starting automatically, as in 0.7.3. This is a
compatible patch with no public API, configuration or stored-format change and no
migration; the marks are derived from the current catalog when shown.

- **Default chats.** The composer chip keeps the saved label and shows a red mark
  that says what is gone. Clicking it opens the model panel. That panel lists the
  removed choice as "no longer offered" and saves only when you pick.
- **Cats and Catlas.**
  - A red mark appears at the bottom-left of the cat's avatar in the sidebar, the
    Settings cat list and the chat header, and on Catlas's pill.
  - Clicking a marked avatar opens that cat's model field in Settings (Catlas:
    Settings > Assistants).
  - Picking a model there also fixes the cat's chats that ran the gone choice.
    When the cat's own choice is still offered, opening it from the mark fixes
    those chats with it. Chats that chose another model keep it.
- **Failed starts.** When a chat cannot start because its saved choice is gone, the
  message names the missing choice and no longer shows the internal rejection
  prefix.
- **Pickers and reconciliation.** Settings, side panels and Code relay pickers no
  longer turn a removed model into a custom model string or replace a removed option
  without asking.
- **Not covered.** Group-chat composer chips and assistant presets show no mark yet.
  See [SPEC-013](specs/SPEC-013-provider-catalog-consumption-and-ui-seam.md) for
  these and the other known limits.
- **Runtime.** Keep the 0.7.3 pin, `8729cd6cb17ab52a034e2365baffcd82915a8af8`
  (package version 0.4.0), on every OS and in the complete source archive.
- **Apps.** Reuse Usage 0.5.1, SHA-256
  `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.**
  - The manual `desktop-release.yml` dispatch uses `tag=v0.7.4`, the full Runtime
    SHA above and `unsigned=false`; the workflow creates the preview tag.
  - Trust profile: macOS signed + notarized, Windows unsigned (no certificate),
    Linux n/a.
  - Standard-profile 0.7.3 installs keep their update path: macOS uses the same
    Developer ID team, Windows stays unsigned to unsigned, and Linux uses the
    `.deb` update path. No installed upgrade is exercised.
- **Validation.**
  - The full local Node suite ran because the change spans shared contracts and
    many surfaces. Failures needed only the desktop host build, plus two
    environment cases on this Windows machine: Unix scripts resolving `bash` to WSL
    and a `tar` drive-letter path.
  - Also run: the four TypeScript projects (the mobile one lacked dependencies),
    the catalog boundary, docs-boundary and test-collection checks, and a check
    that every choice in the frozen catalog fixture classifies as current.
  - No live Desktop screen check was made.
  - Publication results: the [`v0.7.4` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.4)
    and its workflow run.

## 2026-10-01 — Desktop 0.7.3 standard preview

Desktop **0.7.3** is the owner-requested standard-profile preview. It fixes saved model selections that Desktop 0.7.2's refreshed Runtime catalog
rejected. Chats, cats and Catlas failed to start with `Catalog changed; choose the
model again from the current catalog.` Saved selections record the catalog revision
they were chosen under, so 0.7.2's "no persisted-data contract change" did not hold
for them, even when the saved model and effort were unchanged. This is a compatible
patch with no public API, configuration or stored-format change and no migration.
A re-stamped selection is written back when its chat's next session starts.

- **Saved selections.**
  - A saved selection whose model, option values and preset are still offered now
    starts under the current catalog with no user action. This covers chats, cats,
    Code relay, Work collaboration and Catlas.
  - Only a removed model, option value or preset still fails. The message now names
    the missing choice.
  - A catalog update no longer closes and restarts a live chat session.
  - A new chat's saved default whose model was removed starts from the provider's
    default model and options.
  - Attention marks for existing conversations, cats and Catlas are planned
    separately ([SPEC-013 follow-up](specs/SPEC-013-provider-catalog-consumption-and-ui-seam.md#follow-up-saved-selections-after-a-catalog-update-2026-10-01)).
- **Runtime.** Keep 0.7.2's pin, `8729cd6cb17ab52a034e2365baffcd82915a8af8` (package
  version 0.4.0), on every OS and in the complete source archive. Runtime's later
  main commit changes only documentation.
- **Apps.** Reuse Usage 0.5.1, SHA-256
  `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.**
  - The manual `desktop-release.yml` dispatch uses `tag=v0.7.3`, the full Runtime SHA
    above and `unsigned=false`; the workflow creates the preview tag.
  - Trust profile: macOS signed + notarized, Windows unsigned (no certificate),
    Linux n/a.
  - Standard-profile 0.7.2 installs keep their update path: macOS uses the same
    Developer ID team, Windows stays unsigned to unsigned, and Linux uses the `.deb`
    update path. No installed upgrade is exercised.
- **Validation.**
  - Local checks before merge:
    - 120 focused Node tests: client recovery, selection classification and routing;
    - 98 bundled reconcile and picker tests;
    - the server, desktop, renderer and test TypeScript projects;
    - the catalog boundary, test-collection and docs-boundary checks.
  - Not run locally: the mobile typecheck, because the worktree had no mobile
    dependencies. Full PR CI and the Desktop workflow gates cover the rest.
  - Publication results: the [`v0.7.3` GitHub Release](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.3)
    and its [workflow run](https://github.com/cats-inc/cats-platform/actions/runs/36800526570).

## 2026-10-01 — Desktop 0.7.2 standard preview (published)

Desktop **0.7.2** was published on 2026-10-01 (Taipei) as the owner-requested
[standard-profile preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.2)
from `4fa55d9781950fc87c10d97a12367f1b0c13cc41` ([preparation PR #226](https://github.com/cats-inc/cats-platform/pull/226)).
The Platform source differs from Desktop 0.7.1 only by release documentation and
the shared manifest/lockfile version. This is a compatible patch with no public
API, configuration or persisted-data contract change and no migration.

- **Runtime.** Pin `8729cd6cb17ab52a034e2365baffcd82915a8af8` (package version
  remains 0.4.0) on every OS and in the complete source archive. Since 0.7.1's
  `6dd398f9`, the Claude CLI catalog adds Sonnet 5.5 and the Codex CLI catalog adds
  GPT-6.1-Sol as its model default, with Low reasoning. All previous model IDs
  remain available; existing session bindings retain their recorded arguments.
  Claude's `sonnet` alias now follows Sonnet 5.5, with Sonnet 5 kept as an explicit
  model ID. Ultracode moves out of the upstream effort picker into a separate
  toggle, so the catalog no longer offers it as an effort; the CLI still accepts
  the old argument as a legacy alias of xhigh. Picker observations and validation
  are recorded in Runtime.
- **Apps.** Reuse Usage 0.5.1, SHA-256
  `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`.
  Its host/SDK requirements and the knowledge bundles' `0.7.x` ranges remain
  compatible. No App, Runtime npm, Platform npm or cats-one publication is selected.
- **Signing and updates.** The manual `desktop-release.yml` dispatch used
  `tag=v0.7.2`, the full Runtime SHA above and `unsigned=false`; the workflow
  created the preview tag. Verified trust: macOS signed + notarized, Windows unsigned (no certificate),
  Linux n/a. Standard-profile 0.7.1 installs retain their update path: macOS uses
  the same Developer ID team, Windows stays unsigned to unsigned, and Linux uses
  the `.deb` update path. Installed upgrades are not exercised by this version bump.
- **Validation.** The `v0.7.2` version identity guard and all 12 release-version
  tests passed locally (Node test isolation disabled for the sandbox). Full
  [candidate CI](https://github.com/cats-inc/cats-platform/actions/runs/36789839354)
  passed 5,490 tests with 59 skipped and zero failures; the final documentation
  refinement reused that exact code fingerprint in the passing required CI.
  All eight [Desktop workflow jobs](https://github.com/cats-inc/cats-platform/actions/runs/36790847442)
  succeeded, including packaged Platform startup, offline App activation, source
  receipts and release-asset validation. The published prerelease has 14 assets.
- **Public downloads.** Every asset covered by `SHA256SUMS` matches its SHA-256
  and public size. All three update metadata files name real assets with matching
  size and SHA-512. The downloaded source ZIP passes the complete-source verifier
  for Platform `4fa55d97`, Runtime `8729cd6c`, cats-apps `1c67c428` and Usage 0.5.1.
  The Linux `.deb` carries Platform 0.7.2 and the matching source descriptor;
  its Runtime catalog has digest
  `bbfb0c764dd04457859f51bd5bc34c11e089ef5a45d2cc986e16a4f310e79f9c`, eight Codex
  CLI models and `gpt-6.1-sol` as the default.
- **Platform trust evidence.** macOS uses Developer ID team `97JBZ3MFX5`, with
  successful notarization, stapled-ticket validation and `Notarized Developer ID`
  Gatekeeper assessment. The downloaded Windows installer reports `NotSigned`,
  matching the standard profile's absent Windows certificate. Linux signing is n/a.
  No installed 0.7.1 to 0.7.2 upgrade or provider inference call was exercised.

## 2026-09-30 — Desktop 0.7.1 standard preview (published)

Desktop **0.7.1** was published on 2026-09-30 (Taipei) as a
[standard-profile preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.1)
from `8fc4d9dae28282e9f19534efdd30c89c6b247a86`, the source after Platform 0.7.0
(`6d53fb56`). `0.7.1 preview · standard · macOS signed + notarized / Windows unsigned (no certificate) / Linux n/a`.
The owner authorized this Desktop preview only:
Platform npm is not published at this version, so npm `latest` stays 0.7.0, and
Runtime, cats-one and Apps are not released. It is a **patch**. Every change since
0.7.0 is compatible. There are no public API, configuration or persisted-data
contract breaks, and no migration.

- **Runtime.** Desktop bundles Runtime main at `6dd398f9` (Runtime 0.4.0 plus #140,
  #142 and #143). These add:
  - `continuity.sessionMcpServers` in provider reads;
  - a message-stream heartbeat, so long silent Codex work no longer hits
    Platform's 120 s idle timeout;
  - session MCP delivery for GitHub Copilot CLI.
  Runtime npm is not published.
- **Code previews** (PLAN-116). Cats can start a project's dev server with
  `start_dev_preview`: Vite directly, or other scripts through npm with framework
  port adapters.
  - This needs Settings > Code "Cats may run preview servers", which is **off by
    default** (opt-in), and a session that can already run shell commands.
  - The canvas gains a controls row for dev servers: status, Stop, Restart, Logs
    and Open in browser.
  - A static preview whose lease was lost, for example after a Platform restart,
    restarts on the same artifact.
  - A conversation's previews stop when its sessions end, and the next start
    cleans up dev servers a crash left behind.
  - Markdown files open in a sanitized viewer.
  - Code/Markdown files served by a preview lease now load in the canvas.
- **Apps** (PLAN-115 P1). Stopping an App component ends the processes it
  started. Components run as their own process group on POSIX, detached Windows
  remnants are cleaned up, and the next start sweeps trees a crash left behind.
- **Session MCP** (PLAN-116 F5). App and plugin servers can join a Cat session
  through one composition point. No consumer uses it yet.
- **New stored state:**
  - the preference `codePreviewServersEnabled`; an absent value reads as off;
  - `state/code-live-preview-processes.json`;
  - `apps/component-processes.json`.
  0.7.0 ignores all three, so moving back needs no conversion.
- **Unchanged:** the Usage 0.5.1 App pin, and the knowledge bundles'
  `platformRange: "0.7.x"`.
- **Publication evidence.**
  - All eight [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36675594193)
    jobs passed, and the prerelease has 14 assets.
  - `SHA256SUMS` verifies every downloaded asset. The three update metadata
    files name the uploaded files with matching sizes, and the Windows installer
    and Linux package match their updater SHA-512.
  - `Cats-v0.7.1-sources.json` records Platform `8fc4d9da`, Runtime `6dd398f9`,
    cats-apps `1c67c428` and Usage 0.5.1 (SHA-256 `8189edbf…`).
  - The Linux package carries Platform 0.7.1, with the dev-preview tools and the
    shared process-tree module. It also carries Runtime at `6dd398f9` (package
    version still 0.4.0), with the stream heartbeat and Copilot session MCP
    delivery.
  - The macOS log shows the Developer ID Application signature (team
    `97JBZ3MFX5`), successful notarization and a `Notarized Developer ID`
    Gatekeeper assessment. The Windows installer is unsigned, because no
    certificate is configured.
  - Standard-profile 0.7.0 installs should self-update on every OS: macOS stays
    signed with the same team, Windows unsigned to unsigned, and Linux verifies
    no signature.
  - No provider calls were made.
- **Not verified here.** An installed 0.7.0 → 0.7.1 upgrade on each OS. The Code
  preview acceptance (PLAN-116 M2/M3) ran in isolated instances on Windows, and
  the App process-tree tests ran on Windows locally and on Linux in CI.
- **Merged PRs:**
  - features: #213, #216, #217, #218, #220 and #224;
  - release fix: #214;
  - documentation: #219 and #221–#223.

## 2026-09-30 — Platform 0.7.0 npm and Desktop standard preview (published)

Platform **0.7.0** was published to npm `latest` and as the Desktop 0.7.0
standard-profile preview on 2026-09-30 (Taipei); the owner authorized both together with Runtime 0.4.0,
Usage 0.5.1, Studio 0.2.1 and cats-one 0.4.0. It is a **minor** for two reasons:
Desktop bundles Runtime **0.4.0**, itself a minor because an API key no longer
implies binding every interface (Desktop is unaffected: the supervisor passes
`CATS_RUNTIME_HOST=127.0.0.1` explicitly), and main since 0.6.1 carries new
features, listed below, not only fixes. No persisted-data format changes or
migrations landed since 0.6.1; the only store change is a write-path fix (#193).

- **Bundled App selection.** Desktop pins Usage **0.5.1** (SHA-256
  `8189edbf1cce81ce4d712a0cf59f9d8ab4e23225add1cbb7e3b06030483ad467`), whose only
  change from 0.5.0 is the corrected publisher metadata. Studio 0.2.1 is published
  but stays outside the default bundle. Both declare `catsPlatform ^0.6.0`, which
  this host reads as a floor (ADR-128 below).
- **Bundled knowledge.** The Orchestrator and code-entry knowledge bundles move to
  `platformRange: "0.7.x"` as revision `2026-09-30.1`; their entries are unchanged. The
  loaders and Desktop staging reject a bundle whose range excludes the running Platform,
  so this is part of every Platform minor.
- **Excluded from this source.** The new Ask App (0.1.0) is not released. Platform
  [#211](https://github.com/cats-inc/cats-platform/pull/211) (Telegram: a Cat's own bot
  answers without a room note) merged before this version was finalized and is included.
- **Not verified here.** An installed 0.6.1 → 0.7.0 upgrade on each OS; only the
  hosted release gates and the packaged-startup check run for this preparation.
- **Also in this release** (merged PRs): companion Cats keep a daily rhythm, speak
  first when awake and send photos from their album (#186, #187, #189, #206), the
  owner's Telegram photos reach the Cat and the companion answers like it is on duty
  (#188, #208), the Artifact Canvas beside the Code conversation with static previews
  from supervisor-leased loopback origins, `show_in_canvas`, the Cats Code MCP
  endpoint and server, and the reopen-latest-preview control (#191, #195, #196, #198,
  #203, #207), session MCP servers carried through the runtime client (#190),
  complete Apps hosted behind shared Platform ingress (#194), @mentions of Cat names
  containing a space (#204), and the chat store no longer writing from an unlocked
  read (#193).

### Session deletion warnings

- Conversation deletion now asks for confirmation before calling Runtime. The
  destructive button says **Delete permanently**. English and Traditional Chinese
  dialogs explain that linked Runtime data and provider-side native transcripts
  are permanently erased without a backup or recovery, naming known CLI providers.
  Providers without native transcripts get the generic Runtime-data warning.
- Direct-lane Clear, parallel-chat deletion and Cat deletion include the same
  warning. Active lease providers take precedence over a Cat's current default;
  when session metadata is unavailable the warning covers any provider transcript.
- Mobile's revealed Delete action also opens a native confirmation alert before
  sending DELETE, using the same localized irreversible-transcript warning.
- Compatible with existing installs: deletion behavior and persisted formats are
  unchanged; this adds truthful confirmation. No version bump or publication.

### Distribution hygiene

- **App compatibility is decided by the App SDK version alone (ADR-128).** An App's
  `compatibility.catsPlatform` is now read as a minimum host version: the host accepts any
  Platform at or above the floor of the declared range, across minors. `compatibility.appSdk`
  remains the range the host's `APP_SDK_VERSION` must satisfy. Published Apps therefore no
  longer need a re-release when Platform bumps its minor; Usage 0.5.0 and Studio 0.2.0
  (declared `^0.6.0`) stay installable on 0.7 and later. The change is strictly more
  permissive; every previously accepted App is still accepted. Platform changes visible
  to Apps must move `APP_SDK_VERSION` from now on.
- **Renderer dependency notices ship with npm and Desktop.** Vite records the
  packages actually included in both renderer entries (including extracted CSS),
  preserves their original license and notice texts beside the renderer output,
  and hashes the resulting notice and all output files. Missing upstream license
  text fails the build; missing, changed or unlisted renderer resources fail
  Desktop staging before replacing an existing stage and fail the installed-resource
  gate. Existing installs and persisted data are unchanged; the next build adds
  these files without a new compatibility boundary. No version bump or release
  is part of this change.
- **Reset Platform data removes the data it promises.** Reset now removes rotating
  and migration backups, canonical and companion memory, local knowledge, evidence
  logs, Telegram/LINE and work-delivery state, schedules, Platform-owned attachments
  and runtime-history caches from an explicit ownership list. It clears live store
  caches and polling bindings, closes authenticated event streams, pauses background
  producers, and refuses to reset during active work. A bounded reset journal retains
  attachment/evidence cleanup targets across interrupted erasure and restart.
  The shared local/public ingress guard also revokes Code MCP grants, stops Code
  previews and clears their leases/logs and pending canvas intents. Failed preview
  cleanup remains retryable instead of silently forgetting a running server.
  Missing files are harmless; cleanup failures are reported for retry rather than
  reported as success. Both UI locales list what remains: host preferences/configuration,
  installed Apps/plugins and their data, Desktop/Runtime data, provider CLI logins
  and native transcripts, and external workspace files. The button is now labelled
  **Erase Platform data** to make that boundary clear.
  For existing installs this fixes incomplete erasure after an explicit reset;
  ordinary startup and persisted formats do not change. No migration, version bump
  or publication is included. Fresh empty stores may be created by subsequent use.
- **New app icon.** The Desktop icon is now a front-facing orange tabby on a deep-navy
  rounded tile, replacing the light-on-dark cat silhouette in a circle. It applies to the
  Windows installer and taskbar, the macOS Dock (`.icns` now follows Apple's icon grid
  inset), Linux desktop entries, the colour tray icon, the macOS menu-bar template (a
  silhouette with whiskers and knocked-out eyes, generated from its own SVG), the
  renderer favicon and the Catlas guide-cat avatar. Existing installs pick it up with the
  next update; no data or settings change.
- **.NET runtime notices ship with the Windows voice helper.** Packaging now copies the
  self-contained .NET runtime pack's `LICENSE.TXT` and `THIRD-PARTY-NOTICES.TXT`, resolved
  from the exact version in the published `deps.json`, into `native/windows-stt/licenses/`
  together with an index naming the Windows SDK .NET projection assemblies and their
  license terms. Staging fails when the NuGet runtime pack texts are missing, and the
  installed-resource gate verifies them whenever the helper binary is present. The Vite
  renderer bundle notices are now covered by the separate renderer gate above.
- **README states provider responsibility and data handling.** The README now says that
  each provider's terms govern what a user's plan allows, and describes where Platform and
  Desktop state live, what leaves the machine, and that deletions are permanent.
- Documentation and test fixtures no longer carry the maintainer's private machine
  addresses, home paths or unpublished project names. No behavior change.
- **Release assets carry checksums and build provenance.** The Desktop release
  workflow now uploads `SHA256SUMS` covering every asset and records a Sigstore
  build-provenance attestation for each file, verifiable with
  `gh attestation verify <file> --repo cats-inc/cats-platform`. This covers the
  unsigned Windows installer and the Linux `.deb` as well as the signed macOS
  builds. Installed apps and the updater are unchanged.

- **Release plan.** The owner authorized Platform npm 0.7.0 (`latest`) and a Desktop 0.7.0
  standard preview (`unsigned=false`) together with Runtime 0.4.0, Usage 0.5.1, Studio 0.2.1
  and cats-one 0.4.0. Both Platform releases were first dispatched from a temporary
  `release/0.7.0` branch at `6d53fb568988c1884cf37abb3eb030a0bcea7f8c`; the Desktop
  run was repeated from `main` at `2c637d54df014fd64f9a5be781e8d06640e059b3`, which
  differs only by the workflow fix below, so the packaged sources are the same. The
  branch was deleted afterwards and tag `v0.7.0` keeps the commit.

npm **0.7.0** was published to `latest` from `6d53fb56`. The
[npm publish workflow](https://github.com/cats-inc/cats-platform/actions/runs/36612412794)
test gate passed 5,446 of 5,505 tests with 59 skipped and no failures; the tarball has
3,816 files and a Sigstore provenance statement
([transparency log 3004093939](https://search.sigstore.dev/?logIndex=3004093939)). The
registry document lagged the successful publish by several minutes; no repeat
publication was made. cats-one 0.4.0 (`^0.7.0`, Runtime `^0.4.0`) followed: a fresh-cache
`npx --yes cats-one@latest --platform-only --help` resolved cats-one 0.4.0, Platform 0.7.0
and Runtime 0.4.0.

The first Desktop run
([36612417820](https://github.com/cats-inc/cats-platform/actions/runs/36612417820)) built,
validated and drafted every asset, then failed in the new publish job: the `SHA256SUMS`
redirection created the file before `find` listed the directory, so the list hashed its
own empty file and the self-check failed. Nothing was published or uploaded by that job.
[#214](https://github.com/cats-inc/cats-platform/pull/214) excludes the file by name and
the workflow was re-dispatched against the same draft.

The [Desktop 0.7.0 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.7.0)
was published at 2026-09-30 02:58 Taipei by the repeated run
([36614546433](https://github.com/cats-inc/cats-platform/actions/runs/36614546433)); all
eight jobs passed, including packaged Platform startup and the license gates
(`catsLicenses`, `rendererNotices` on every OS; `runtimeBundledNotices` and
`nativeWindowsNotices` on Windows, where the Runtime ships as a bundle and the voice
helper carries the .NET 8.0.31 runtime notices). Tag `v0.7.0` points at `6d53fb56`,
where the draft was created; the source manifest and the attestation record Platform
`2c637d54`, Runtime `2f167ad5` and cats-apps `1c67c428` with Usage 0.5.1
`payloadVerified`. `SHA256SUMS` covers all thirteen assets and its own self-check passed;
the downloaded Windows installer, Linux package, update metadata and source manifest
match it, and `gh attestation verify --repo cats-inc/cats-platform` succeeds for the
installer and for `SHA256SUMS` (builder `refs/heads/main@2c637d54`, run 36614546433). The
installer's SHA-512 equals `latest.yml`; `latest-mac.yml` and `latest-linux-arm64.yml`
name uploaded assets with matching sizes. Windows metadata reads company `sammykenny2`,
product `Cats`, version 0.7.0, and the file is unsigned as expected.

`0.7.0 preview · standard · macOS signed + notarized / Windows unsigned (no certificate) / Linux n/a`.
The macOS log shows Developer ID team `97JBZ3MFX5`, successful notarization, a valid
stapled ticket and a `Notarized Developer ID` Gatekeeper assessment. An installed
0.6.1 → 0.7.0 upgrade was not exercised on any OS. No provider calls were made. The
superseded 0.6.1 preview release was deleted afterwards at the owner's request; the
`v0.6.1` tag remains because the tag ruleset forbids deleting release tags.

## 2026-09-29 — Platform 0.6.1 npm and Desktop standard preview (published)

- **Companion memory in each Cat turn (#174).** A bounded excerpt of the stored companion
  session reaches every provider's per-turn Cat prompt: up to 8 active memory records and 6
  owner notes, each clipped to 280 characters. Expression guidance applies only to Cats
  with the companion role.
- **Companion profile posts (#179).** Companion Cats can publish profile posts, and the
  owner can remove them.
- **Cat profile wake and sleep (#180).** The buttons on `/entities/cats/:catId` now activate
  and deactivate the Cat's direct lane through the same channel routes as Chat.
- **Companion migration backup (#178).** 0.6.0 treated anything already at
  `<state>.pre-companion-role.bak`, including a directory, as the kept backup and migrated
  without one. Only a regular file now counts; otherwise the migration reports
  `companion_role_migration_failed` and retries on a later read. Found by the isolated
  0.5.8 → 0.6.0 profile upgrade acceptance below.
- **Distribution licenses and publisher (#176):**
  - Desktop host and sidecars now retain the Cats MIT licenses, including the
    warranty disclaimer. Runtime bundle dependencies ship their original license
    notices, generated from the actual bundle inputs and bound to that build by
    hashes. Missing or stale notices block staging and the installed-resource gate.
  - The new dependency-notice gate covers the Runtime bundle only. Third-party
    notices for the Platform server/renderer bundles and bundled .NET runtime are
    not yet included in this gate and remain distribution follow-up work.
  - The publisher is the individual maintainer `sammykenny2`. Cats / Cats Inc. remains
    the software brand; Windows metadata no longer represents it as the developer's
    company. Product name, appId, signing configuration and data paths are unchanged.
- **Runtime.** Desktop pins Runtime 0.3.4 at `af7b0b3a825f866fd5016ed22c3e2d342208b54e`, which
  produces the Runtime bundle license notices, omits URL queries from access logs and
  removes session compaction archives during permanent deletion, retaining the session if
  final file removal fails.
- **Compatibility.** A compatible patch: no new stored-data change beyond 0.6.0's companion
  migration. Usage 0.5.0 (bundled), Studio 0.2.0, the bundled knowledge and the SDK example
  all accept 0.6.x. cats-one 0.3.0 follows with a `^0.6.0` Platform range.
- **Upgrade evidence (0.6.0, isolated temporary profiles).** A profile written by npm
  0.5.8's own model code, with a Cat on the `'companion'` skill profile, restarts cleanly on
  0.5.8 and then migrates on 0.6.0: the Cat gains the companion role, the dedicated backup
  equals the original bytes, other Cats and the Cat count are unchanged, and a repeat
  startup leaves the backup untouched. With a write-denied state directory, 0.6.0 started on
  in-memory defaults and left the file intact; after access was restored it migrated with
  a correct backup. The occupied-backup-path case failed on 0.6.0 and is fixed here.
- **Windows self-update.** The owner's installed Desktop updated itself to 0.6.0 through
  electron-updater; the downloaded installer's SHA-512 matches `latest.yml` and Platform
  0.6.0 reached ready on the existing profile, which needed no companion migration. macOS
  and Linux self-update were not exercised.
- **Release plan.** The owner authorized Platform npm 0.6.1 (`latest`) and a Desktop 0.6.1
  standard preview (`unsigned=false`). Both were dispatched from a temporary `release/0.6.1`
  branch at `db445ee645b9f444e267970b13895329de71e956` so they share source; the branch was
  deleted afterwards and tag `v0.6.1` keeps the commit.
- **Upgrade evidence (0.6.1).** Repeated on npm 0.6.1 with the same isolated harness: a
  0.5.8-written profile migrates with a backup equal to its original bytes, a repeat start
  leaves it untouched, a directory at the backup path now leaves the stored legacy value
  intact and reports `companion_role_migration_failed`, clearing it lets the next start
  migrate with a backup, and a write-denied state directory leaves the file intact until
  access returns.

npm **0.6.1** was published to `latest`. The
[npm publish workflow](https://github.com/cats-inc/cats-platform/actions/runs/36520443917)
test gate passed 5,318 tests with 59 skipped and no failures; the tarball has 3,674 files.
cats-one 0.3.0 (`^0.6.0`) followed: a fresh-cache `npx --yes cats-one@latest --platform-only --help`
resolved cats-one 0.3.0, Platform 0.6.1 and Runtime 0.3.2.

The [Desktop 0.6.1 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.6.1)
was published at 2026-09-29 12:17 Taipei. All eight
[release jobs](https://github.com/cats-inc/cats-platform/actions/runs/36520446539) passed,
including packaged Platform startup and the new Cats license check (`catsLicenses: true`) on
Windows, macOS and Linux. The source manifest records Platform `db445ee6`, Runtime `af7b0b3a`
and cats-apps `2c077cbf` with Usage 0.5.0 `payloadVerified`; the source ZIP matches its
checksum file. All three update metadata files name uploaded assets with matching sizes, and
the downloaded Windows installer and Linux package match their GitHub SHA-256 digests and
updater SHA-512 values.

`0.6.1 preview · standard · macOS signed + notarized / Windows unsigned (no certificate) / Linux n/a`.
The macOS log shows Developer ID team `97JBZ3MFX5`, successful notarization, a valid stapled
ticket and a `Notarized Developer ID` Gatekeeper assessment. Self-update from 0.6.0 is expected
under the same profile; macOS and Linux self-update were not exercised. No provider calls
were made.

## 2026-09-29 — Platform 0.6.0 npm and Desktop standard preview (published)

- **Minor boundary.** A Cat's companion setting is now a Cat role instead of the
  `'companion'` `skillProfile` value ([ADR-124](decisions/124-model-companion-as-a-cat-role-not-a-skill-profile.md)).
  The API no longer accepts that value. On first start, existing chat state is migrated
  once: the original bytes are kept in `<state>.pre-companion-role.bak`, the converted
  snapshot is validated and atomically replaced, and a failed validation or backup
  leaves the file unchanged and reports `companion_role_migration_failed`.
- **App SDK entry.** npm consumers can import `@cats-inc/cats-platform/app-sdk`
  ([ADR-123](decisions/123-expose-app-sdk-contract-as-platform-npm-subpath.md)): manifest and
  browser SDK types, the installer's own `validateRendererAppPackage`, `decodeAppPackage`,
  `supportsVersion` and a cross-platform deterministic `encodeAppPackage`. `exports` allows
  only `.`, `./package.json` and `./app-sdk`; other deep package paths no longer resolve.
- **App packages.** The installer now accepts App files up to the documented 8 MiB. Earlier
  hosts rejected files above about 3 MiB with `Maximum call stack size exceeded`.
- **Bundled knowledge.** The Orchestrator and code-entry knowledge bundles move to
  `platformRange: "0.6.x"` as revision `2026-09-29.1`; their entries are unchanged. The
  loaders and Desktop staging reject a bundle whose range excludes the running Platform.
- **Model picker.** With a catalog that provides it, a small "i" beside the Model label names
  the catalog basis (channel or plan).
- **Desktop Apps.** Usage 0.4.0 declares `catsPlatform ^0.5.0` and cannot install on 0.6.0.
  Desktop 0.6.0 selects Usage 0.5.0, which only raises that range to `^0.6.0` and is built
  with the App SDK encoder; its renderer and permissions are unchanged. Studio 0.1.0 declares
  `^0.5.11`, so the 0.6.0 installer rejects it; a Studio release for 0.6.x is not included.
- **Usage 0.5.0 published.** [usage-v0.5.0](https://github.com/cats-inc/cats-apps/releases/tag/usage-v0.5.0)
  from cats-apps `2c077cbf9265ff0207292ca54754b3298fa28144`, SHA-256
  `66bbb0acbee92cf114a7836dccbfbad261e702caeb268007f12536c804b7c47d`, built with the npm
  0.6.0 App SDK. The downloaded archive, asset digest, lock and provenance agree; host 0.6.0
  with SDK 1.3.0 accepts it through the pinned lock. Its LICENSE and renderer payloads equal
  Usage 0.4.0. A local rebuild at that commit after `npm ci --ignore-scripts`, as the
  source bundle now does, reproduced the payload, bytes and source digest.
- **Release plan.** The owner authorized Platform npm 0.6.0 (`latest`), Usage 0.5.0 and a
  Desktop 0.6.0 standard preview (`unsigned=false`). Runtime is pinned to 0.3.4 at
  `ea45e95aba99ca5a4aec0532ef2db1db2bf512e3`, which provides the catalog basis. cats-one's
  `^0.5.1` range keeps `npx cats-one` on Platform 0.5.x until a separately authorized
  launcher release.
- **Source.** npm 0.6.0 and Desktop 0.6.0 share source. Desktop was dispatched from
  `release/0.6.0`: the npm source `170683c28097b1cf36242c08a4cfe67e33b45eb1` plus only the
  Usage 0.5.0 lock commit (`e999bde5f340d0969ed44622fcc798e3c5ddc265`, tag `v0.6.0`).
  #174 (companion memory in each Cat turn prompt) merged to main after the npm source and
  is not in 0.6.0.
- **Upgrade evidence.** `tests/companion-role.test.js` checks that the dedicated backup
  equals the original bytes, the main file is rewritten, a second read is stable, and the
  `.bak` recovery path migrates too. No installed
  0.5.x → 0.6.0 profile upgrade or self-update was exercised.

npm **0.6.0** was published to `latest` at 2026-09-29 09:17 Taipei from `170683c2`. The
[npm publish workflow](https://github.com/cats-inc/cats-platform/actions/runs/36506467329)
test gate passed 5,302 tests with 59 skipped and no failures; the tarball has 3,661 files
and integrity `sha512-JhETtdy7ichsfHDC0blY4FWp7JS5e3wpz87tmz3LgixUnu6p3XhYiJMhF1pgC8eivaRY/4/uu6O1UCnO2EH0Dw==`.
The downloaded registry tarball contains the `./app-sdk` targets and `packages/app-sdk`
format and encoder files, and its `exports` allow only `.`, `./package.json` and `./app-sdk`.
A fresh project installed it from npm, imported the entry, validated a package on host
0.6.0, reproduced the encoder golden hash, typechecked with NodeNext and Bundler resolution,
and got `ERR_PACKAGE_PATH_NOT_EXPORTED` for a deep path.

The [Desktop 0.6.0 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.6.0)
was published at 2026-09-29 09:52 Taipei. All eight
[release jobs](https://github.com/cats-inc/cats-platform/actions/runs/36509427774) passed,
including isolated packaged Platform startup (`platformStartup: true`) on Windows, macOS
and Linux. The source manifest records Platform `e999bde5`, Runtime `ea45e95a` and cats-apps
`2c077cbf` with Usage 0.5.0 `payloadVerified`, so the new `npm ci` App rebuild ran in CI.
The [complete source ZIP](https://github.com/cats-inc/cats-platform/releases/download/v0.6.0/Cats-v0.6.0-source.zip)
has SHA-256 `0203314858faeeed24c1760c5147b1f71f4fda5f76768049a65bd2d5980ce1e6`, matching its
checksum file. All three update metadata files name uploaded assets with matching sizes;
the downloaded Windows installer and Linux package match their GitHub SHA-256 digests and
updater SHA-512 values.

`0.6.0 preview · standard · macOS signed + notarized / Windows unsigned (no certificate) / Linux n/a`.
The macOS log shows Developer ID team `97JBZ3MFX5`, successful notarization, a valid stapled
ticket and a `Notarized Developer ID` Gatekeeper assessment. Self-update from 0.5.15 is
expected on each OS under the same standard profile but was not exercised. No provider calls
were made.

## 2026-09-29 — Desktop 0.5.15 standard preview (published)

- The 0.5.14 installed launcher could not start Platform because the sidecar
  omitted `fflate` 0.8.3, which the managed Plugin package reader imports at startup.
  Runtime started normally. Source-build and offline App checks did not execute
  the actual packaged server, so they failed to catch this dependency omission.
- Sidecar staging now includes `fflate` for split and bundle layouts. Every OS's
  release check must start its packaged Platform from an isolated copy, verify
  child-owned readiness and HTTP health, and record the result in the publish gate.
  Ancestor dependency directories and hung shutdowns are covered by regression tests.
- Local recovery added only the missing locked dependency to the installed 0.5.14;
  after Retry, the user confirmed normal entry and the host recorded Platform ready.
  This was a local repair, not a replacement of published 0.5.14 assets or an update
  to another released version. No user profile reset or test conversations were used.
- Validation: 71 focused checks and independent review passed. A fresh unpublished
  Windows NSIS build includes fflate; its unpacked resources passed offline Usage
  activation and isolated Platform startup under native Node and packaged Electron.
- The owner authorized a 0.5.15 standard preview (`unsigned=false`). Runtime remains
  0.3.4 at `7c1b80c21ebe7031ec2c8f61677277bb781ec8fd`; Usage remains the exact 0.4.0
  artifact. This compatible packaging patch changes no stored-data contract and
  publishes no Runtime, App or npm version.
- Verified trust: macOS signed and notarized with Developer ID team `97JBZ3MFX5`,
  Windows unsigned because no certificate is configured, Linux n/a. No installed
  0.5.15 upgrade or self-update acceptance was performed; the owner's confirmed
  local recovery remains the repaired 0.5.14 installation.

Published at 2026-09-29 06:06 Taipei from Platform
`f84c7dfb50c23dd93467d5cf24918a9c435bb383`.
[Full source CI](https://github.com/cats-inc/cats-platform/actions/runs/36488571818)
passed (5,255 passed, 59 skipped, zero failures), after correcting a stale
Orchestrator distribution test fixture exposed by the first CI run. All eight
[release jobs](https://github.com/cats-inc/cats-platform/actions/runs/36489451173)
passed, including actual isolated packaged Platform startup and offline Usage
activation on Windows, macOS and Linux. All three receipts match the source manifest.

The [published preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.15)
includes the [complete source ZIP](https://github.com/cats-inc/cats-platform/releases/download/v0.5.15/Cats-v0.5.15-source.zip).
Its 12,936,231 bytes have SHA-256
`870ab043a1d367cbb956fdad40ae9500e664a2acb7159f05c6f237244f3523e2`.
Unauthenticated public downloads match the published asset digests and draft
downloads; all 4,225 archived files match the exact committed-source preflight
payload (3,100 Platform, 1,053 Runtime and 70 Apps files, plus two archive documents).
This verifies source integrity and includes the new startup verifier. A fresh
extracted-source clean build was not repeated for 0.5.15; the 0.5.14 acceptance below
records that separate check.

## 2026-09-29 — Desktop 0.5.14 standard preview (published)

- Adds a complete first-party source ZIP, SHA-256 checksum and source manifest to
  Desktop releases, linked at the top of the release notes. GitHub's automatic
  source downloads continue to contain Platform only.
- Resolves Runtime once for all three OS builds and the source bundle. The archive
  includes exact Platform/Runtime trees and the selected Usage producer revision,
  validated against Usage 0.4.0's existing published bytes and rebuilt payload.
- Publication is gated on source integrity and source identities read from all
  three packaged hosts. Source archives cannot be selected as updater ZIPs.
- Compatible patch: no persisted data migration, new App selection or Runtime/npm/
  launcher publication. Managed Plugin experiments remain opt-in and unbundled.
- Standard profile (`unsigned=false`): macOS signed and notarized with Developer ID
  team `97JBZ3MFX5`, Windows unsigned because no certificate is configured, Linux n/a.
  This source-package acceptance did not install Desktop or exercise self-update.

Published at 2026-09-29 05:09 Taipei from Platform
`ddfa30fb40ddf1ac0c5be4fd1c6640b46b7ef49c`, with Runtime 0.3.4 at
`7c1b80c21ebe7031ec2c8f61677277bb781ec8fd` and Usage 0.4.0 producer sources at
`cb48b229295d5cb4bb6f3009fbe0b9e81afe1b63`.
[Full source CI](https://github.com/cats-inc/cats-platform/actions/runs/36482494829)
passed (5,254 passed, 59 skipped, zero failures), and all eight jobs in the
[standard-preview workflow](https://github.com/cats-inc/cats-platform/actions/runs/36483520103)
succeeded, including the three packaged source receipts and source publication gate.

The [published preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.14)
links the [complete source ZIP](https://github.com/cats-inc/cats-platform/releases/download/v0.5.14/Cats-v0.5.14-source.zip)
and [source manifest](https://github.com/cats-inc/cats-platform/releases/download/v0.5.14/Cats-v0.5.14-sources.json).
The 12,928,754-byte ZIP contains 3,098 Platform, 1,053 Runtime and 70 Apps files,
plus the manifest and build instructions. Its SHA-256 is
`a066869e4b68fe408a6aeb20d3f23fd80579c2f42197bef985404aabb437a445`.
Unauthenticated public downloads match both the release asset digests and the
archive used for a clean Windows/Node 24.21.0 build: Runtime `npm ci` + `npm run build`,
Platform `npm ci` + `npm rebuild electron` + `npm run build:no-mobile`, and the
included Usage producer build all passed. Usage's decoded payload and source digest
match its published artifact; all 4,223 archived files remained unchanged after
building. No local checkout, Git metadata or pre-existing dependency directory was
used by those extracted-source builds.

## 2026-09-28 — Desktop 0.5.13 standard preview (published)

- Packages all Platform changes through `b0c503bb877b20c341d3ba3f04c0eb4d44248dd6`,
  including App SDK 1.3 image operations and recovery of retained Grok images after
  a home-relative session-path collection failure.
- Pins Runtime 0.3.4 source to `9a35b7f4db77ed82715b229fb629f84f0115bfc5` on every OS.
  This includes the other delivery tracks' native-session path matching, provider-reported
  served models/run logs, Copilot discovered-session model fields and Kiro v1 engine fix,
  alongside bounded image generation and source-path recovery.
- Compatible Desktop patch; no persisted schema conversion or profile reset. Runtime,
  Platform npm, launcher and App publication are not part of this release.
- Uses the standard preview signing profile (`unsigned=false`). Verified trust:
  macOS signed + notarized (Developer ID team `97JBZ3MFX5`), Windows unsigned:
  no certificate, Linux n/a. The standard-preview 0.5.10 update path preserves
  macOS signed to signed with the same team, Windows unsigned to unsigned and Linux
  signature-independent updates. No new installed-upgrade acceptance was performed.
- The published bundle retains the exact Usage 0.4.0 archive. Studio 0.1.0 was selected
  only by the preceding local installer, and is not in the published default App lock.
  App/SDK/market architecture and Studio distribution policy are deferred to the next
  discussion; this release changes no App selection or installation policy.

Published from Platform `d44e680800e2ba4c787f9c3182be5c7ca50e96ac` at
2026-09-28 13:37 Taipei. Platform/Runtime source CI and the exact
[candidate CI](https://github.com/cats-inc/cats-platform/actions/runs/36381628091)
passed. All seven [Desktop jobs](https://github.com/cats-inc/cats-platform/actions/runs/36382253778)
passed and [the prerelease](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.13)
contains ten assets. All three build logs confirm the fixed Runtime SHA; macOS notarization,
stapled-ticket validation and Gatekeeper assessment passed. Update metadata names/sizes
match the published assets. Downloaded Windows and Linux packages match their GitHub
SHA-256 and updater SHA-512 values. Linux package inspection confirms SDK 1.3.0, Runtime
0.3.4 with Kiro v1, reported-model run logs and image recovery, and the exact Usage pin.
No new provider generation was performed.

## 2026-09-28 — Local Desktop 0.5.12 / Studio image collection fix

- Resolves Grok's home-relative session directory before validating generated image paths.
- Studio can recover a prior `invalid_image_source` result from its existing validated
  image and matching session evidence. The original Runtime receipt is backed up; the
  existing Core task/run is retained. Recovery never submits another generation.
- Local installer update only. Studio 0.1.0, Usage 0.4.0 and SDK 1.3.0 remain unchanged.
  No persisted schema changes or public release are involved.

## 2026-09-28 — Local Desktop 0.5.11 / Studio slice

- Adds compatible App SDK 1.3 image jobs, cancellation, retained image preview and
  download through Runtime. Studio 0.1.0 is a separate Home App beside Usage 0.4.0.
- Local installer only; no public Desktop/App tag, release or npm publication.
  The canonical published App selection remains unchanged. The local selection
  pins the existing published Usage archive and the new Studio archive.
- Existing Core/profile formats are preserved. Studio adds Core task/run/artifact
  metadata and app-owned image files; no reset or migration is required.
- Native Grok only, one square image per explicit submission, no automatic retries.
  Editing/video and install/remove UX are deferred. Acceptance uses isolated
  fixtures and the earlier single live-image spike; no new paid Grok call was made.

See [PLAN-111](plans/PLAN-111-app-image-generation.md) for installation evidence.

## 2026-09-28 — Desktop 0.5.10 standard preview (published)

Desktop **0.5.10** was published on 2026-09-28 (Taipei) as a
[standard-profile preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.10)
from `c422d950302840d665778e8a5b45ff49bccb0c7d`; Platform npm is not published at this
version and npm `latest` stays 0.5.8. Every OS build bundles Runtime **0.3.4** at
`0804e238e1c9b6a29c3357301336400ea4e3ac64`, which stops Auggie and Kiro replies from
flashing an empty bubble below them, completes turns that end without a result, reads
Kiro 2.24's session store, runs Junie models by the setting IDs its `--model` accepts,
and reports a request Pi ends with an error as a failure with Pi's message. Platform's
model picker now selects a room's saved catalog entry when the saved model is that
entry's execution ID, such as Pi's `openai-codex/gpt-6-sol` running as `gpt-6-sol`; it
previously showed the first row, which then could not be picked. No public API,
configuration or persisted-data contract changes; no migration, launcher minimum or App
change is required; the Usage 0.4.0 pin is unchanged.

`0.5.10 preview · standard · macOS signed + notarized / Windows unsigned (no certificate) / Linux n/a`.
The macOS build log shows the Developer ID signature, successful notarization and a
`Notarized Developer ID` Gatekeeper assessment. Installs of 0.5.9 can self-update on
every OS: macOS stays signed to signed with the same team, Windows unsigned to unsigned
and Linux verifies no signature. The [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36361034630)
passed all seven jobs and published ten assets, and all three update metadata files
reference the uploaded assets with matching sizes. The downloaded Windows installer and
Linux package match their GitHub SHA-256 digests and updater SHA-512 values. The Linux
package contains Runtime 0.3.4 with the stream, turn-completion, Kiro store, stderr and
Pi error changes and the 15 Junie setting IDs, and its renderer bundle contains the
picker's entry-first selection. PR CI for both source changes passed before merge; no
installed upgrade was exercised.

## 2026-09-28 — Desktop 0.5.9 standard preview (published)

Desktop **0.5.9** was published on 2026-09-28 (Taipei) as a
[standard-profile preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.9)
from `177cc696c98d30783ddd5a510f153cc73479c8da`; Platform npm is not published at this
version and npm `latest` stays 0.5.8. Every OS build bundles Runtime **0.3.3** at
`d061e9b35bb527633d8448274b8fa6c13ffb8851`, which fixes Windows launches that cut
multi-line or quoted prompts short for Cline, Kilo, Cursor and Junie, stops Cursor
segments before a tool call from appearing twice, removes OpenCode's withdrawn Union
Alpha Free and logs each run's model and outcome. Platform stops copying a
participant's current lease onto every earlier session in a room's history, so each
session keeps the model and error it ran with. No public API, configuration or
persisted-data contract changes; no migration, launcher minimum or App change is
required; the Usage 0.4.0 pin is unchanged.

`0.5.9 preview · standard · macOS signed + notarized / Windows unsigned (no certificate) / Linux n/a`.
The macOS build log shows the Developer ID signature, successful notarization and a
`Notarized Developer ID` Gatekeeper assessment. Installs of 0.5.8 can self-update on
every OS: macOS stays signed to signed with the same team, Windows unsigned to unsigned
and Linux verifies no signature. The [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36355606476)
passed all seven jobs and published ten assets, and all three update metadata files
reference the uploaded assets with matching sizes. The downloaded Windows installer and
Linux package match their GitHub SHA-256 digests and updater SHA-512 values. The Linux
package contains Runtime 0.3.3 with the Cursor and Junie launchers, the node-shim,
Cursor-replay and run-log changes, the five-row OpenCode shortlist and the Platform
session-history fix. PR CI for both source changes passed before merge; no installed
upgrade was exercised.

## 2026-09-28 — Platform 0.5.8 npm and Desktop standard preview (published)

Platform **0.5.8** was published on 2026-09-28 (Taipei) to npm `latest` and as a
[Desktop standard preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.8),
from `072ba670dc8cb7459d7a1c245b88c3738759ac42`. Desktop bundles Runtime **0.3.2**
at `9fefd8e41512f200de6b7d4f1ed93fb7aa5e4dcb` on every OS. It includes ordinary-agent contribution and
diagnostic entry points, owner-reviewed knowledge adoption/deletion, and isolated
development/practice mechanisms described in PLAN-109. Compatibility review found
no breaking public API, CLI/config or persisted-data contract since npm 0.5.1;
no new data migration or launcher minimum is required. The bounded Windows native
knowledge flow and paired skill-distribution check passed; wider live quality and
other-OS acceptance remain separate.

[Source CI](https://github.com/cats-inc/cats-platform/actions/runs/36349951984) and
the [npm publication gate](https://github.com/cats-inc/cats-platform/actions/runs/36350012826)
both passed 5,231 tests, with 59 skipped and no failures. The
[Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36350464314)
passed all seven jobs and published ten assets. All three update metadata files
reference the expected uploaded assets. The downloaded Windows installer matches
GitHub SHA-256 and updater SHA-512; the inspected Linux package matches its public
SHA-256 and contains the exact recorded knowledge identities and 36 preview skills.
Both npm registry versions, source commits and tarball integrity are verified.
Both public tarballs also passed installation into a new private prefix and CLI
entry-point checks. The installed Platform loaders read both bundled knowledge
files in English and Traditional Chinese; installed Runtime exposes 33 release
skills with the preview directory physically absent. No provider calls were made.

Trust is macOS **signed + notarized**, Windows **unsigned: no certificate** and
Linux **n/a**. macOS retains team `97JBZ3MFX5` and the same certificate as 0.5.7;
app/helper signature, stapled ticket and Gatekeeper checks passed. Standard 0.5.7
Windows/macOS installations retain their self-update path; Linux still uses a
manual `.deb` install. No installed user profile was replaced during verification.

Newest dates go first. Each dated section should include behavior changes,
migration steps, and any deprecations introduced in that release.

Use this shape for new entries:

```md
## YYYY-MM-DD

### Change title

Behavior change:

Migration steps:

Deprecations:
```

## 2026-09-27 (0.5.7 preview, standard profile — publication)

Behavior change:

- Source-development agents can operate their isolated Cats Candidate through
  screenshot-bound click, text, key and scroll commands. Every action binds the
  candidate instance and a recent single-use frame, with DPI/zoom conversion and
  invalidation on navigation, resize or shutdown. Input stays in that candidate's
  main web window; it exposes no arbitrary script or OS-wide input executor.
- An input receipt confirms dispatch only. The agent must inspect a new screenshot
  to verify the effect, including after an error/timeout that may follow partial
  input. Native Windows validation covered all four actions at 125% zoom and
  actual candidate setup navigation/text entry, followed by owned-process cleanup.
- These are opt-in source-development commands. Normal installed Desktop launches
  have no candidate controller. Existing user-facing behavior is otherwise unchanged.

Migration steps:

No existing data conversion is required. This compatible patch targets Desktop
only; no npm package was published. Runtime 0.3.1 remains pinned to
`5396566012c9cf7783bf05203806df8c849e348b`, the same source as Desktop 0.5.6.
Usage 0.4.0 retains SHA-256
`7ec944b264093dbeda9009986d5558336467851868f014258be17f60db88bcba`;
its `catsPlatform` range `^0.5.0` includes 0.5.7.

The standard profile was used: verified platform trust is macOS signed +
notarized, Windows unsigned: no certificate, and Linux n/a. Self-update from
standard-profile 0.5.6 is expected to remain supported on Windows/Linux and on
macOS with the same Developer ID team `97JBZ3MFX5` and signing certificate,
confirmed against the 0.5.6 build log.
No new installed-update acceptance is claimed. The existing Windows voice input
issue remains outside this change.

Deprecations:

None.

Release verification:

The functional source `c41fa3b772ec3bd8c3c639e00a65a595abdb331e` passed
[full Platform CI](https://github.com/cats-inc/cats-platform/actions/runs/36291374832):
5,155 passed, 59 skipped, zero failures. The pinned Runtime passed its
[release preflight](https://github.com/cats-inc/cats-runtime/actions/runs/36288093804).
The [version-candidate CI](https://github.com/cats-inc/cats-platform/actions/runs/36296685016)
also passed: 5,155 passed, 59 skipped, zero failures.

The [0.5.7 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.7)
was published from Platform `fbd4093cf5abe4ada4962049cc180477f7abe9ae`.
All seven [Desktop workflow jobs](https://github.com/cats-inc/cats-platform/actions/runs/36296711664)
passed with `unsigned=false`; all three builds recorded the pinned Runtime SHA.
The workflow-created tag resolves to that exact Platform commit.

- All ten assets are published; the release is a prerelease and appears first
  in the release feed. All three update metadata files report 0.5.7 and reference
  published assets with matching names and sizes. The metadata files' SHA-256
  digests match GitHub's asset records.
- macOS: the app and native helper passed signature verification; notarization,
  stapling validation and Gatekeeper assessment succeeded on the build runner.
- Windows: the downloaded 145,042,055-byte installer reports Authenticode
  `NotSigned`. Its SHA-512 matches update metadata and SHA-256 matches GitHub's
  asset digest `78ceef7ac2bd15b06ee58eff78bdac6699c12bd0218f344efe8e8b49c0f7e57b`.
- Linux: n/a for signing. Every OS passed bundled App version/offline activation
  checks. No installer was executed and no installed user profile was changed.

## 2026-09-27 (0.5.6 preview, standard profile — publication)

Behavior change:

- Right-clicking in Desktop opens a native edit menu: Copy for selected text,
  and the full edit set in editable fields. Elsewhere no menu appears.
- Message copy buttons work in Desktop. The renderer now allows clipboard
  writes; clipboard reads stay denied.
- Conversation diagnostics reports also include retained UI exceptions from the
  collecting window: memory-only, at most 20 per window since page load and eight
  per report, scrubbed of common secrets and URL queries, and cleared on reload.
  They describe the page at failure time, not a proven cause.
- The collapsed Catlas "help me get started" chip is centered on the new Code
  conversation page.
- Source checkouts gain `npm run desktop:candidate` to build and open an
  independent Cats Candidate with empty private state from a development
  conversation. It is a development command; installed Desktop behavior does not
  change.
- The bundled Runtime lists GitHub Copilot's full picker for a Copilot Pro
  account (20 rows) with per-row reasoning, context and Auto tier controls, and
  Pi's full `openai-codex` channel (8 rows) with per-model thinking levels that
  default to medium. Rows without a marked default start at their first value.

Known issue:

The Windows voice input issue recorded under 0.5.5 is not fixed; only its setup
guidance changed.

Migration steps:

No existing data conversion is required.

This compatible patch publishes Desktop only; no npm package was published.
Runtime 0.3.1 is pinned to `5396566012c9cf7783bf05203806df8c849e348b`.
Usage 0.4.0 retains SHA-256
`7ec944b264093dbeda9009986d5558336467851868f014258be17f60db88bcba`; its
`catsPlatform` range `^0.5.0` includes 0.5.6.

The standard signing profile was used: verified platform trust is macOS
signed + notarized, Windows unsigned: no certificate, and Linux n/a. Self-update
from standard-profile 0.5.5 is expected to remain supported on Windows/Linux
and on macOS with the same Developer ID team `97JBZ3MFX5` and signing certificate,
confirmed against the 0.5.5 build log. No new installed-update acceptance is claimed.

Deprecations:

None.

Release verification:

Platform `9188a1104ce1f46e4f802b59e99c210a2f69987f` passed
[full Platform CI](https://github.com/cats-inc/cats-platform/actions/runs/36285726614).
The later source candidate command (`dfb7c4c1`) is covered by the version
candidate's CI. The pinned Runtime passed its
[release preflight](https://github.com/cats-inc/cats-runtime/actions/runs/36288093804).
The [version candidate CI](https://github.com/cats-inc/cats-platform/actions/runs/36288365820)
passed with 5,148 tests passed, 59 skipped and zero failures.

The [0.5.6 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.6)
was published from Platform `27489f3668c243629bfd2b94a887a4f652491c54`.
The [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36288800513)
passed all seven jobs with `unsigned=false`; all three OS builds recorded the
same pinned Runtime SHA. The workflow created the matching preview tag.

- All ten assets are published, the release is a prerelease, and it appears first
  in the release feed. The three update metadata files report 0.5.6 and reference
  published assets with matching names and sizes.
- macOS: the app and native helper passed signature verification; notarization,
  stapling validation and Gatekeeper assessment succeeded. This is build-runner
  evidence, not a new published-DMG inspection on a Mac.
- Windows: the downloaded 145,036,951-byte installer reports Authenticode
  `NotSigned`. Its SHA-512 matches update metadata and its SHA-256 matches the
  GitHub asset digest
  `d7ac4d125e278c137868c1c846f6104ee4504203e05ed8ed38b14b692e7c3b9c`.
- Linux: n/a for signing. Every OS passed bundled App version/offline activation
  checks. No provider inference or installed user-profile writes were performed.

## 2026-09-27 (0.5.5 preview, standard profile — publication)

Behavior change:

- The Chat and Code composers can attach a conversation diagnostics report. An
  owner or administrator chooses the conversation, previews the report, then
  attaches it as a removable text file through the normal upload and send flow.
  The report names the Platform/Runtime versions, the selected conversation and
  working directory, up to eight linked sessions, recent system errors and, when
  enabled, conversation live-trace summaries. It excludes raw provider logs,
  transcripts, tool arguments, arbitrary files and browser console output, and
  scrubs common credentials. Collecting it makes no provider request and writes
  no product data.
- The bundled Runtime includes Auggie's full 34-row 0.36.0 picker catalog in
  picker order. Opus 4.8 is the only default, because the picker marks it; no
  row has an effort control.
- The mobile client source now renders agent replies as markdown. The mobile
  client ships separately through the app stores, so this Desktop release does
  not change it.

Migration steps:

No existing data conversion is required. The diagnostics endpoint is read-only.

This compatible patch publishes Desktop only; no npm package was published.
Runtime 0.3.1 is pinned to `3aae1a48e9d85d3d4cb903bb82cc1408882e69ed`.
Usage 0.4.0 retains SHA-256
`7ec944b264093dbeda9009986d5558336467851868f014258be17f60db88bcba`; its
`catsPlatform` range `^0.5.0` includes 0.5.5.

The standard signing profile was used: verified platform trust is macOS
signed + notarized, Windows unsigned: no certificate, and Linux n/a. Self-update
from standard-profile 0.5.4 is expected to remain supported on Windows/Linux
and on macOS with the same Developer ID team `97JBZ3MFX5` and signing certificate,
confirmed against the 0.5.4 build log. No new installed-update acceptance is claimed.

Deprecations:

None.

Release verification:

Platform `0791d2797de9f10f10627c7d52952edb8c5a283e` passed
[full Platform CI](https://github.com/cats-inc/cats-platform/actions/runs/36276722578).
Two earlier main runs failed on the new diagnostics dialog test until
`ad7f9b13` bound its mock to the active document. The pinned Runtime passed its
[release preflight](https://github.com/cats-inc/cats-runtime/actions/runs/36277158825).
The [version candidate CI](https://github.com/cats-inc/cats-platform/actions/runs/36277477096)
passed with 5,136 tests passed, 59 skipped and zero failures.

The [0.5.5 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.5)
was published from Platform `d0da490abda2ab2a647be3071e5347a67c149faa`.
The [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36277916959)
passed all seven jobs with `unsigned=false`; all three OS builds recorded the
same pinned Runtime SHA. The workflow created the matching preview tag.

- All ten assets are published, the release is a prerelease, and it appears first
  in the release feed. The three update metadata files report 0.5.5 and reference
  published assets with matching names and sizes.
- macOS: the app and native helper passed signature verification; notarization,
  stapling validation and Gatekeeper assessment succeeded. This is build-runner
  evidence, not a new published-DMG inspection on a Mac.
- Windows: the downloaded 145,028,094-byte installer reports Authenticode
  `NotSigned`. Its SHA-512 matches update metadata and its SHA-256 matches the
  GitHub asset digest
  `b0bc94f200027c09997d2dea663f5b5a2e8d3510c9762522dcd3731a4ca891b7`.
- Linux: n/a for signing. Every OS passed bundled App version/offline activation
  checks. No provider inference or installed user-profile writes were performed.

Post-publication known issue (reported 2026-09-27): On an installed Windows
0.5.5 Desktop app, the composer microphone showed "Voice input is not available
on this device" while Windows Online speech recognition was off. Enabling that
setting allowed the button to enter its red listening state, but no spoken text
appeared in the composer. The missing-transcript cause is still unconfirmed;
the listening indicator alone does not establish recognition or insertion.
The Windows helper's predefined dictation grammar requires Microsoft online
speech; installing a local speech pack does not make that grammar offline.
See [Composer Voice Input Permissions](./setup-guide.md#composer-voice-input-permissions).

## 2026-09-27 (0.5.4 preview, standard profile — publication)

Behavior change:

- Agent replies in Chat, Work and Code transcripts, including live streamed text,
  render as markdown: emphasis, lists, headings, quotes, code blocks, tables,
  task lists and `[text](url)` links. Single newlines stay line breaks. User,
  system and orchestrator messages remain plain text, and mobile still shows
  every message as plain text.
- Only http(s) links in agent replies are clickable and open in the system
  browser. Other targets, such as local file paths, show as inert text with the
  target as a tooltip. Raw HTML is shown as text; remote images appear as links
  instead of loading.
- Bare URLs and internal routes end at CJK and full-width punctuation, so text
  such as `)、` directly after a URL no longer becomes part of the link.
- The bundled Runtime includes Kiro's full 20-row 2.24.1 picker catalog. The ten
  rows with an effort control send it as `--effort`; with no declared default,
  selection starts at each row's first value and overrides Kiro's saved model
  defaults.

Migration steps:

No existing data conversion is required. Stored messages are unchanged; only
their display changes.

This compatible patch publishes Desktop only; no npm package was published.
Runtime 0.3.1 is pinned to `65e05d5af90182bb08b23a3d8210667abe3fd426`.
Usage 0.4.0 retains SHA-256
`7ec944b264093dbeda9009986d5558336467851868f014258be17f60db88bcba`; its
`catsPlatform` range `^0.5.0` includes 0.5.4.

The standard signing profile was used: verified platform trust is macOS
signed + notarized, Windows unsigned: no certificate, and Linux n/a. Self-update
from standard-profile 0.5.3 is expected to remain supported on Windows/Linux
and on macOS with the same Developer ID team `97JBZ3MFX5` and signing certificate,
confirmed against the 0.5.3 build log. No new installed-update acceptance is claimed.

Deprecations:

None.

Release verification:

The markdown change passed
[full Platform CI](https://github.com/cats-inc/cats-platform/actions/runs/36272436338)
at `386fd2ac0a122cf2e7ebe551f8de9e8ad0c68717`. The pinned Runtime passed its
[release preflight](https://github.com/cats-inc/cats-runtime/actions/runs/36272184397).
The [version candidate CI](https://github.com/cats-inc/cats-platform/actions/runs/36273623470)
passed with 5,123 tests passed, 59 skipped and zero failures.

The [0.5.4 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.4)
was published from Platform `bc967980058a4a81d9258ddf44caea2ec9527cba`.
The [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36274109738)
passed all seven jobs with `unsigned=false`; all three OS builds recorded the
same pinned Runtime SHA. The workflow created the matching preview tag.

- All ten assets are published, the release is a prerelease, and it appears first
  in the release feed. The three update metadata files report 0.5.4 and reference
  published assets with matching names and sizes.
- macOS: the app and native helper passed signature verification; notarization,
  stapling validation and Gatekeeper assessment succeeded. This is build-runner
  evidence, not a new published-DMG inspection on a Mac.
- Windows: the downloaded 145,018,283-byte installer reports Authenticode
  `NotSigned`. Its SHA-512 matches update metadata and its SHA-256 matches the
  GitHub asset digest
  `ba2cf7e6b98e390e0113e209dfbbbcd911394573244ea0d0bb19bc6d2401e210`.
- Linux: n/a for signing. Every OS passed bundled App version/offline activation
  checks. No provider inference or installed user-profile writes were performed.

## 2026-09-27 (0.5.3 preview, standard profile — publication)

Behavior change:

- Code > Artifacts > Contribute / adopt knowledge opens the minimal bilingual
  Catlas/Orchestrator editor. Save a draft, compare it, explicitly confirm review,
  then adopt locally. Revoke restores bundled content. Saving alone changes no
  consumer behavior, and adopted text remains visibly unverified. Updated
  bundles suspend stale overrides; applicability and permissions stay fixed.
- Knowledge artifact previews display bilingual draft contents as plain text.
  Page controls use the shared English and Traditional Chinese translations.
- Model controls without a declared default select their first option. The
  bundled Runtime includes Junie's full 15-model catalog and per-model effort
  choices from the accepted 26.9.22 picker capture.

Migration steps:

No existing data conversion is required. Manual contributions use an additive,
profile-local store with validation, backup and atomic replacement. The page
does not invoke a model or automatically promote knowledge into shipped bundles.

This compatible patch publishes Desktop only; no npm package was published.
Runtime 0.3.1 is pinned to `8cdde2906b5c7175672664dd2fabbe8147555ced`.
Usage 0.4.0 retains SHA-256
`7ec944b264093dbeda9009986d5558336467851868f014258be17f60db88bcba`.

The standard signing profile was used: verified platform trust is macOS
signed + notarized, Windows unsigned: no certificate, and Linux n/a. Self-update
from standard-profile 0.5.2 is expected to remain supported on Windows/Linux
and on macOS with the same Developer ID team `97JBZ3MFX5` and signing certificate,
confirmed against the 0.5.2 build log. No new installed-update acceptance is claimed.

Deprecations:

None.

Release verification:

The feature and CI repair passed
[full Platform CI](https://github.com/cats-inc/cats-platform/actions/runs/36262402507)
at `182610f237c730d0ba0438453f055da2fec9601e`. The pinned Runtime passed its
[release preflight](https://github.com/cats-inc/cats-runtime/actions/runs/36235872728).
The [version candidate CI](https://github.com/cats-inc/cats-platform/actions/runs/36263941765)
passed with 5,102 tests passed, 59 skipped and zero failures.

The [0.5.3 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.3)
was published from Platform `c2864623010e7664dfa021c726ec010dec42ff3a`.
The [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36264530657)
passed all seven jobs with `unsigned=false`; all three OS builds recorded the
same pinned Runtime SHA. The workflow created the matching preview tag.

- All ten assets are published, the release is a prerelease, and it appears first
  in the release feed. The three update metadata files report 0.5.3 and reference
  published assets with matching names and sizes.
- macOS: the app and native helper passed signature verification; notarization,
  stapling validation and Gatekeeper assessment succeeded. This is build-runner
  evidence, not a new published-DMG inspection on a Mac.
- Windows: the downloaded 144,721,160-byte installer reports Authenticode
  `NotSigned`. Its SHA-512 matches update metadata and its SHA-256 matches the
  GitHub asset digest
  `167d0c9943e75845af11ca077a8da6e64271f685cec23c2101ffc80e2098ee44`.
- Linux: n/a for signing. Every OS passed bundled App version/offline activation
  checks. No provider inference or installed user-profile writes were performed.

## 2026-09-26 (0.5.2 preview, standard profile — publication)

Behavior change:

Desktop 0.5.2 is a published compatible patch using the standard signing profile.
Runtime now prepares managed skill files for Codex in its own read-only sandboxes
without granting the provider write access. Source/worktree directories remain protected,
and strict skill delivery remains consistent during message rehydration.

The developer-only authoring host can create an attributed, unverified knowledge
draft using the normal Desktop-managed app lifecycle. Native Windows acceptance
produced one draft within its token threshold. This host/tooling is excluded from
shipping asset inventories; the preview does not add an end-user authoring button
or promote the generated knowledge. Independent content evaluation remains open.

Migration steps:

None beyond the existing 0.5.1 upgrade behavior. This change adds no persisted
format or breaking API. Existing Usage 0.4.0 and 0.5.x knowledge bundles remain
compatible. Runtime 0.3.1 is bundled from source commit
`98b6755f8698300b2c1881c8018e303c02a29c69`; its npm package and all other npm
packages are not published by this release. The Usage 0.4.0 artifact retains
SHA-256 `7ec944b264093dbeda9009986d5558336467851868f014258be17f60db88bcba`.

Self-update from the previous standard-profile Desktop 0.5.1 is expected to work
on Windows and Linux. The macOS app retains the same Developer ID team
`97JBZ3MFX5` and signing certificate as 0.5.1, confirmed in both build logs, so its
signed-to-signed update remains compatible. This release has not passed a new
installed 0.5.1-to-0.5.2 update acceptance check on any OS.

Deprecations:

None.

Release verification:

Rebased focused validation passed: Runtime 135 cases, Platform 49 cases, Runtime
TypeScript build, Platform server/host builds and the 0.5.2 version guard.
Independent integration review found no code blockers. Full CI passed before
normal auto-merge: [Runtime #97](https://github.com/cats-inc/cats-runtime/pull/97)
(2,449 passed, 5 skipped) and
[Platform #148](https://github.com/cats-inc/cats-platform/pull/148)
(4,864 passed, 59 skipped); no failed tests.

The [0.5.2 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.2)
was published from Platform `b2a56ece01f7c4ab6a662c69cef2d6307405e936`.
The [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36195340100)
passed 7/7 jobs with `unsigned=false` and the immutable Runtime SHA above, checked
out by every OS build. The workflow created the preview tag; it was not pushed.

- All ten expected assets are published. The release is a prerelease and appears
  first in the releases feed. All three update metadata files report 0.5.2 and
  reference published assets with matching names and sizes.
- macOS: signed + notarized. The app and native helper passed signature checks;
  stapling validation passed and Gatekeeper reported `source=Notarized Developer ID`.
  This is build-runner evidence; the published DMG was not rechecked on this
  Windows host.
- Windows: unsigned: no certificate. The downloaded 144,703,731-byte installer
  reports Authenticode `NotSigned`; its SHA-512 matches `latest.yml` and SHA-256
  matches the GitHub asset digest
  `0510d7218931c2ba1bfc64a32e1908293b49066cd38e3459fa1b7f523e661444`.
- Linux: n/a. All three builds passed bundled App version/offline activation
  checks and retained preview content eligibility.

No npm publish workflow or additional native provider inference was run.

## 2026-09-26 (0.5.1 preview, standard profile — publication)

Behavior change:

Desktop 0.5.1 is a preview with the
[standard signing profile](deployment.md#desktop-signing-profiles). It is a
compatible patch that bundles Runtime 0.3.1
([cats-runtime #93](https://github.com/cats-inc/cats-runtime/pull/93)):

- **Upgraded installations get current model menus again**
  ([cats-runtime #91](https://github.com/cats-inc/cats-runtime/pull/91)). Desktop
  builds from 2026-04-14 until the catalog cutover copied the factory catalog into
  the Runtime config directory. On upgrade, Runtime kept that copy as a personal
  override, so menus stayed old (for example Claude without Opus 5.5) or showed
  "Model catalog settings need attention". Runtime now backs up and removes an
  unmodified copy, or an untouched conversion of one, and uses the current factory.
  An edited file is kept as an operator override.
- **Muse effort starts at its first option** ([#143](https://github.com/cats-inc/cats-platform/pull/143)).
  The menu no longer offers a synthetic Default; it starts at `minimal` and submits
  it, matching the Muse picker policy and Playground.
- **Catalog refreshes.** Claude lists the ten explicit models from its current
  picker (including Opus 5, Fable 5, Opus 4.8, Opus 4.7, Opus 4.6 and Sonnet 4.6);
  Opus 5.5 now runs the picker's standard-context `opus`. Muse uses its CLI 1.4.0
  list.
- **Runtime fixes.** Claude sessions group by their recorded working directory, and
  native Windows Codex provider and Code Mode host launches no longer open windows.

Platform trust: macOS signed + notarized, Windows unsigned (no certificate),
Linux n/a.

Self-update into 0.5.1:

- Windows and Linux: installs of 0.4.3 through 0.5.0 self-update. 0.5.0 queries the
  feed on each check; an older install still uses its old update logic, so restart
  a Cats that has been open since before 0.5.1 shipped, then check.
- macOS: standard-profile installs such as 0.4.7 and 0.5.0 self-update, with the
  same restart advice for 0.4.x. A 0.4.6 install (unsigned override) cannot
  self-update; install the 0.5.1 DMG manually, once.

Migration steps:

The first Runtime start after the update retires an app-seeded catalog copy
automatically and keeps a byte-for-byte `.bak` beside it. A user-edited
`curated-model-catalogs.yaml` is not changed. No other data migration applies.

Platform and Desktop share version 0.5.1; the standard-profile preview is
published. Every OS bundles Runtime 0.3.1 from immutable commit
`e202eaf4037c648c73caa52c9a9d441793b2df71` and the existing
[Usage 0.4.0](https://github.com/cats-inc/cats-apps/releases/tag/usage-v0.4.0)
artifact with SHA-256 `7ec944b264093dbeda9009986d5558336467851868f014258be17f60db88bcba`.
npm `latest` now carries `@cats-inc/cats-platform@0.5.1`,
`@cats-inc/cats-runtime@0.3.1`, and launcher 0.2.0 under both
`@cats-inc/cats-one` and `cats-one`. The launcher requires Runtime `^0.3.1` and
Platform `^0.5.1`, so `npx cats-one@latest` resolves this release.

Deprecations:

None.

Release verification:

The [0.5.1 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.1)
was published from Platform `ba9417bb83170136cfc3c041f163ee4ec6c90099`.
The [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36184509729)
passed 7/7 jobs with `unsigned=false` (standard profile) and
`runtime_ref=e202eaf4037c648c73caa52c9a9d441793b2df71`; every OS build checked
out that Runtime commit. The workflow created the tag; it was never pushed first.

- Assets: all ten expected assets are present, and the release is a prerelease
  (not latest). The releases feed lists 0.5.1 first. All three public update
  metadata files name 0.5.1, with asset names and sizes that match the release.
- macOS: electron-builder signed `Cats.app` with the Developer ID certificate,
  notarization succeeded, and the workflow's verification step reported
  `source=Notarized Developer ID`. This was not re-verified from the published
  DMG, because the checking host runs Windows.
- Windows: the downloaded `Cats-0.5.1-setup-x64.exe` reports Authenticode
  `NotSigned`, which is expected without a certificate.
- Linux: n/a.

npm: [Runtime](https://github.com/cats-inc/cats-runtime/actions/runs/36183579493),
[Platform](https://github.com/cats-inc/cats-platform/actions/runs/36184505061) and
[cats-one](https://github.com/cats-inc/cats-one/actions/runs/36187020990) publish
workflows passed. The logs show publication with `latest` and signed provenance.
Registry entries and tarballs were available after propagation. A fresh-cache
`npx --yes cats-one@latest --platform-only --help` installed cats-one 0.2.0,
Platform 0.5.1 and Runtime 0.3.1.

## 2026-09-25 (0.5.0 preview, standard profile — publication)

Behavior change:

Desktop 0.5.0 is a preview with the
[standard signing profile](deployment.md#desktop-signing-profiles). It moves to
the next minor because it bundles Runtime 0.3.0
([cats-runtime #86](https://github.com/cats-inc/cats-runtime/pull/86)): release
execution no longer resumes retained contexts whose release compatibility cannot
be established ([cats-runtime #85](https://github.com/cats-inc/cats-runtime/pull/85)).
It also includes:

- **Update checks answer with the current feed** ([#140](https://github.com/cats-inc/cats-platform/pull/140)).
  Check for Updates queries the feed again even after an earlier offer or
  download, instead of redisplaying the remembered version, and a download
  re-validates the offer first and fetches the newest release. This takes effect
  once 0.5.0 is running.
- **Preview-only development content** ([#139](https://github.com/cats-inc/cats-platform/pull/139)).
  Desktop previews stage the Runtime preview supplement (Cats development,
  operation and practice skills); release-profile builds exclude it. The
  knowledge-practice tooling stays developer-only.
- **Usage App 0.4.0.** It declares Platform `^0.5.0`; its content equals Usage
  0.3.0, which declares `^0.4.0` and continues to serve Desktop 0.4.x.
- **Knowledge compatibility.** Catlas and Orchestrator bundled knowledge declares
  Platform `0.5.x`, preserving model guidance after the minor upgrade. Practice
  fixtures follow the checkout version. Cancellation tests fail promptly on
  unavailable knowledge, and CI has a bounded job duration.

Expected platform trust: macOS signed + notarized, Windows unsigned (no
certificate), Linux n/a.

Self-update into 0.5.0:

- Windows and Linux: installs of 0.4.3 through 0.4.7 self-update. The installed
  build still uses its old update logic, so restart a Cats that has been open
  since before 0.5.0 shipped, then check; otherwise it can offer the older
  version it found earlier.
- macOS: standard-profile installs such as 0.4.3, 0.4.5 and 0.4.7 self-update,
  with the same restart advice. A 0.4.6 install (unsigned override) cannot
  self-update; install the 0.5.0 DMG manually, once.

Migration steps:

No data migration: existing data is retained unchanged. After updating, a
conversation whose retained context cannot be verified for release compatibility
does not resume that context; release execution continues with a fresh verified
context.

Platform and Desktop share version 0.5.0; the standard-profile preview was
published on 2026-09-25 (recorded afterwards with 0.5.1). The
[0.5.0 prerelease](https://github.com/cats-inc/cats-platform/releases/tag/v0.5.0)
comes from Platform `524e340667b2e4b2b76e8e87c2bbdbacf7b5ef53`. Its
[Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36151491375)
passed, and macOS reported `source=Notarized Developer ID`. It bundles Runtime 0.3.0
from immutable commit `e464619644ff499cc1dc7da03b755b91aa73d7b0` and the published
[Usage 0.4.0](https://github.com/cats-inc/cats-apps/releases/tag/usage-v0.4.0)
artifact with SHA-256 `7ec944b264093dbeda9009986d5558336467851868f014258be17f60db88bcba`.
No npm publication of Platform or Runtime is part of this release.

Deprecations:

None.

## 2026-09-25 (0.4.7 preview, standard profile — publication)

Behavior change:

Desktop 0.4.7 is a preview with the
[standard signing profile](deployment.md#desktop-signing-profiles). It restores
macOS self-update after the 0.4.6 unsigned override. Product content matches
0.4.6: no Platform product code, Runtime or App changes. The build takes the main
tip at dispatch; since 0.4.6 that adds only documentation and the reworded
`unsigned` workflow input description.

Platform trust: macOS signed + notarized, Windows unsigned (no certificate),
Linux n/a.

Self-update into 0.4.7:

- Windows and Linux: installs of 0.4.3, 0.4.5 and 0.4.6 self-update.
- macOS: standard-profile installs such as 0.4.3 and 0.4.5 self-update directly
  into 0.4.7, skipping 0.4.6. A 0.4.6 install (unsigned override) cannot
  self-update; install the 0.4.7 DMG manually, once.

Migration steps:

No data migration or dependency change. Existing setup remains valid.
Platform and Desktop share version 0.4.7; the standard-profile preview is
published. Every OS bundles Runtime 0.2.1 from immutable commit
`b712da2faf233c2ec9e4ecb831566a29f6effaa7` and the existing Usage 0.3.0 artifact
with SHA-256 `61395c43fc8257ffa6955c156aabe9a582fa72c903749f7684e3ed7621f5f509`.
No npm or new App publication is part of this release.

Deprecations:

None.

Release verification:

The [0.4.7 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.4.7)
was published from Platform `47f7f4eb212e5b17fe9b754634fea0f357adf3a8` (main tip at
dispatch). [Release-source CI](https://github.com/cats-inc/cats-platform/actions/runs/36098065565)
and the [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36098664846)
passed (7/7 jobs, `unsigned=false`, standard profile). The workflow created the
tag; it was never pushed first. All ten expected release assets are present as a
prerelease (not latest), the releases feed lists 0.4.7 first, and all three
public update metadata files name 0.4.7 with matching asset names and sizes.
Every OS build packaged Runtime `b712da2`.

Platform trust was checked on the published assets, not only in the workflow:

- macOS: the workflow reported `source=Notarized Developer ID`. In the published
  updater ZIP, both `Cats.app/Contents/MacOS/Cats` and `cats-stt-macos` carry a
  Developer ID Application signature for Team `97JBZ3MFX5` with the hardened
  runtime, and the stapled ticket is present.
- Windows: the downloaded x64 installer (144,666,125 bytes) is `NotSigned`, as
  expected without a certificate. Its SHA-512 equals the `latest.yml` value and
  its SHA-256 `b1440a25372d12123c3253b58b42241db78604290a1c9522c38dbf56e15baf2b`
  equals the GitHub asset digest.
- Linux: the arm64 `.deb` is unsigned by design.

No installed upgrade acceptance was performed in this check; that remains
pending on every OS, including the macOS 0.4.5 to 0.4.7 self-update.

## 2026-09-25 (Desktop signing profiles — correction for 0.4.5 and 0.4.6)

Behavior change:

No build or product behavior changes. Desktop signing now has named profiles,
defined in [Desktop signing profiles](deployment.md#desktop-signing-profiles).
This corrects the "signed preview" and "unsigned preview" wording in the 0.4.5
and 0.4.6 entries below:

- 0.4.5 used the **standard** profile, with the same platform trust as 0.3.6
  through 0.4.3: macOS signed + notarized, Windows unsigned (no certificate),
  Linux n/a. It did not differ from the previews before it.
- 0.4.6 used the **unsigned override** (`unsigned=true`). It differs from 0.4.5
  only on macOS, where the app is unsigned and not notarized. The 0.4.6 entry
  covers only that 0.4.6 itself cannot self-update; signed macOS installs also
  cannot self-update into 0.4.6.

Migration steps:

- Windows and Linux: installs of 0.4.3 or 0.4.5 self-update into 0.4.6 as usual.
- macOS installs of a standard-profile build such as 0.4.3 or 0.4.5:
  **Check for Update** reports 0.4.6 but fails with a signature error during
  download. Stay on the current build; it self-updates directly into the next
  standard-profile preview.
- macOS installs of 0.4.6: a manual DMG install needs a Gatekeeper bypass, and
  the result cannot self-update. Install the next standard-profile preview
  manually, once.

Deprecations:

The bare terms "signed preview" and "unsigned preview" are retired for new
records; use the profile name and each platform's trust instead.

## 2026-09-25 (0.4.6 unsigned preview — publication)

Behavior change:

Same release line as the 0.4.5 signed preview, republished unsigned per operator
request: the 0.4.4-prepared desktop automation skill updates plus Runtime 0.2.1
with the current provider model catalogs (including the Muse 1.3.0 refresh).
The build takes the main tip at dispatch, so unrelated main commits landed
after the 0.4.5 tag are included as ordinary preview content.
No new model mapping is added to Platform product code. Unsigned macOS
previews require manual installation and cannot self-update.

Migration steps:

No data migration or dependency change. Existing setup remains valid.
Platform and Desktop share version 0.4.6; the unsigned preview is published.
Every OS bundles Runtime 0.2.1 from immutable commit
`b712da2faf233c2ec9e4ecb831566a29f6effaa7` and the existing Usage 0.3.0 artifact
with SHA-256 `61395c43fc8257ffa6955c156aabe9a582fa72c903749f7684e3ed7621f5f509`.
No npm or new App publication is part of this release.

Deprecations:

None.

Release verification:

The [0.4.6 unsigned preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.4.6)
was published from Platform `540389f0db2b203a91db5b927729236e063555fb` (main tip at
dispatch). [Release-source CI](https://github.com/cats-inc/cats-platform/actions/runs/36092558793)
and the [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36093265795)
passed (7/7 jobs, `unsigned=true`). The workflow created the tag; it was never
pushed first. All ten expected release assets are present as a prerelease (not
latest), and all three public update metadata files name 0.4.6 with matching
asset names and sizes.

The downloaded Windows x64 installer (144,666,135 bytes) matches its update
metadata and API digest: SHA-512 equals the `latest.yml` value and SHA-256 is
`07815948a064939d01594271a319f0b0b623821ee0b93721a2568a84009e6bcc`.
Unsigned macOS previews require manual installation and cannot self-update.
No signature, package-extraction, or installed upgrade acceptance was performed
in this check; that remains pending.

## 2026-09-25 (0.4.5 preview — publication)

Behavior change:

Desktop 0.4.5 preview is the first publication carrying the 0.4.4-prepared
desktop automation skill updates (Windows Terminal text capture, window/pane/
focus guards, bounded keyboard handling). No new model mapping is added to
Platform product code. The bundled Runtime also brings the current provider
model catalogs, including the Muse 1.3.0 refresh. Version 0.4.4 was prepared
but never published; Desktop skips it.

Migration steps:

No data migration or dependency change. Existing setup remains valid.
Platform and Desktop share version 0.4.5; the preview is published.
Every OS bundles Runtime 0.2.1 from immutable commit
`b712da2faf233c2ec9e4ecb831566a29f6effaa7` and the existing Usage 0.3.0 artifact
with SHA-256 `61395c43fc8257ffa6955c156aabe9a582fa72c903749f7684e3ed7621f5f509`.
No npm or new App publication is part of this release.

Deprecations:

None.

Release verification:

The [0.4.5 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.4.5)
was published from Platform `cc5d07ad5614847ce71aae5ff8674e29d9d0a523` (main tip at
dispatch: the 0.4.5 preparation plus a later orchestrator commit).
[Release-source CI](https://github.com/cats-inc/cats-platform/actions/runs/36088332391)
and the [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/36089195232)
passed (7/7 jobs, signed preview). The workflow created the tag; it was never
pushed first. All ten expected release assets are present as a prerelease (not
latest), and all three public update metadata files name 0.4.5 with matching
asset names and sizes.

The downloaded Windows x64 installer (144,612,036 bytes) matches its update
metadata: SHA-256 `8b85c28e2f6b47df61c832bf8aee8359bb33766b7896918d66f2559cb01c9aa1`
and the `latest.yml` SHA-512. No signature, package-extraction, or installed
upgrade acceptance was performed in this check; that remains pending.

## 2026-09-24 (0.4.4 — preparation)

Behavior change:

The canonical desktop automation skill now includes Windows Terminal text capture,
window/pane/focus guards and bounded keyboard handling, with native pilot evidence
and isolated guard tests. Runtime owns Codex menu traversal and catalog data; no
new model mapping is added to Platform product code. See the
[Windows Terminal pilot](research/2026-09-24-windows-terminal-catalog-pilot.md).

Migration steps:

No product API, persisted-data or App compatibility change. Platform and Desktop
share the prepared 0.4.4 version. This bump does not publish npm or a Desktop
preview; future Desktop publication must select an immutable Runtime source.

Deprecations:

None.

## 2026-09-24 (0.4.3 preview — publication)

Behavior change:

Cats Chat, Cats Work, and Cats Code shortcuts now survive normal Desktop restart
and shell refresh after setup. The old host used Node fetch without the window's
login session; the server correctly returned a minimal unauthenticated envelope,
which replaced the product list. Only setup completion previously synchronized
the authenticated renderer list, explaining why the shortcuts appeared sometimes.

The host now uses the window's Electron session, refreshes on login/logout, and
accepts shell updates from normal renderer loads and product changes. Confirmed
logout or product removal clears shortcuts; transient failures and stale responses
cannot erase a newer list. Ordinary synchronization preserves provider diagnostics.

Migration steps:

No data migration or dependency change. Existing setup remains valid.
Platform and Desktop share version 0.4.3; the preview is published.
Every OS bundles Runtime 0.2.0 from immutable commit
`edfec394951200702b9a88b4f9d76d97669b9be8` and the existing Usage 0.3.0 artifact
with SHA-256 `61395c43fc8257ffa6955c156aabe9a582fa72c903749f7684e3ed7621f5f509`.
No npm or new App publication is part of this release.

Linux ARM64 installed Desktop 0.4.2 → 0.4.3 automatic upgrade and tray acceptance
passed: the new package and native Desktop both report 0.4.3, and all three
shortcuts appear on automatic restart and survive renderer refresh. Linux
Electron 41.2.0 regression testing with a disposable profile also verified
persisted-login cold start, refresh, logout, and login again; it reproduced the
old transport returning no products.

Deprecations:

None.

Release verification:

The [0.4.3 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.4.3)
was published from Platform `ccfba1388374ef8913486acc5adc8fcd9645bca4`.
[Release-source CI](https://github.com/cats-inc/cats-platform/actions/runs/35912025735)
and the [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/35912123788)
passed. The tag resolves to that source commit. All ten expected release assets
are present, and all three public update metadata files name 0.4.3 with matching
asset names and sizes. Each OS verified the pinned Usage 0.3.0 artifact and offline
activation. Windows x64 is unsigned; macOS x64 passed signature, notarization,
stapled-ticket and Gatekeeper checks; Linux is ARM64 `.deb`.

The downloaded Linux package's SHA-512 matches its update metadata; SHA-256 is
`3dcf3dba94cafe3fec3f36265b6d2889121f3bc19d327d209dcc32d0c63dcc60`.
Read-only extraction confirmed package/Desktop/Platform 0.4.3, Runtime 0.2.0,
and the authenticated-session tray reader in the shipped host.

The [real Linux update acceptance](research/2026-09-23-linux-self-update-validation.md#2026-09-24-follow-up-released-042-to-043)
subsequently passed through the installed 0.4.2 updater and system authentication.
The old host exited with code 0; the automatic replacement preserved UID,
arguments and NoNewPrivs 0→0. All five current configuration files and normalized
model catalogs for all 16 providers remained unchanged; real model/effort menus
and Usage 0.3.0 remained available. No manual installation or source patch was
used. The source 0.4.2 was normally cold-launched to capture stdout before this
test; this does not claim an uninterrupted chain from the prior update. Windows
and macOS native update acceptance and a future update from 0.4.3 remain untested.

## 2026-09-24 (0.4.2 preview — publication)

Behavior change:

This version-only patch retains the implementation shipped in
0.4.1 and the subsequent [Linux investigation and native acceptance record](./research/2026-09-23-linux-self-update-validation.md).
It introduces no additional updater fix. Native 0.4.1 → 0.4.2 update acceptance
now passes; the diagnostic socket inheritance follow-up remains open.

Migration steps:

No new data migration or dependency change. Desktop 0.4.2 is published as a
preview; Runtime and App versions remain independently managed. Linux acceptance
confirmed the actual installed package and restarted Desktop at 0.4.2, preserved
settings/model choices and NoNewPrivs 0→0. A subsequent update initiated by the
automatically restarted 0.4.2 host still requires a future target.

Deprecations:

None.

Release verification:

The [0.4.2 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.4.2)
is published from Platform `92ada3ae2377d17b38f17486100677a07eee96ab`.
[Release-source CI](https://github.com/cats-inc/cats-platform/actions/runs/35893841114)
and the [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/35895597553)
passed. The release is a published GitHub prerelease with all ten expected assets;
all three update metadata files name version 0.4.2 and the matching installers.
Every OS bundled Runtime 0.2.0 from
`edfec394951200702b9a88b4f9d76d97669b9be8` and verified Usage 0.3.0 offline
activation. The Usage artifact remains pinned to SHA-256
`61395c43fc8257ffa6955c156aabe9a582fa72c903749f7684e3ed7621f5f509`.
Windows x64 is unsigned; macOS x64 passed signature, notarization, stapled-ticket
and Gatekeeper checks; Linux is ARM64 `.deb`. No npm or new App publication
occurred during publication.

Native Linux acceptance:

The installed, continuously running 0.4.1 updater completed 0.4.1 → 0.4.2 after
normal system authentication. The package and native Desktop dialog both
reported 0.4.2; the automatic replacement preserved UID, arguments and
NoNewPrivs 0→0 without a cold launch. Runtime 0.2.0 and Usage 0.3.0 remained
healthy/enabled. Seven configuration hashes, the existing migration backup and
all 16 providers' model API results were preserved; the actual model/effort
menus displayed their existing defaults. See the
[native acceptance record](./research/2026-09-23-linux-self-update-validation.md#2026-09-24-follow-up-released-041-to-042)
for timestamps, evidence and remaining gates. No manual Cats installation was
used.

## 2026-09-23 (0.4.1 preview — Linux Desktop update relaunch)

Behavior change:

Linux update/setup relaunch now preserves the host's existing privilege state.
Electron 41's native relaunch introduced NoNewPrivs and made a later `.deb`
update fail at pkexec with exit 127. The quit watchdog also starts after the
synchronous installer returns, so time spent authenticating does not cause a
successful install to be reported as a timed-out handoff. The Linux helper
preserves the existing UID, arguments and privilege restriction, waits for the
old host to exit, and retains DebUpdater's production HTTP executor.

Migration steps:

Existing restricted hosts still need a full Tray Quit and a normal cold launch;
the flag cannot be cleared in place. The source version's updater performs the
first upgrade to 0.4.1, so an automatic relaunch from 0.4.0 can still inherit the
old restriction. After installing 0.4.1, fully quit and launch normally once before
testing its repaired update/setup relaunch. Verify the actual package and running
Desktop versions; a downloaded update or host exit alone is not success.

The repaired host completed 0.4.1 → 0.4.2 with its automatic replacement preserving
NoNewPrivs=0; a subsequent update from that replacement remains pending.
Linux's official release-ready gate remains unchanged. Existing catalog upgrades
and settings must remain intact.
See the [Linux validation record](./research/2026-09-23-linux-self-update-validation.md).

Deprecations:

None. This compatible repair uses the next 0.4.x patch. Desktop bundles the same
Runtime 0.2.0 source (`edfec394951200702b9a88b4f9d76d97669b9be8`) and published
Usage 0.3.0 artifact as 0.4.0. Platform's npm version follows the shared manifest;
neither npm package is published. Source-fix CI passed before this release bump;
publication checks are recorded below, separately from native upgrade acceptance.

Release verification:

The [0.4.1 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.4.1)
is published from Platform `2a8a58ff9d8a77d0c912042c3950bad3019a5e0d`.
[Release-source CI](https://github.com/cats-inc/cats-platform/actions/runs/35883051347)
and the [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/35883097624)
passed, including all three installers, Usage 0.3.0 offline activation, macOS
signature/notarization and validation of all ten assets. Every OS bundled the
Runtime commit above. Windows x64 is unsigned; macOS x64 is signed/notarized;
Linux is ARM64. No npm publication occurred.

On 2026-09-24 the Linux ARM64 installed updater completed 0.4.0 → 0.4.1 after
retrying an initial HTTP 500 and intermittent asset transfer. Both the package
and restarted Desktop reported 0.4.1; existing settings and model API results
were preserved. Following the required normal cold launch, the published
0.4.1 host's own relaunch preserved NoNewPrivs 0→0. The later 0.4.1 → 0.4.2
acceptance above validates that host's updater and automatic restart. The
validation record separately documents a temporary remote-debugging socket
inherited during that diagnostic
relaunch; the final normal launch omitted diagnostic arguments.

## 2026-09-23 (0.4.0 preview — existing catalog upgrades)

### Upgrade existing model settings before the first model request

Behavior change:

The preview bundles Runtime 0.2.0. On writable startup or explicit catalog reload,
Runtime validates and converts recognized schema-1 model settings to schema 2,
preserves their scopes/models/options, creates a unique raw backup and atomically
replaces the file. Current-format files and absent overrides need no migration.
Unknown mappings or write conflicts preserve the existing file and expose recovery
diagnostics. Compatible accepted settings remain usable when available.

Desktop model selectors stop indefinite loading for rejected catalog settings.
Runtime Setup & Repair shows upgrade details, the backup path and explicit retry
after correction. Successful retry refreshes the configured targets' model data.

Migration steps:

Install this preview over the previous Desktop version with the existing profile.
Recognized schema-1 catalogs upgrade automatically before model reads. Check the
model names, order, efforts and defaults, and restart to confirm no second backup
is created. If the profile was already manually converted, its schema-2 file stays
unchanged; use an isolated copy of the old backup to exercise conversion rather
than resetting the active profile. Setup & Repair reports any blocked conversion.
See the [catalog upgrade guide](https://github.com/cats-inc/cats-runtime/blob/main/docs/provider-catalog-soft-patches.md#existing-schema-1-files-and-rollback).

Deprecations:

The previously shipped schema-2 contract now uses the required 0.x minor release
boundary. Execution remains schema 2; migration is a bounded data conversion.
Runtime/Platform npm versions are prepared, with no npm publication in this task.
Usage 0.3.0 targets Desktop 0.4.x; the old Desktop 0.3.x App
artifact remains unchanged. Native installer upgrade acceptance is the purpose of
this preview and is separate from package and isolated-profile checks.

Release verification:

The [0.4.0 preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.4.0)
is published from Platform `2874dd0eba8625c1a7086f65aea47dd2a63d60ac`, bundling
Runtime `edfec394951200702b9a88b4f9d76d97669b9be8` on every OS. Runtime and Platform
CI passed. The [Desktop workflow](https://github.com/cats-inc/cats-platform/actions/runs/35862976809)
passed all three package builds, Usage 0.3.0 offline activation, macOS signature /
notarization checks and validation of all ten release assets. Windows x64 is
unsigned; macOS x64 is signed/notarized; Linux is arm64. This GitHub prerelease did
not publish either npm package. Linux ARM64 0.3.8 → 0.4.0 package/profile
acceptance passed on 2026-09-23, while exposing the relaunch/watchdog defects
described above. The repaired published update chain and other native upgrade
acceptance remain open.

## 2026-09-23 (0.3.8 preview — provider catalog data and local patches)

### Update one installation's model catalog without rebuilding

Behavior change:

Runtime 0.1.28 and Desktop now share the same validated catalog data for model
names, ordered controls, explicit defaults and fixed combinations. A local YAML
override replaces only its provider/backend/transport scope; other scopes inherit
factory data. Validation, digest-checked apply with backup, reload and rollback
are available through the Runtime catalog tool. Existing sessions retain their
recorded execution bindings. Desktop retains coherent observed menus during
temporary disconnections and never uses local informational labels to authorize
execution on a remote Runtime.

Migration steps:

An existing schema-1 `curated-model-catalogs.yaml` requires explicit conversion
to schema 2. The update does not rewrite personal files automatically. Before
using its model menus, use the new bundled Runtime's catalog tool to produce a
separate converted candidate, review it, then preview/apply and reload (or restart)
the same Runtime. Without valid schema-2 data or a compatible accepted snapshot,
the catalog reports unavailable. Clean profiles use factory data directly.
See the [catalog patch and conversion guide](https://github.com/cats-inc/cats-runtime/blob/main/docs/provider-catalog-soft-patches.md).

Deprecations:

Handwritten model/default/effort tables and schema-1 runtime loading are replaced
by the schema-2 data contract. The explicit converter retains evidenced legacy
mappings. Runtime and Platform npm versions are prepared only; this release
publishes Desktop preview assets and does not publish either npm package.

## 2026-09-23 (0.3.7 preview — macOS admitted to the release-ready gate)

### Recover from a rejected update download

Behavior change:

An update that downloaded but could not be installed no longer traps the
updater. Before this, a downloaded artifact could not be re-checked, a failed
install handoff returned to the same "ready to install" state, and the tray
flow showed nothing when the handoff failed -- so a rejected download was
offered on every click until Cats was restarted. Now a failed handoff is shown
once with its reason (a Squirrel.Mac signature rejection reads as "failed its
signature check" rather than "could not open the installer"), and the next
**Check for Update** re-checks first: a newer release supersedes the stale
download, and an unchanged one is offered again without re-downloading.

macOS passed the signed old-to-new self-update test (0.3.2 to 0.3.6) and is
admitted to `DESKTOP_RELEASE_READY_PLATFORMS`. This affects only official
builds, of which none exist yet; previews never went through that gate.

Migration steps:

From 0.3.6 on macOS, **Check for Update** downloads 0.3.7 and relaunches into
it; on Windows and Linux use **Check for Update** as usual. Anyone still on
the unsigned 0.3.3 DMG on macOS must install 0.3.7 manually once.

Deprecations: none.

## 2026-09-23 (0.3.6 preview — first signed macOS self-update candidate)

### Bring the update dialog to the foreground on macOS

Behavior change:

The tray-originated update dialog now activates the app before it opens. The
tray closes on click and the main window is usually hidden, so that message
box has no parent window, and macOS does not bring an app forward for a
parentless dialog: the "ready to install" prompt that follows a download opened
behind whatever was frontmost and went unseen until the next tray click.
Windows raises such a dialog on its own, which is why the two platforms looked
inconsistent.

Migration steps:

This is the first preview that can validate macOS self-update end to end.
0.3.3 was dispatched with `unsigned=true`, so Squirrel.Mac refused to apply it
over the signed 0.3.2 -- by design, as that release's notes stated; Windows and
Linux applied it because NSIS and dpkg do not verify signatures. From a signed
0.3.2 install, **Check for Update** should find 0.3.6, download it, and relaunch
into it. Anyone who installed the unsigned 0.3.3 DMG manually must install
0.3.6 manually once; self-update resumes from there.

0.3.4 and 0.3.5 were published to npm only; no desktop artifacts carry those
versions.

Deprecations: none.

## 2026-09-23 (0.3.4 npm alignment)

### Make the current Platform available to npm launchers

Behavior change:

Prepare the current Platform implementation for publication as
`@cats-inc/cats-platform@0.3.4` on npm's `latest` tag. cats-one 0.1.22 will require
Platform `^0.3.4` and Runtime `^0.1.25`, replacing its outdated dependency floor.
The existing setup and configuration ownership remains unchanged: preferences
are persisted when saved, the auth session secret is generated when needed,
and provider capability bootstrap rules remain opt-in.

Migration steps:

Publish Runtime and Platform first, then resolve cats-one's lockfile from npm
and publish the launcher. A fresh `npx @cats-inc/cats-one@latest` can then use
the aligned packages. Desktop installer publication is a separate workflow.

Deprecations: none.

## 2026-09-18 (0.3.3 unsigned preview)

### Let Cline accept short chat messages

Behavior change:

The bundled Runtime fixes Cline rejecting messages such as `晚安` or `hello`
as an unknown command before model execution. It also protects messages that
look like CLI subcommands or flags while retaining the selected provider,
model, effort and permission settings.

This preview is explicitly unsigned on all platforms at the operator's request.
The workflow now exposes an opt-in `unsigned` input for manual previews; the
default signing behavior from ADR-117 is unchanged for other runs.

Migration steps:

On Windows, use Cats Desktop **Check for Update**. Install the macOS DMG manually
for this unsigned preview; its update cannot be applied by Squirrel.Mac, including
from the signed 0.3.2 build. Linux users can install the published arm64 DEB.

The release uses Runtime commit `bf0c24880fb5045b4c2b0daaf27ce905f9b60b53`
(`0.1.24`, Runtime PR #69) and retains the locked Usage app `0.2.1`.
Dispatch `desktop-release.yml` with `tag=v0.3.3`, that exact `runtime_ref`, and
`unsigned=true`. Windows x64 NSIS, macOS x64 DMG/updater ZIP and Linux arm64
DEB remain the release artifact set.

Deprecations: none.

## 2026-09-18 (0.3.2 preview — first signed macOS preview)

### Sign and notarize macOS preview artifacts

Behavior change:

macOS preview artifacts are now signed with a Developer ID Application
certificate and notarized by Apple. A downloaded DMG installs without a
Gatekeeper bypass, and **Check for Update** works on macOS for the first time.
That was previously impossible rather than merely inconvenient: Squirrel.Mac
refuses to apply an update to an unsigned application, and macOS 15 removed the
right-click-to-open Gatekeeper bypass.

Per ADR-117 this changes artifact trust only. The build keeps its preview
release identity: it publishes as a GitHub prerelease, never becomes `latest`,
resolves to `preview_packaged`, and stays outside the release-ready platform
gate. Signing credentials are scoped per platform, so each platform starts
signing when its own certificate exists rather than waiting for the others.
Windows and Linux preview artifacts remain unsigned.

Migration steps:

**Existing macOS preview installs cannot update themselves into this release.**
Squirrel.Mac validates the signature of the *running* application before
applying an update, so the unsigned-to-signed transition is a discontinuity.
Download and install the 0.3.2 DMG manually, once; updates from 0.3.2 onward
work normally. This affects only that one transition.

On Windows, use Cats Desktop **Check for Update** as usual. Linux users can
install the published DEB.

Deprecations:

The `unsigned-preview-*` Actions artifact names are retired in favour of
`preview-*`, because a preview is no longer necessarily unsigned.

## 2026-09-18 (0.3.1 unsigned preview)

### Let first setup finish loading Catlas providers

Behavior change:

First setup can populate the Catlas provider/model picker when Runtime's initial
configuration response takes longer than 500 ms. Platform now waits within the
existing 5-second Runtime request deadline, retains the successful result and
reuses it on subsequent reads. Automatic retry and the spinner remain; no manual
recovery buttons or raw transport errors are added. Provider selection and
authentication checks retain their existing scope.

This preview also includes the separately merged ClinePass six-model shortlist
and its matching Runtime execution support. The merged macOS release target is
x64 again under ADR-117; preview artifacts remain unsigned.

Migration steps:

On Windows, use Cats Desktop **Check for Update** to install 0.3.1. Unsigned
macOS previews require downloading and installing the DMG manually; Squirrel.Mac
does not apply updates to an unsigned app. Linux users can install the published
DEB. A setup that could not finish can continue after the update; deleting local
Cats data is unnecessary.
Runtime remains 0.1.24, pinned to
`a44eb734279d5211f687d7dc3047d8207347c87c`. Usage remains 0.2.1 with the existing
immutable artifact and SHA-256 lock. Dispatch the manual Desktop workflow with
`tag=v0.3.1` and that exact `runtime_ref`. Windows x64 NSIS, macOS x64 DMG/updater
ZIP and Linux arm64 DEB publish after packaging and update-asset gates succeed.

Validation: the merged setup fix passed full CI (4,596 passed, 56 skipped,
0 failed). Read-only verification against the affected Runtime returned ten
providers in 1,497 ms cold and 23 ms warm. The paired ClinePass Platform and
Runtime commits passed their full CI. Version consistency and 47 focused release
version/asset checks passed. The version candidate requires its own
full CI plus the three-platform release workflow; verify the public update feed
after publication. Installed update/restart and setup acceptance remain with
the user.

Deprecations: none. This is an explicitly requested unsigned GitHub prerelease;
future version bumps still require a new request. The reported Devin model
execution issue is deferred and is not claimed as fixed by this release.

## 2026-09-18 (0.3.0 unsigned preview)

### Faster conversation switching and independent execution selections

Behavior change:

Previously opened conversations appear immediately from a bounded in-memory
cache while their subscriptions refresh in the background. Each conversation
retains its own provider/model/effort selection, draft, attachments and scroll
position. Delayed responses cannot switch the active conversation or overwrite
another conversation's draft. Interrupted subscriptions reconnect automatically.

This preview also includes the aligned Desktop Devin model presets, preservation
of custom model selections, and Runtime's Devin setup/model/Playground fixes.
The macOS installer and updater ZIP now use the merged universal build path.
The preview remains unsigned and does not use signing or notarization secrets.

Migration steps:

Use Cats Desktop **Check for Update** in an existing unsigned preview to install
0.3.0. Existing conversations, provider selections and user data do not require
a reset. Runtime remains 0.1.24, pinned to
`29ef46443c81d8d0e50944a052db882a18668376`. The bundled Usage App is 0.2.1,
which declares Platform 0.3.x compatibility with the same SDK 1.2 contract.
Its [immutable release](https://github.com/cats-inc/cats-apps/releases/tag/usage-v0.2.1)
comes from source `df1c57168c98a6a83fffb54f58ad298a1b769511`; the Desktop lock
pins its published SHA-256
`6b8160e548488f30c741cadd4726b55fa18f8c0a324d48ac0cbc6ea143788f24`.
Dispatch the manual Desktop workflow with `tag=v0.3.0` and that exact
`runtime_ref`. Windows x64 NSIS, macOS universal DMG/updater ZIP and Linux arm64
DEB publish only after all packaging and update-asset gates succeed.

Validation: the merged conversation-cache change passed full CI (4,588 tests,
56 skipped) and isolated renderer navigation checks. The pinned Runtime release
preflight passed. The version candidate requires full PR CI and the
three-platform unsigned release workflow. Verify public update discovery after
publication; the installed upgrade/restart remains user acceptance.

Release preparation passed 118 focused package/compatibility/release tests,
Desktop host and UI-test builds, plus independent compatibility review. Usage's
docs/tests/build release workflow passed; its downloaded digest, lock and
provenance agree. Platform fixtures use the current host version while explicit
incompatibility and caret-boundary tests retain their fixed assertions.

Deprecations: none. This remains an unsigned GitHub prerelease. This release
was explicitly requested; future version bumps still need a new request.

## 2026-09-18 (0.2.12 unsigned preview)

### Keep provider/model pickers available and recover automatically

Behavior change:

Chat, Settings and first setup's Catlas picker retain successful provider/model
data across tray idle and refresh failures. Initial loading and recovery use an
animated indicator with automatic retry. Raw timeout/auth messages, Retry and
Open Runtime Setup actions are removed from these pickers. Base and advanced
catalogs recover independently; confirmed selection/auth changes still clear
retained data. First setup also contains optional prefetch failures so recovery
does not leave an unhandled exception.

This preview includes the merged Copilot and Cursor fixed presets, OpenCode and
Kilo curated shortlists, and Runtime's corrected Muse effort menus. Existing
user-curated catalog overrides retain their normal precedence.

Migration steps:

Use Cats Desktop **Check for Update** in an existing unsigned preview to install
0.2.12. Provider selections and user data do not require a reset. Runtime remains
0.1.24, pinned to `03d3e1786b49de66b74b55a8c478db96f9721d6b`; the bundled Usage
App remains 0.2.0. Dispatch the manual Desktop workflow with `tag=v0.2.12` and
that exact `runtime_ref`. Windows x64 NSIS, macOS x64 DMG/updater ZIP and Linux
arm64 DEB publish only after all packaging and update-asset gates succeed.

Validation: provider recovery and first-setup regressions, isolated picker
visual checks, merged Platform CI and the pinned Runtime release preflight
passed. The version candidate requires full PR CI plus the three-platform
unsigned release workflow. Check public update discovery after publication;
the installed upgrade/restart remains user acceptance.

Deprecations: manual recovery actions inside provider/model pickers are removed.
This remains an unsigned GitHub prerelease. This release was explicitly
requested; future version bumps still need a new request.

## 2026-09-17 (0.2.11 unsigned preview)

### Restore Desktop onboarding cards and clean-machine preparation

Behavior change:

Desktop onboarding again uses its original classified cards and Show more,
with visible Node.js/npm preparation before any provider is selected. Node/npm,
npm prefix/PATH and GitHub CLI background checks run independently of provider
selection and retain their individual results. Installation remains explicit;
provider scans remain limited to the saved selection. Fresh helper checks find
newly installed commands and verify both Node and npm after installation.

Onboarding and Settings show short statuses and useful next actions, with
technical diagnostics and maintenance inside collapsed details. Checking one
tool no longer erases another tool's prerequisite status, including recovery.
This preview also includes the merged Grok 4.6/4.5 catalog and picker correction,
without inventing an upstream default marker.

Migration steps:

Use Cats Desktop **Check for Update** to install the 0.2.11 unsigned preview.
Existing provider selections and user data do not require a reset. Runtime
remains 0.1.24, pinned to `580f1c9be3a5158fb8967157900629062c9ea020`, with the
existing Usage 0.2.0 lock. The manual Desktop workflow uses `tag=v0.2.11` and
that exact `runtime_ref`; it publishes Windows x64, macOS x64 and Linux arm64
only after all release checks pass.

Validation: 98 focused cases, affected host/renderer builds and typechecks,
isolated onboarding/Settings browser checks, and independent review passed.
Required full PR CI and three-platform packaging/asset validation gate this
publication. Physical provider installation and sign-in remain user acceptance.

Deprecations: none. This remains an unsigned preview. The user explicitly
authorized this release; future version bumps still need a new request.

## 2026-09-17 (0.2.10 unsigned preview)

### Let first-run Catlas setup read provider catalogs before login

Behavior change:

The second setup step could show `Authentication is required.` and disable the
provider/model selectors even after Runtime setup was ready. The first Admin
session is created only at final submission, but the picker had called catalog
routes that required that session. The three catalog GET routes are now allowed
only during first setup; post-setup/repair requests and mutations retain their
authentication requirements. Runtime-selected scope still limits the results.

Migration steps:

Use **Check for Update** to install the 0.2.10 unsigned preview and reopen setup.
The fix requires no reset of provider selection or user data. Runtime remains
0.1.24 at `c1a5c0ae108a155b14867f85c344a23c9a95bdbf`, with the existing Usage
0.2.0 lock. The manual Desktop workflow uses `tag=v0.2.10` and that exact
`runtime_ref`; it publishes Windows x64, macOS x64 and Linux arm64 after all
release checks pass.

Validation: the original 401 was reproduced in an isolated HTTP test. The fix
passed 49 focused auth/setup cases and an actual browser flow through both
setup steps, provider/model selection, first-Admin creation and authenticated
catalog access. Anonymous access is denied again immediately after setup.

Deprecations: none. This remains an unsigned preview.

## 2026-09-16 (0.2.9 unsigned preview)

### Shared provider onboarding and Settings

Behavior change:

Desktop onboarding and Settings > Runtime now share the provider manager.
Checkboxes express the user's chosen scope and load the saved Runtime selection;
new installations start unchecked. Apply saves the selection and optionally
runs detection. Each selected provider supports its own Detect/Install actions,
with Upgrade/Repair/previewed Uninstall where supported. Prior detection results
remain visible after save-only changes. Ollama/OpenClaw expose endpoint editing
and explicit connection checks; command presence, sign-in and connection are
separate observations.

Saving an empty or partially ready scope completes Runtime bootstrap, so Desktop
can continue to product setup without opening another setup page. Progress stays
visible until the requested operation finishes. Installing a provider verifies
that target once, rather than scanning every selected provider.

Native Windows/macOS/Linux packaged scripts incorporate the reviewed
`environment-bootstrap` changes through `752dc13`: current-version gates,
Cursor/Kiro Windows paths, isolated vendor PowerShell, Devin sharing-lock retry,
bounded old-build cleanup, truthful observed changes, and verified npm updates.
An explicit npm-provider Upgrade also updates npm in its existing prefix; Apply
and Detect do not. Explicit custom prefixes are preserved.

Migration steps:

Use Cats Desktop **Check for Update** from an unsigned preview build. Existing
provider selections and detection history are retained; review them in Settings
> Runtime. This preview packages Runtime 0.1.24 at
`c1a5c0ae108a155b14867f85c344a23c9a95bdbf` (Runtime PR #54), with the existing
Usage 0.2.0 App lock. The
[unsigned preview](https://github.com/cats-inc/cats-platform/releases/tag/v0.2.9)
was published by [run 35098915681](https://github.com/cats-inc/cats-platform/actions/runs/35098915681)
after Windows x64 NSIS, macOS x64 DMG/updater ZIP, Linux arm64 DEB, bundled-App
checks and update metadata validation passed. The public updater feed was
verified with the actual Desktop parser and resolves 0.2.9 on all three targets.

Deprecations: the separate Desktop provider editors and save-triggered global
scan path are replaced by the shared manager. WSL/Docker variants are outside
this native onboarding rollout. Physical native installation/login remains
user acceptance; automated validation uses isolated fixtures. This remains an
unsigned GitHub prerelease.

## 2026-09-16 (0.2.8 unsigned preview)

### Updated Claude/Codex catalogs and consistent defaults

Behavior change:

Claude Code 2.1.273 appears as four version-bearing choices: Opus 5 with 1M
context (default), Fable 5.1, Sonnet 5, and Haiku 4.5. The duplicate upstream
Default/Opus row is represented once. Opus, Fable, and Sonnet offer all six
observed effort levels with High as default; Haiku has no effort selector.
Desktop and Playground fallback lists now include Fable. Model/effort menus
standardize only the status marker to lowercase `(default)`, preserving the
model name's spelling and case.

The preview also includes the merged Codex 0.154.0 five-model catalog and
per-model effort defaults, Runtime's initial session discovery fixes, and the
new provider-selection bootstrap flow. Provider inventory and ordinary selectors
follow the provider targets selected in Runtime setup.

Migration steps:

Fully quit Cats and install the 0.2.8 preview normally. Desktop packages Runtime
0.1.23 at `46982a34d6964d2eee804fb60a4274ab382ea8ff` (Runtime PR #49); the existing
Usage 0.2.0 App lock remains unchanged. User-curated catalog overrides still take
precedence over the bundled example; this operator's Claude override was explicitly
approved and synchronized separately.

After both preparation PRs merge, dispatch the unsigned preview with `tag=v0.2.8`
and `runtime_ref=46982a34d6964d2eee804fb60a4274ab382ea8ff`. The workflow creates
the tag and publishes Windows
x64 NSIS, macOS x64 DMG/updater ZIP, and Linux arm64 DEB after all packaging and
asset-validation gates pass. npm packages use the existing `next` channel.

Deprecations: none. This remains an unsigned GitHub prerelease.

## 2026-09-16 (0.2.7 unsigned preview)

### Complete setup again after resetting all data

Behavior change:

Resetting all data now clears the previous local Admin, linked identities,
memberships, browser/mobile sessions, and login throttles alongside chat/core
setup state. Previously the remaining Admin made the second setup step fail
with `already_complete` when opening Cats, whether Catlas was enabled or skipped.
The reset confirmation now describes account and session removal.

Reset and setup completion share one serialized operation. Reset still requires
an authenticated Admin and CSRF token when an account remains but the setup
timestamp is missing. An auth-reset write rejection restores the previous
chat/core snapshot, and unexpected reset failures return a safe error message.

Migration steps:

Fully quit Cats and install the 0.2.7 preview normally. Upgrading does not itself
clear accounts: an installation already stuck after a reset on an older preview
needs another authenticated reset to remove its leftover Admin.

Desktop packages Runtime 0.1.22 at
`af2793ff6d50163efac65418d0deda7ff7f7eb9f`, with the existing locked Usage 0.2.0
archive. After merge, manually dispatch the Desktop release workflow with
`tag=v0.2.7` and that exact Runtime commit. The workflow creates the preview tag
and publishes Windows x64 NSIS, macOS x64 DMG/updater ZIP, and Linux arm64 DEB
only after all packaging and asset-validation gates pass.

Deprecations: none. This remains an unsigned GitHub prerelease.

## 2026-09-15 (0.2.6 unsigned preview)

### Passive provider detection at login

Desktop accepts installed, unverified provider targets as usable and preserves
their diagnostic warnings, matching the Runtime's shared passive detection policy.
The first-run Windows Ollama audit reads file version metadata without starting
the provider. Runtime background CLI/ACP checks and discovery no longer execute
providers to inspect versions, help, or session lists.

Desktop 0.2.6 packages Runtime 0.1.22 with the corresponding fix. The preview
workflow selects its exact merged Runtime commit. No migration or global
provider settings change is required. See the
[incident and validation record](../../cats-runtime/docs/research/2026-08-27-cline-self-update-and-probe-concurrency.md).

Deprecations: none.

## 2026-09-11 (0.2.5 unsigned preview)

### Multi-CLI quota queries and the separated runtime skill library

Behavior change:

Desktop selects the published Usage 0.2.0 archive with App SDK 1.2.0 and Runtime
commit `91bba98e2e621ec3124130b7c79fdc6c3ab7ca19`. The App lock pins SHA-256
`7d5455bb6b484b731becbc69b469e649fbfc433cf015586e0022c3045974c04e`
from Apps source commit `1affcf38e427f636e1eedb45bf3d1ac4e78eeb4f`.
Alongside Codex, Usage offers explicit Copilot, Claude Code and Antigravity
(`agy`) quota queries when Runtime advertises support. It preserves native
request quantities, unlimited entitlements, unknown values, stale observations
and independent provider/instance cooldowns. Opening or polling the dashboard
does not query accounts. Runtime invokes the configured native CLI only: no
credential extraction, Cats-originated provider API requests or model turns.

Kiro remains unenabled pending authenticated success evidence. Native Windows
CLI queries were live-verified; native macOS/Linux live queries and WSL/Docker
query transports remain unverified/unsupported respectively.

This preview includes the merged skill-root alignment: Desktop stages the
Runtime product library from `runtime-skills/`, not developer `skills/`.
cats-one's developer-workspace changes are merged but are not a Desktop sidecar.

Migration steps:

Fully quit Cats and install the 0.2.5 preview normally. The host activates the
bundled Usage update offline with no separate download, extraction or file move.
Settings, conversations and App data are retained, along with explicit disabled
or uninstalled App choices. This release task does not update the operator's
installed Desktop or modify its profile.

Deprecations:

None. This is an unsigned GitHub prerelease, not a signed stable distribution.
After this preparation merges, dispatch the Desktop release workflow with
`tag=v0.2.5` and the exact Runtime commit above. Let the workflow create its tag;
do not push a Desktop tag into the signed release path. The matrix is Windows
x64 (NSIS), macOS x64 (DMG/updater ZIP) and Linux arm64 (DEB). Each build must
verify actual bundled App bytes and temporary-profile offline activation before
publication. Those gates do not claim interactive native-installer acceptance.

## 2026-09-11 (0.2.4 unsigned preview)

### Explicit Codex quota refresh in bundled Usage

Behavior change:

Desktop bundles Usage 0.1.1 with App SDK 1.1 and Runtime commit
`603afdc2f9e46b31b56b0223f6a3f0690b5af76f`. The source-controlled App lock
pins the published archive's exact version, download URL and SHA-256.
Usage adds a Codex-only **Query latest quota / 查詢最新額度** button, showing
the provider's actual window duration, remaining percentage and reset time.
Opening the dashboard and its periodic snapshot refresh remain passive.

An explicit click uses the configured native Codex CLI's App Server stdio
`account/rateLimits/read` operation. Cats does not extract local CLI credentials
or issue its own provider HTTP request, and the query does not start a model
turn. Failed queries retain the last observation, and a 60-second cooldown
prevents repeated requests. WSL/Docker transports return unsupported; native
Windows was live-verified, while native macOS/Linux live validation remains open.

Migration steps:

Fully quit Cats and install the 0.2.4 preview normally. Desktop activates its
bundled Usage package offline; no separate App download, extraction or file move
is needed. Existing settings, conversations and App data are retained, as are
explicit disabled/uninstalled App choices. This release task does not update
the operator's installed Desktop automatically.

Deprecations:

None. This is an unsigned GitHub prerelease, not a signed stable distribution.
After this preparation is merged, manually dispatch the Desktop release workflow
with `tag=v0.2.4` and the exact Runtime commit above. Let that workflow create the
preview tag; do not push a Desktop version tag into the signed release path.
The release matrix remains Windows x64 (NSIS), macOS x64 (DMG/updater ZIP), and
Linux arm64 (DEB). Each build must pass the actual-resource/offline-App verifier
before publication; these checks are not interactive native-installer acceptance.

## 2026-09-10 (0.2.3 unsigned preview)

### App renderer loading recovery

Behavior change:

Fix the Windows single-file sidecar's SDK resource lookup by preserving its
package import during bundling. Version 0.2.2 inlined that module, making a valid
installed Usage archive fail to render with HTTP 503 because the SDK was read
from the wrong directory. Add a production-bundler regression test and an
installer-resource gate for this exact failure.

App startup now has a 15-second renderer/SDK deadline and a localized retry button.
Failed initialization and late responses from disposed attempts cannot leave a
permanent loading placeholder or replace a newer attempt. This is a host change;
no Usage package reinstall is required. Desktop still pins Usage 0.1.0 and the
same Runtime commit as 0.2.2.

Migration steps:

Fully quit Cats, then install the 0.2.3 preview over the existing installation.
Settings, conversations and App data remain in the existing user profile; do not
uninstall or delete that profile. No manual App extraction or file move is needed.
The published 0.2.2 installer is unchanged. Direct installed-window acceptance is
separate from the automated package and isolated browser/Electron checks.

Deprecations:

None. Merge this version bump before manually dispatching the Desktop release
workflow with tag `v0.2.3` and Runtime commit
`0345d319cf2f97ea51a482dd6932b34576a491b3`. Let the workflow create the preview
tag; do not push it directly into the signed stable release path.

## 2026-09-10 (0.2.2 unsigned preview)

### Usage is included as a version-pinned utility

Behavior change:

Desktop includes the independently released Usage 0.1.0 package selected by an
exact version, release asset URL and SHA-256. On first launch, Platform validates
and installs the bundled package offline, enables it and shows Usage in Lobby's
Apps section. Users do not separately download, move or extract the utility.
The packaged App/config/SDK roots now agree with Electron's resource layout.
Release jobs verify the actual unpacked resources and temporary-profile offline
activation on Windows, macOS and Linux before publishing the preview.

Usage reads the bundled Runtime's cached usage snapshot. Token/currency totals,
passive Claude/Codex quota reports, freshness and offline state are available;
active account polling and persistent usage history are not. Missing reports do
not mean zero usage or a full allowance.

Migration steps:

Install Desktop normally. Existing disabled/uninstalled App choices remain in
effect. No manual App migration is required. The release matrix is Windows x64
(NSIS), macOS x64 (DMG/updater ZIP), and Linux arm64 (DEB). Automated resource and
activation checks are not full interactive native-installer acceptance tests.

Deprecations:

None. This remains an unsigned prerelease, not a signed stable distribution.
Merge the version bump before manually dispatching the Desktop release workflow
with tag `v0.2.2` and the exact merged Runtime commit. Let the workflow create the
tag; pushing that tag directly selects the signed stable workflow instead.

## 2026-09-05 (0.2.1)

### Muse appears in the provider list without a relaunch

Behavior change:

The 0.2.0 preview left Meta Muse out of the desktop provider list on hosts that
had it installed. The bundled runtime inherited a PATH captured before the muse
installer ran — the installer writes its directory into the User PATH in the
registry, which no already-running process picks up — so it could not resolve
`muse`, reported it as degraded, and the desktop filtered it out.

The runtime bundled with 0.2.1 resolves a provider from the directory its own
installer uses when PATH cannot see it, so Muse shows up as ready immediately
after install. On Windows it also runs the recorded `muse-bin-<version>.exe`
directly instead of going through the `muse.cmd` launcher, which removes a
console flash on every launch from the desktop and roughly four seconds of
launcher startup from every probe and turn.

Migration steps:

None. If you installed Muse and did not see it, this build is the fix; no
relaunch or PATH change is needed.

Deprecations:

None.

## 2026-09-05

### Meta Muse joins the provider set and Aider is removed

Behavior change:

Meta's Muse CLI (`muse`) is now a fully supported provider. Packaged setup can
install, detect, upgrade, and uninstall it on Windows, macOS, and Linux, it
appears in the onboarding CLI grid, and it is selectable as an execution target
with model and reasoning-effort controls. Sessions run headless through
`muse exec --json` and resume with their history intact.

Aider is removed. It could be installed and detected but never executed, so it
was hidden from the onboarding grid and absent from the execution catalog. Its
installers, setup assets, and packaging entry are gone.

Two limits are worth knowing before selecting Muse:

- Muse reports no token usage at all, so metering and cost surfaces stay empty
  for this provider. This is a limit of the CLI, not of the integration.
- Muse exposes no per-tool allowlist, only three capability switches (writes,
  shell, web tools). A tool allowlist that names part of one of those groups is
  refused rather than silently widened to the whole group.

Migration steps:

If you use Aider through Cats, install it yourself from
https://aider.chat/install.sh; Cats no longer manages it. Nothing else changes
for existing providers.

To use Muse, install it from packaged setup and run `muse login` once. The
credential is stored in `~/.config/muse/auth.json`; there is no API-key
environment variable that substitutes for that account sign-in.

Deprecations:

Aider is removed rather than deprecated. The `aider` provider id no longer
resolves anywhere in setup, packaging, or the execution catalog.

## 2026-09-02

### Tray update checks refresh stale results

Behavior change:

Choosing **Check for Updates** from the system tray now performs a fresh
provider query after a prior `up_to_date` or `failed` result. Previously, a
long-running Desktop process replayed the earlier informational dialog, so a
release published after that check remained invisible from the tray even
though `Settings > Desktop > App updates` found it correctly.

Migration steps:

None.

Deprecations:

None.

### The legacy `/api/setup/complete` bootstrap route is removed

Behavior change:

`POST /api/setup/complete` — the original Chat-owned onboarding route that
created a Boss Cat and set `setupCompleteAt` — is removed. It could complete
setup without creating an Admin, which was a second bootstrap path around the
first-admin invariant added earlier the same day. `POST /api/platform/setup/complete`
is now the only setup-completion route, and it always creates the first local
Admin.

`POST /api/setup/reset` is unchanged and still used by Settings.

Deprecations:

The route, its renderer client (`completeSetup` in the shared and Chat renderer
setup APIs), and its pre-auth public-route exception are gone. `completeSetup`
had no caller left in the renderer.

Migration steps:

Anything still calling `POST /api/setup/complete` must move to
`POST /api/platform/setup/complete` and send `adminIdentifier` and
`adminPassword`. Two behavior differences matter: the platform route rejects a
`bossCatName` field because the Guide Cat name is system-managed, and it does
not create a Boss Cat. Assign one afterwards through `POST /api/cats` with
`makeBoss: true`, or `PATCH /api/cats/:id` with `makeBoss: true`.

### First Admin is always local, and Google is linked from Settings

Behavior change:

Setup now requires an Admin identifier and password. `/api/platform/setup/complete`
rejects a missing or partial pair with `400 invalid_admin_credentials` before it
writes any owner, Guide Cat, setup, or auth state, so a workspace can no longer
reach `setupCompleteAt` without a local Admin. During the promotion period an
Admin password must contain 8 to 256 Unicode code points; Cats applies no
uppercase/lowercase/digit/symbol rule and accepts spaces and password-manager
output. Length is counted in code points, so an emoji counts once.

First-admin creation is serialized and rechecks "no Admin exists" inside the
same auth-state write. Two concurrent submissions now produce exactly one
Admin; the loser receives `409 already_complete` and creates nothing. Auth
state is written before the chat/core snapshot and rolled back if that snapshot
fails.

`Settings > General > Account` now reports real login-method state and owns the
Google lifecycle. Linking or unlinking Google requires re-entering the local
password: the server issues a single-use action grant, valid for five minutes
and bound to the account, browser session, and purpose, which the browser sends
in `X-Cats-Auth-Action`. A stolen session and CSRF token are no longer enough
to attach a Google identity. A verified Google email must match the account
email; an account created with a non-email handle adopts the verified address
on its first successful link. Unlinking refuses to leave the account without a
local password, and on success revokes every other browser and mobile session
for that account while keeping the device that performed it signed in.

Ordinary Google login is unchanged in intent and stricter in practice: it
resolves only an already-linked Google `sub` and no longer rewrites the Cats
account email from the provider.

Deprecations:

`POST /api/auth/google/setup` — the standalone Google-only first-admin route —
is removed along with its renderer wrapper, domain helper, and public-route
exception. It had no supported setup UX. `/api/auth/google/link` and the new
`/api/auth/google/unlink` are protected routes now, not pre-auth ones.

Migration steps:

None for existing workspaces: an already-created Admin keeps working, and a
linked Google identity is unaffected. Operators automating first-run setup must
add `adminIdentifier` and `adminPassword` to their
`/api/platform/setup/complete` request body.

## 2026-08-05

### Desktop runtime setup opens in an authenticated system browser

Behavior change:

Desktop links to Cats Runtime setup, dashboard, and playground surfaces once
again open in the user's system browser instead of replacing the current
Electron page. Before opening the browser, the authenticated Desktop renderer
requests a 30-second, single-use handoff. The platform stores only its hash,
consumes it before issuing a separate HttpOnly browser session cookie, and
redirects to the allow-listed Runtime surface. Replays, expired handoffs,
non-Runtime return paths, and open redirects are rejected. The final Runtime
URL contains no handoff credential.

Migration steps:

None. The system browser receives its own Cats session the first time a
Desktop Runtime link is opened.

Deprecations:

None.

## 2026-08-04

### Every platform entrypoint provisions its first-run auth secret

Behavior change:

Clean `cats-platform`, `cats-one`, local dev, and packaged Desktop starts no
longer require an operator-created `.env` before the first-admin setup form can
complete. When no explicit `CATS_AUTH_SESSION_SECRET` is configured, the
platform server generates a 256-bit secret, persists it in the user-local
platform config directory, and reuses it across launches. Persistence uses an
atomic no-clobber publish so concurrent hosts converge on one value;
filesystems without hard-link support use an exclusive-copy fallback, while
permission errors remain fail-closed. Invalid files are quarantined and
regenerated, and stale temporary/invalid artifacts are cleaned during
provisioning. Direct CLI users receive an actionable path on stderr; Desktop
captures the same sidecar diagnostics and keeps real I/O failures on the
retryable bootstrap page. First-admin configuration failures use a safe
`503 configuration_error`, and unexpected pre-auth setup failures no longer
return raw exception messages, including failures caught by the server-level
request handler. Platform-launched project processes and shell helpers strip the
auth secret, runtime API key, Telegram credentials, and ngrok auth tokens from
their environments. The Windows installer smoke check honors custom
Desktop/platform data roots.

Migration steps:

None. Existing explicit secrets remain authoritative and are not overwritten.
Clustered or ephemeral deployments should configure their own shared
`CATS_AUTH_SESSION_SECRET`; single-host installs can keep the generated value.

Deprecations:

None.

### Desktop runtime setup links retain the authenticated app session

Behavior change:

Desktop links that open same-origin Cats surfaces in a new window, including
`/runtime/setup`, now navigate inside the authenticated Electron window. They
no longer open the system browser without the Desktop session cookie and fail
with `E_UNAUTHENTICATED`. Different-origin HTTP(S) links continue to use the
system browser, and unsupported URL schemes remain blocked.

Migration steps:

None.

Deprecations:

None.

## 2026-05-10

### Platform auth rollout in progress

Behavior change:

PLAN-089 server-side auth foundations now include the global route gate.
Browser local login/logout/status and Cats Mobile bearer login/logout/status
routes exist, setup-complete missing/corrupt auth state enters a constrained
repair path through `POST /api/auth/repair/first-admin`, and protected
Chat/Work/Code/Core/runtime/shell/transport APIs reject unauthenticated
requests before product dispatch. Setup-complete unauthenticated app-shell
reads return only the minimal setup/auth bootstrap envelope.

Migration steps:

Set `CATS_AUTH_SESSION_SECRET` before testing first-admin local login or mobile
bearer sessions. Keep `CATS_AUTH_ALLOWED_BROWSER_ORIGINS` explicit for every
trusted browser origin that may submit setup/login/repair/Google credential
POST requests.

Do not rely on `CATS_AUTH_ENABLED=false`; it is an unsafe dev/test escape hatch
and is rejected after `setupCompleteAt` exists. When an operator forgets the
only admin credential, delete only
`<platform-state-dir>/auth-state.local.json`, restart, and complete repair from
the one-time token written to
`<platform-state-dir>/auth-recovery-token.local.txt`. Deleting the auth state
file removes accounts, identities, memberships, and sessions, but leaves
product data intact.

Bounded aggregate login cooldowns no longer require auth-state deletion for
recovery. Operators can clear throttle state through the authenticated
admin+CSRF route or the one-time recovery token.

Cats Mobile now keeps Google login separate from browser GIS. The mobile
client discovers public mobile Google client ids from `/api/mobile/auth/status`,
starts a mobile OIDC flow, posts the resulting ID token to
`/api/mobile/auth/google/login`, and receives a mobile bearer token only after
the server verifies the token against `CATS_AUTH_GOOGLE_MOBILE_AUDIENCES` and
the per-attempt nonce.

Downstream tooling may key on these pinned error codes: `E_UNAUTHENTICATED`
for `401`, `E_FORBIDDEN` for plain authorization failures, and
`E_CSRF_MISMATCH` for Cats synchronizer CSRF failures.

Deprecations:

None in this slice.

## 2026-04-30

### Chat routing after ADR-091

Behavior change:

Existing non-direct participant chats changed routing behavior: a no-mention
user turn now enters the orchestrator first instead of auto-dispatching to
`defaultRecipientId`. Direct/private lanes still route unmentioned turns to the
direct participant, and explicit `@mention` routing is unchanged.

Migration steps:

Operators with older local rooms should mention the intended participant or
choose a per-turn audience when they want a specific Cat to answer first.

Deprecations:

None.
