import { spawn } from 'node:child_process';
import { readLocalCatalogInformation } from '../../platform/runtime/localCatalogProjection.js';
import type { IncomingMessage } from 'node:http';
import { access, readFile, readdir, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { resolveBossCatEvidenceDataDir } from '../../products/chat/state/bossCatSurface.js';
import { createPlatformChildProcessEnv } from '../../shared/platformChildProcessEnv.js';
import { resolvePlatformPackageRoot } from '../../shared/platformPaths.js';
import type { ResolvedServerDependencies } from './contracts.js';
import { routeAppPackageApi } from './appPackageRoutes.js';
import { hasDesktopAppAuthority } from '../../platform/apps/desktopAuthority.js';
import { summarizePlatformIngress } from './platformIngressSummary.js';
import { routePluginApi } from './pluginRoutes.js';
import { routeMobileAuthApi } from './mobileAuthRoutes.js';
import { routeMobileManifestApi } from './mobileManifestRoutes.js';
import { routePlatformAuthApi } from './authRoutes.js';
import {
  evaluatePlatformAuthGate,
  sendPlatformAuthGateRejection,
} from './authGate.js';
import { routePlatformSetupApi } from './platformSetupRoutes.js';
import { routeNativeGoogleAuth } from './nativeGoogleRoutes.js';
import {
  handleRuntimeApiProxyRoute,
  handleRuntimeSurfaceRoute,
} from './runtimeSurfaceProxy.js';

import { routeCoreApi } from '../../core/api/index.js';
import {
  handleAdvancedProviderModels,
  handleProviderModels,
  handleProviderRegistry,
  handleRefreshProviderCatalogs,
} from '../../server/routes/providers.js';
import {
  handleProviderCapabilityBootstrapAction,
  handleProviderCapabilityBootstrapRead,
  handleProviderCapabilityBootstrapWrite,
} from '../../server/routes/providerCapabilityBootstrap.js';
import {
  handleTelegramDiagnostics,
  handleTelegramOwnerAction,
  handleTelegramPollingReconnect,
  handleTelegramPollingStatus,
  handleTelegramStatus,
  handleTelegramWebhook,
} from '../../server/routes/telegram.js';
import {
  matchRoute,
  readJsonBody,
  type RouteAuthContext,
  sendBinary,
  sendJson,
  sendMethodNotAllowed,
} from '../../shared/http.js';
import { routeChatApi } from '../../products/chat/api/index.js';
import { currentProviderBindings } from '../../products/chat/api/providerInteractionBindings.js';
import { routeProviderInteractions } from '../../products/shared/api/providerInteractions.js';
import { routeDesktopControl } from '../../platform/desktopControl/routes.js';
import { routeCodeApi } from '../../products/code/api/index.js';
import { routeArtifactCanvasApi } from '../../products/shared/artifactCanvas/api.js';
import { routeWorkApi } from '../../products/work/api/index.js';
import { routeEntitySubscriptionApi } from './subscribeRoutes.js';
import {
  buildPlatformAuthBootstrapEnvelope,
  PLATFORM_AUTH_ERROR_CODES,
  resolveEffectivePlatformAuthGateMode,
  resolvePlatformAuthReadiness,
} from '../../platform/auth/index.js';
import {
  getAppLifecycleContract,
  getAppOperationalStatus,
  getAppReadinessSnapshot,
  getAppShutdownContract,
} from './startup.js';

type PlatformAuthGateHandlingResult =
  | { handled: true }
  | { handled: false; auth: RouteAuthContext | null };

// npm's Unix bin entry is a symlink under node_modules/.bin. Locate assets
// through the package module (or Desktop's package override), not argv[1].
const WEB_BUILD_ROOT = path.join(resolvePlatformPackageRoot(), 'build', 'renderer');
const MIME_TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

async function handleHealth(
  dependencies: ResolvedServerDependencies,
  response: import('node:http').ServerResponse,
): Promise<void> {
  const runtime = await dependencies.shared.runtimeClient.getHealth();
  const now = dependencies.shared.now?.() ?? new Date();
  const appStatus = getAppOperationalStatus(dependencies.shared.startup);
  const readiness = getAppReadinessSnapshot(dependencies.shared.startup);
  const status = appStatus.status === 'unavailable'
    ? 'unavailable'
    : runtime.reachable
      ? appStatus.status
      : 'degraded';
  const summary = !runtime.reachable && appStatus.status === 'ok'
    ? 'Cats app server is ready, but cats-runtime is unreachable.'
    : appStatus.summary;

  sendJson(response, readiness.ready ? 200 : 503, {
    service: 'cats-platform',
    status,
    summary,
    timestamp: now.toISOString(),
    version: dependencies.shared.startup.version,
    contract: getAppLifecycleContract(dependencies.shared.startup),
    readiness,
    startup: {
      contractVersion: dependencies.shared.startup.contractVersion,
      mode: dependencies.shared.startup.mode,
      managedBy: dependencies.shared.startup.managedBy,
      phase: dependencies.shared.startup.phase,
      readySignal: dependencies.shared.startup.readySignal,
      ready: readiness.ready,
      pid: dependencies.shared.startup.pid,
      startedAt: dependencies.shared.startup.startedAt,
      address: dependencies.shared.startup.address,
      shutdownReason: dependencies.shared.startup.shutdownReason,
      lastEvent: dependencies.shared.startup.lastEvent,
    },
    shutdown: getAppShutdownContract(dependencies.shared.startup),
    runtime,
  });
}

async function tryServeWebAsset(
  pathname: string,
  response: import('node:http').ServerResponse,
): Promise<boolean> {
  const requestedPath = pathname === '/' ? '/index.html' : pathname;
  const resolvedPath = path.resolve(WEB_BUILD_ROOT, `.${requestedPath}`);

  if (!resolvedPath.startsWith(WEB_BUILD_ROOT)) {
    return false;
  }

  const fallbackIndexPath = path.join(WEB_BUILD_ROOT, 'index.html');
  const candidatePath = path.extname(resolvedPath) ? resolvedPath : fallbackIndexPath;

  try {
    await access(candidatePath);
    const fileBody = await readFile(candidatePath);
    const extension = path.extname(candidatePath);
    sendBinary(
      response,
      200,
      fileBody,
      MIME_TYPES[extension] ?? 'application/octet-stream',
    );
    return true;
  } catch {
    if (candidatePath !== fallbackIndexPath) {
      try {
        await access(fallbackIndexPath);
        const fileBody = await readFile(fallbackIndexPath);
        sendBinary(response, 200, fileBody, MIME_TYPES['.html']);
        return true;
      } catch {
        return false;
      }
    }

    return false;
  }
}

async function handleShellBrowse(
  url: URL,
  response: import('node:http').ServerResponse,
): Promise<void> {
  const requestedPath = url.searchParams.get('path')?.trim() ?? '';
  const resolvedPath = path.resolve(requestedPath || os.homedir());
  const payload = {
    current: resolvedPath,
    parent: path.dirname(resolvedPath),
    entries: [] as Array<{ name: string; path: string }>,
    error: undefined as string | undefined,
  };

  try {
    const targetStats = await stat(resolvedPath);
    if (!targetStats.isDirectory()) {
      payload.error = `Not a directory: ${resolvedPath}`;
      sendJson(response, 200, payload);
      return;
    }

    const directoryEntries = await readdir(resolvedPath, { withFileTypes: true });
    payload.entries = directoryEntries
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
      .sort((left, right) => left.name.localeCompare(right.name))
      .map((entry) => ({
        name: entry.name,
        path: path.join(resolvedPath, entry.name),
      }));
    sendJson(response, 200, payload);
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error
      ? String(error.code)
      : '';
    payload.error = code === 'ENOENT'
      ? `Not a directory: ${resolvedPath}`
      : `Cannot read directory: ${resolvedPath}`;
    sendJson(response, 200, payload);
  }
}

async function handleShellInspectPath(
  url: URL,
  response: import('node:http').ServerResponse,
): Promise<void> {
  const requestedPath = url.searchParams.get('path')?.trim() ?? '';
  if (!requestedPath) {
    sendJson(response, 200, { path: '', isDirectory: false, isRepo: false, repoRoot: null });
    return;
  }
  const resolvedPath = path.resolve(requestedPath);

  try {
    const targetStats = await stat(resolvedPath);
    if (!targetStats.isDirectory()) {
      sendJson(response, 200, {
        path: resolvedPath,
        isDirectory: false,
        isRepo: false,
        repoRoot: null,
      });
      return;
    }
  } catch {
    sendJson(response, 200, {
      path: resolvedPath,
      isDirectory: false,
      isRepo: false,
      repoRoot: null,
    });
    return;
  }

  const repoRoot = await findGitRepoRoot(resolvedPath);
  const branch = repoRoot ? await readGitBranch(repoRoot) : null;
  sendJson(response, 200, {
    path: resolvedPath,
    isDirectory: true,
    isRepo: repoRoot !== null,
    repoRoot,
    branch,
  });
}

async function findGitRepoRoot(startPath: string): Promise<string | null> {
  let current = startPath;
  while (true) {
    try {
      await access(path.join(current, '.git'));
      return current;
    } catch {
      // fall through
    }
    const parent = path.dirname(current);
    if (parent === current) {
      return null;
    }
    current = parent;
  }
}

async function readGitBranch(repoRoot: string): Promise<string | null> {
  try {
    const gitPath = path.join(repoRoot, '.git');
    const gitStats = await stat(gitPath);
    let gitDir = gitPath;
    if (gitStats.isFile()) {
      // Linked worktree: `.git` is a file of the form `gitdir: <absolute-or-relative-path>`.
      const pointer = (await readFile(gitPath, 'utf8')).trim();
      const match = pointer.match(/^gitdir:\s*(.+)$/u);
      if (!match) {
        return null;
      }
      const pointerPath = match[1]!.trim();
      gitDir = path.isAbsolute(pointerPath) ? pointerPath : path.resolve(repoRoot, pointerPath);
    }
    const head = (await readFile(path.join(gitDir, 'HEAD'), 'utf8')).trim();
    const refMatch = head.match(/^ref:\s*refs\/heads\/(.+)$/u);
    if (refMatch) {
      return refMatch[1]!.trim();
    }
    if (/^[0-9a-f]{7,40}$/u.test(head)) {
      return head.slice(0, 7);
    }
    return null;
  } catch {
    return null;
  }
}

async function handleShellOpenFolder(
  request: IncomingMessage,
  response: import('node:http').ServerResponse,
): Promise<void> {
  try {
    const body = await readJsonBody<{ path: string }>(request);
    const folderPath = body.path?.trim();
    if (!folderPath) {
      sendJson(response, 400, { error: 'path is required' });
      return;
    }
    const stats = await stat(folderPath);
    if (!stats.isDirectory()) {
      sendJson(response, 400, { error: 'path is not a directory' });
      return;
    }
    const [command, args] = process.platform === 'win32'
      ? ['explorer', [folderPath]]
      : process.platform === 'darwin'
        ? ['open', [folderPath]]
        : ['xdg-open', [folderPath]];
    const child = spawn(command, args, {
      detached: true,
      env: createPlatformChildProcessEnv(),
      stdio: 'ignore',
    });
    child.unref();
    sendJson(response, 200, { opened: folderPath });
  } catch {
    sendJson(response, 400, { error: 'failed to open folder' });
  }
}

async function handlePlatformAuthGate(
  request: IncomingMessage,
  response: import('node:http').ServerResponse,
  url: URL,
  method: string,
  dependencies: ResolvedServerDependencies,
): Promise<PlatformAuthGateHandlingResult> {
  if ((url.pathname === '/api/apps' || url.pathname.startsWith('/api/apps/') || url.pathname === '/api/platform/ingress')
    && hasDesktopAppAuthority(request, dependencies.shared.desktopAppsKey)) {
    return { handled: false, auth: null };
  }
  const { auth } = dependencies.shared.config;
  const [core, authStateStatus] = await Promise.all([
    dependencies.shared.coreStore.readCore(),
    dependencies.shared.authStore.readStateStatus(),
  ]);
  const effectiveMode = resolveEffectivePlatformAuthGateMode({
    configuredMode: auth.mode,
    host: dependencies.shared.config.host,
    setupCompleteAt: core.setupCompleteAt,
  });
  if (effectiveMode.status === 'configuration_error') {
    sendJson(response, 503, {
      error: {
        code: PLATFORM_AUTH_ERROR_CODES.forbidden,
        message: effectiveMode.message,
      },
    });
    return { handled: true };
  }
  if (effectiveMode.status === 'unsafe_disabled') {
    return { handled: false, auth: null };
  }

  const readiness = resolvePlatformAuthReadiness({
    setupCompleteAt: core.setupCompleteAt,
    authStateStatus,
  });
  const decision = await evaluatePlatformAuthGate({
    request,
    pathname: url.pathname,
    method,
    phase: readiness.phase,
    authStore: dependencies.shared.authStore,
    auth,
    now: dependencies.shared.now,
  });

  if (!decision.allowed) {
    sendPlatformAuthGateRejection(response, decision);
    return { handled: true };
  }

  if (
    decision.policy.minimalEnvelope
    && decision.principal === null
    && readiness.phase !== 'pre_setup'
  ) {
    sendJson(response, 200, buildPlatformAuthBootstrapEnvelope({
      auth,
      host: dependencies.shared.config.host,
      port: dependencies.shared.config.port,
      setupCompleteAt: readiness.setupCompleteAt,
      authStateStatus: readiness.authStateStatus,
      now: dependencies.shared.now?.(),
    }));
    return { handled: true };
  }

  return {
    handled: false,
    auth: {
      principal: decision.principal,
      credentialKind: decision.credentialKind,
    },
  };
}

export async function routeRequest(
  request: IncomingMessage,
  response: import('node:http').ServerResponse,
  dependencies: ResolvedServerDependencies,
): Promise<void> {
  const url = new URL(
    request.url ?? '/',
    `http://${request.headers.host ?? 'localhost'}`,
  );
  const method = request.method ?? 'GET';
  const providerSelectorClient = dependencies.shared.providerSelectorClient ?? dependencies.shared.runtimeClient;

  if (url.pathname === '/health') {
    if (method !== 'GET') {
      sendMethodNotAllowed(response, ['GET']);
      return;
    }
    await handleHealth(dependencies, response);
    return;
  }

  if (await routeNativeGoogleAuth(request, response, url, dependencies)) return;
  const authGateResult = await handlePlatformAuthGate(request, response, url, method, dependencies);
  if (authGateResult.handled) {
    return;
  }

  if (url.pathname === '/api/platform/ingress' && dependencies.shared.platformIngress) {
    const ingress = dependencies.shared.platformIngress;
    const desktop = hasDesktopAppAuthority(request, dependencies.shared.desktopAppsKey);
    if (method === 'POST') {
      if (!desktop) { sendJson(response, 403, { error: 'desktop_ingress_management_required' }); return; }
      try {
        const chunks: Buffer[] = []; let length = 0;
        for await (const chunk of request) {
          length += chunk.length; if (length > 4096) throw new Error('Invalid settings.'); chunks.push(Buffer.from(chunk));
        }
        const remoteAccess = await ingress.configure(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        sendJson(response, 200, { remoteAccess }, { 'cache-control': 'no-store' });
      } catch { sendJson(response, 400, { error: 'ingress_configuration_failed', message: 'Check the settings and complete Cats sign-in setup before enabling remote access.' }); }
      return;
    }
    if (method !== 'GET') { sendMethodNotAllowed(response, ['GET', 'POST']); return; }
    const { target, legacySources, ...status } = ingress.snapshot();
    sendJson(response, 200, { ...summarizePlatformIngress({ host: dependencies.shared.config.host, port: dependencies.shared.config.port }),
      remoteAccess: { ...status, ...(desktop ? { target, legacySources } : {}) } }, { 'cache-control': 'no-store' });
    return;
  }

  const context = {
    request,
    response,
    url,
    method,
    ...(authGateResult.auth ? { auth: authGateResult.auth } : {}),
  };

  const coreContext = {
    ...context,
    dependencies: {
      coreStore: dependencies.shared.coreStore,
      taskExecutionLocator: dependencies.chat.taskExecutionLocator,
      memoryService: dependencies.chat.memoryService,
      companionStore: dependencies.chat.companionStore,
      runtimeClient: dependencies.shared.runtimeClient,
      now: dependencies.shared.now,
      resumePendingOrchestratorDispatch: dependencies.shared.resumePendingOrchestratorDispatch,
      resumeWorkflowContinuationDispatch: dependencies.shared.resumeWorkflowContinuationDispatch,
    },
  };
  if (await routeProviderInteractions({ ...context, dependencies: {
    runtimeClient: dependencies.shared.runtimeClient,
    bindings: id => currentProviderBindings(dependencies.chat.chatStore, id, dependencies.shared.coreStore),
    chatStatePath: dependencies.shared.config.chatStatePath,
  } })) return;
  if (await routeDesktopControl({ ...context, dependencies: { desktopControl: dependencies.shared.desktopControl } })) return;
  const chatContext = {
    ...context,
    dependencies: {
      mobileRemoteOrigin: dependencies.shared.platformIngress?.publicOrigin(),
      isPluginSkillAvailable: (skillId: string) => dependencies.shared.managedPlugins
        ?.inventory().availableSkills.some(skill => skill.id === skillId) ?? false,
      withPlatformDataReset: dependencies.shared.withPlatformDataReset,
      runtimeDataResetAvailable: dependencies.shared.startup.mode === 'app-managed'
        && dependencies.shared.startup.managedBy === 'cats-electron',
      resetEvidenceDirectories: [dependencies.work.evidenceDataDir, dependencies.code.evidenceDataDir,
        resolveBossCatEvidenceDataDir(dependencies.shared.config.chatStatePath)]
        .filter((directory): directory is string => typeof directory === 'string')
        .map(directory => `${directory}/evidence`),
      config: dependencies.shared.config,
      runtimeClient: dependencies.shared.runtimeClient,
      chatStore: dependencies.chat.chatStore,
      catImages: dependencies.chat.catImages,
      companionPublications: dependencies.chat.companionPublications,
      conversationProposals: dependencies.chat.conversationProposals,
      mutationGate: dependencies.chat.mutationGate,
      orchestratorChannelRouter: dependencies.chat.orchestratorChannelRouter,
      orchestratorPlannerSurface: dependencies.chat.orchestratorPlannerSurface,
      telegramRelay: dependencies.chat.telegramRelay,
      telegramRoomBridge: dependencies.chat.telegramRoomBridge,
      transportWorkGoldenPath: dependencies.chat.transportWorkGoldenPath?.port ?? null,
      pollingSupervisor: dependencies.chat.pollingSupervisor,
      telegramCommands: dependencies.chat.telegramCommands,
      telegramCommandSurfaceSync: dependencies.chat.telegramCommandSurfaceSync,
      companionStore: dependencies.chat.companionStore,
      companionActivityStore: dependencies.chat.companionActivityStore,
      memoryService: dependencies.chat.memoryService,
      eventHub: dependencies.chat.eventHub,
      providerAgentDecisionRequester: dependencies.chat.providerAgentDecisionRequester,
      providerCapabilityBootstrapConfig: dependencies.shared.providerCapabilityBootstrapConfig,
      providerCapabilityBootstrapDiagnosticSink:
        dependencies.shared.providerCapabilityBootstrapDiagnosticSink,
      externalIssueImport: dependencies.work.externalIssueImport,
      authStore: dependencies.shared.authStore,
      auth: dependencies.shared.config.auth,
      googleVerifier: dependencies.shared.googleVerifier,
      googleProofStore: dependencies.shared.googleProofStore,
      reportAuthSecurityEvent: dependencies.shared.reportAuthSecurityEvent,
      now: dependencies.shared.now,
    },
  };
  const workContext = {
    ...context,
    dependencies: dependencies.work,
  };
  const codeContext = {
    ...context,
    dependencies: dependencies.code,
  };
  const artifactCanvasContext = {
    ...context,
    dependencies: {
      coreStore: dependencies.shared.coreStore,
      policyConfig: dependencies.shared.config.artifactCanvas,
      supervisorPreviewLeaseStore: dependencies.code.livePreviewStore,
    },
  };
  const entitySubscriptionContext = {
    ...context,
    dependencies: {
      ...chatContext.dependencies,
      coreStore: dependencies.shared.coreStore,
    },
  };
  const appPackageContext = {
    ...context,
    dependencies: {
      appComponents: dependencies.shared.appComponents,
      desktopAppsKey: dependencies.shared.desktopAppsKey,
      authStore: dependencies.shared.authStore,
      config: dependencies.shared.config,
      runtimeClient: dependencies.shared.runtimeClient,
      coreStore: dependencies.shared.coreStore,
      now: dependencies.shared.now,
    },
  };
  const mobileManifestContext = {
    ...context,
    dependencies: {
      config: dependencies.shared.config,
      now: dependencies.shared.now,
    },
  };
  const authContext = {
    ...context,
    dependencies: {
      authStore: dependencies.shared.authStore,
      browserHandoffStore: dependencies.shared.browserHandoffStore,
      actionGrantStore: dependencies.shared.actionGrantStore,
      googleProofStore: dependencies.shared.googleProofStore,
      auth: dependencies.shared.config.auth,
      now: dependencies.shared.now,
      googleVerifier: dependencies.shared.googleVerifier,
      reportAuthSecurityEvent: dependencies.shared.reportAuthSecurityEvent,
      authRecoveryTokenState: dependencies.shared.authRecoveryTokenState,
      getAuthRecoveryTokenState: dependencies.shared.getAuthRecoveryTokenState,
      setAuthRecoveryTokenState: dependencies.shared.setAuthRecoveryTokenState,
      readSetupCompleteAt: async () => (await dependencies.shared.coreStore.readCore())
        .setupCompleteAt,
    },
  };

  if (url.pathname === '/api/shell/browse') {
    if (method !== 'GET') {
      sendMethodNotAllowed(response, ['GET']);
      return;
    }
    await handleShellBrowse(url, response);
    return;
  }

  if (url.pathname === '/api/shell/inspect-path') {
    if (method !== 'GET') {
      sendMethodNotAllowed(response, ['GET']);
      return;
    }
    await handleShellInspectPath(url, response);
    return;
  }

  if (url.pathname === '/api/shell/open-folder') {
    if (method !== 'POST') {
      sendMethodNotAllowed(response, ['POST']);
      return;
    }
    await handleShellOpenFolder(request, response);
    return;
  }

  if (url.pathname === '/api/provider-catalog/information') {
    if (method !== 'GET') { sendMethodNotAllowed(response, ['GET']); return; }
    sendJson(response, 200, await readLocalCatalogInformation(dependencies.shared.config));
    return;
  }

  if (await handleRuntimeSurfaceRoute(request, response, url, method, dependencies)) {
    return;
  }

  if (await handleRuntimeApiProxyRoute(request, response, url, dependencies)) {
    return;
  }

  if (await routePlatformAuthApi(authContext)) {
    return;
  }

  if (await routePlatformSetupApi(chatContext)) {
    return;
  }

  if (await routeAppPackageApi(appPackageContext)) {
    return;
  }
  if (await routePluginApi(request, response, url, dependencies.shared.managedPlugins)) return;

  if (await routeMobileAuthApi(authContext)) {
    return;
  }

  if (await routeMobileManifestApi(mobileManifestContext)) {
    return;
  }

  if (await routeCoreApi(coreContext)) {
    return;
  }

  if (await routeArtifactCanvasApi(artifactCanvasContext)) {
    return;
  }

  if (await routeEntitySubscriptionApi(entitySubscriptionContext)) {
    return;
  }

  if (await routeWorkApi(workContext)) {
    return;
  }

  if (await routeCodeApi(codeContext)) {
    return;
  }

  if (url.pathname === '/api/providers') {
    if (method !== 'GET') {
      sendMethodNotAllowed(response, ['GET']);
      return;
    }
    const force = url.searchParams.get('force') === '1';
    await handleProviderRegistry(
      { runtimeClient: providerSelectorClient },
      response,
      { force },
    );
    return;
  }

  if (url.pathname === '/api/providers/capability-bootstrap') {
    const bootstrapDependencies = {
      configPath: dependencies.shared.config.providerCapabilityBootstrapConfigPath,
      bundledExamplePath:
        dependencies.shared.config.providerCapabilityBootstrapBundledExamplePath ?? null,
      now: dependencies.shared.now ?? (() => new Date()),
      bootedConfig: dependencies.shared.providerCapabilityBootstrapConfig,
    };
    if (method === 'GET') {
      handleProviderCapabilityBootstrapRead(response, bootstrapDependencies);
      return;
    }
    if (method === 'POST') {
      const body = await readJsonBody<{ action?: unknown }>(request);
      handleProviderCapabilityBootstrapAction(response, bootstrapDependencies, body?.action);
      return;
    }
    if (method === 'PUT') {
      const body = await readJsonBody<unknown>(request);
      handleProviderCapabilityBootstrapWrite(response, bootstrapDependencies, body);
      return;
    }
    sendMethodNotAllowed(response, ['GET', 'POST', 'PUT']);
    return;
  }

  if (url.pathname === '/api/providers/models/refresh') {
    if (method !== 'POST') {
      sendMethodNotAllowed(response, ['POST']);
      return;
    }
    await handleRefreshProviderCatalogs(
      { runtimeClient: providerSelectorClient },
      response,
    );
    return;
  }

  const providerModelsMatch = matchRoute(
    url.pathname,
    /^\/api\/providers\/([^/]+)\/models$/u,
  );
  if (providerModelsMatch) {
    if (method !== 'GET') {
      sendMethodNotAllowed(response, ['GET']);
      return;
    }
    await handleProviderModels(
      response,
      {
        runtimeClient: providerSelectorClient,
      },
      providerModelsMatch[0]!,
      url.searchParams.get('instance'),
    );
    return;
  }

  const advancedProviderModelsMatch = matchRoute(
    url.pathname,
    /^\/api\/providers\/([^/]+)\/models\/advanced$/u,
  );
  if (advancedProviderModelsMatch) {
    if (method !== 'GET') {
      sendMethodNotAllowed(response, ['GET']);
      return;
    }
    await handleAdvancedProviderModels(
      response,
      {
        runtimeClient: providerSelectorClient,
      },
      advancedProviderModelsMatch[0]!,
      url.searchParams.get('instance'),
      url.searchParams.get('basis'),
    );
    return;
  }

  if (url.pathname === '/api/transports/telegram') {
    if (method !== 'GET') {
      sendMethodNotAllowed(response, ['GET']);
      return;
    }
    await handleTelegramStatus(response, {
      chatStore: dependencies.chat.chatStore,
      telegramRelay: dependencies.chat.telegramRelay,
    });
    return;
  }

  if (url.pathname === '/api/transports/telegram/diagnostics') {
    if (method !== 'GET') {
      sendMethodNotAllowed(response, ['GET']);
      return;
    }
    await handleTelegramDiagnostics(response, {
      chatStore: dependencies.chat.chatStore,
      telegramRelay: dependencies.chat.telegramRelay,
    });
    return;
  }

  const telegramWebhookMatch = matchRoute(
    url.pathname,
    /^\/api\/transports\/telegram\/webhook(?:\/([^/]+))?$/u,
  );
  if (telegramWebhookMatch) {
    if (method !== 'POST') {
      sendMethodNotAllowed(response, ['POST']);
      return;
    }
    await handleTelegramWebhook(
      request,
      response,
      {
        chatStore: dependencies.chat.chatStore,
        telegramRoomBridge: dependencies.chat.telegramRoomBridge,
        transportWorkGoldenPath: dependencies.chat.transportWorkGoldenPath?.port ?? null,
        memoryService: dependencies.chat.memoryService,
        telegramRelay: dependencies.chat.telegramRelay,
        runtimeClient: dependencies.shared.runtimeClient,
        eventHub: dependencies.chat.eventHub,
        ingressDispatcher: dependencies.chat.telegramIngressDispatcher,
        telegramCommands: dependencies.chat.telegramCommands,
        now: dependencies.shared.now,
      },
      telegramWebhookMatch[0],
    );
    return;
  }

  const telegramOwnerMatch = matchRoute(
    url.pathname,
    /^\/api\/transports\/telegram\/owners\/([^/]+)\/(reset|choose)$/u,
  );
  if (telegramOwnerMatch) {
    if (method !== 'POST') {
      sendMethodNotAllowed(response, ['POST']);
      return;
    }
    // SPEC-140: the owner's actions on a binding's Telegram owner.
    await handleTelegramOwnerAction(request, response, {
      chatStore: dependencies.chat.chatStore,
      telegramRelay: dependencies.chat.telegramRelay,
      bindingId: telegramOwnerMatch[0]!,
      action: telegramOwnerMatch[1] === 'choose' ? 'choose' : 'reset',
      roles: authGateResult.auth?.principal?.membership.roles ?? null,
    });
    return;
  }

  if (url.pathname === '/api/transports/telegram/polling') {
    if (method !== 'GET') {
      sendMethodNotAllowed(response, ['GET']);
      return;
    }
    handleTelegramPollingStatus(response, {
      pollingSupervisor: dependencies.chat.pollingSupervisor,
    });
    return;
  }

  const pollingReconnectMatch = matchRoute(
    url.pathname,
    /^\/api\/transports\/telegram\/polling\/([^/]+)\/reconnect$/u,
  );
  if (pollingReconnectMatch) {
    if (method !== 'POST') {
      sendMethodNotAllowed(response, ['POST']);
      return;
    }
    await handleTelegramPollingReconnect(response, {
      bindingId: pollingReconnectMatch[0]!,
      chatStore: dependencies.chat.chatStore,
      telegramRoomBridge: dependencies.chat.telegramRoomBridge,
      memoryService: dependencies.chat.memoryService,
      telegramRelay: dependencies.chat.telegramRelay,
      runtimeClient: dependencies.shared.runtimeClient,
      pollingSupervisor: dependencies.chat.pollingSupervisor,
      goldenPath: dependencies.chat.transportWorkGoldenPath?.port ?? null,
      commands: dependencies.chat.telegramCommands,
      eventHub: dependencies.chat.eventHub,
      now: dependencies.shared.now,
    });
    return;
  }

  if (await routeChatApi(chatContext)) {
    return;
  }

  if (method === 'GET') {
    const served = await tryServeWebAsset(url.pathname, response);
    if (!served) {
      sendJson(response, 404, {
        error: { code: 'not_found', message: 'Not found' },
      });
    }
    return;
  }

  sendJson(response, 404, { error: { code: 'not_found', message: 'Not found' } });
}
