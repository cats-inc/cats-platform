import type { AppConfig } from '../../../config.js';
import { enrichConversationPresentation } from '../shared/conversationPresentationView.js';
import { presentationChat, presentedChannelWindow } from './presentationReadModels.js';
import { PLATFORM_INTERACTION_HOST } from '../../../shared/providerInteractions.js';
import { updateChatState } from '../state/store.js';
import { readConversationState, readWritableConversationState, assertWritableConversation,
  updateConversationState, mergePreparedParticipantMutation } from './scopedConversationState.js';
import { assertConversationWritable } from '../../shared/conversationArchive.js';
import { closeUnreferencedConversationSessions } from './conversationRuntimeCleanup.js';
import { createCatActorId } from '../../../core/actors.js';
import type { GuideCatRecord } from '../../../core/types.js';
import type { TelegramPollingSupervisor } from '../../../platform/transports/telegram/polling.js';
import type { TelegramRelay } from '../../../platform/transports/telegram/relay/index.js';
import type { TelegramRoomBridge } from '../../../platform/transports/telegram/bridge.js';
import type { RuntimeClient } from '../../../platform/runtime/client.js';
import {
  createSupervisedRuntimeSession,
} from '../../../platform/supervision/runtimeBoundary.js';
import type {
  ProviderCapabilityBootstrapConfig,
  ProviderCapabilityBootstrapDiagnosticSink,
} from '../../../platform/supervision/index.js';
import type { CatsMemoryService } from '../../../platform/memory/index.js';
import type { PlatformAuthConfig } from '../../../platform/auth/config.js';
import type { PlatformAuthStore } from '../../../platform/auth/index.js';
import type { ChatEventHub } from './chatEventHub.js';
import type { ProviderAgentDecisionRequester } from '../state/runtime-dispatch/routing.js';
import type { ExternalIssueImportFetchOptions } from '../../work/integrations/externalIssueImportFetcher.js';
import type {
  OrchestratorChannelRouter,
  OrchestratorPlannerSurface,
} from '../../../platform/orchestration/contracts.js';
import { bestEffortFlushRuntimeSessionMemory } from '../../../platform/memory/runtimeMaintenance.js';
import { removeCatFromDirectory } from '../../../platform/directory/model.js';
import { directoryStoreFor } from '../../../platform/directory/store.js';
import { readLobbyDirectorySummaries } from '../../../platform/directory/lobby.js';
import { escapeContentDispositionFilename } from '../shared/channelPaths.js';
import { isAdminCat } from '../../shared/catGroups.js';
import { sendJson, type RouteContext } from '../../../shared/http.js';
import { readDesktopHostBootstrapAttemptId } from '../../../shared/desktopHostState.js';
import { hasMobilePairingBundles } from '../../../platform/mobile/exportFiles.js';
import { buildMobilePairingReadiness } from '../../../shared/mobilePairing.js';
import { readPlatformPreferences } from '../../../shared/platformPreferences.js';
import { normalizePlatformSurface } from '../../../shared/platformSurfaces.js';
import {
  createExplicitProviderModelSelection,
  type ProviderModelSelection,
} from '../../../shared/providerSelection.js';
import type { PlatformSurfaceId } from '../../../shared/platform-contract.js';
import {
  ensurePlatformScopeId,
  resolvePlatformScopeIdPathFromChatState,
} from '../../../shared/platformScopeId.js';
import { parseRuntimeSessionPolicyCreateInput } from '../../../shared/runtimeSessionPolicy.js';
import { enrichRuntimeInvocation } from '../../../platform/runtime/invocationEnrichment.js';
import {
  publishTelegramBridgeResult,
  readTelegramPollingContext,
} from '../../../server/routes/telegram.js';
import {
  appendMessage,
  archiveCat,
  assignCatToChannel,
  buildChannelExportFilename,
  buildChannelView,
  createChannel,
  createCat,
  deleteChannel,
  findReusableDirectLaneForCreate,
  deleteParallelChatGroup,
  deleteCat,
  renameChannel,
  renameParallelChatGroup,
  exportChannel,
  requireChannel,
  requireCat,
  resolveChannelCanonicalIdentity,
  removeCatFromChannel,
  removeChannelParticipant,
  rememberNewChatDefaultParticipant,
  resolveOrchestratorDisplayName,
  unarchiveCat,
  setChannelCatLease,
  setChannelChatCwd,
  updateChannelParticipant,
  setChannelStatus,
  ungroupParallelChatGroup,
} from '../state/model/index.js';
import { summarizeParallelChatGroups } from '../state/model/readModels.js';
import {
  channelDispatchCancellationRegistry,
} from '../state/runtime-dispatch/cancellation.js';
import { repairChannelReadState } from './channelRepair.js';
import { createAppShell } from '../state/shell.js';
import type { CompanionBoxStore } from '../state/companion-box/index.js';
import type { CompanionActivityStore } from '../companion/activityStore.js';
import type { ChatStore } from '../state/store.js';
import type { AsyncKeyedGate } from '../shared/asyncControl.js';
import { resolveEffectiveBotBindingRoomMode } from '../state/botBindings.js';
import { isRuntimeSessionWorkspacePath } from '../../../core/workspacePaths.js';
import {
  buildCatTarget,
  resolveRuntimeEnvelopeForTarget,
} from '../state/runtimeTargeting.js';
import {
  ensureChannelAttachmentWorkspace,
  resolveChannelSpawnCwd,
  syncChannelAttachmentsToWorkspace,
} from '../state/workspace.js';
import { resolveChannelRuntimeSessionPolicy } from '../state/runtime-session/policy.js';
import {
  appendClosedRuntimeSessionFailureMessage,
  appendFailedRuntimeSessionMessage,
  appendStartedRuntimeSessionMessage,
  resolveChannelLifecycleCanonicalMetadata,
  resolveRuntimeEnvelopeCanonicalMetadata,
} from '../state/runtime-session/shared.js';
import {
  catParticipatesInChat,
  collectCatSessionIds,
  collectLinkedChannelSessionIds,
} from './routeStateSupport.js';
import {
  collectParticipantLeaseAttachments,
  resolveChannelParticipantAssignments,
  resolveParticipantLeaseAttachment,
} from '../shared/channelParticipants.js';
import {
  queueGuideCatAssistRefresh,
  resolveChatGuideCatAssistReadModel,
} from './guideCatAssist.js';
export { mapChannelCat } from './routeStateSupport.js';
import { readRuntimeSetupSummary } from '../../../runtime/setup.js';
import {
  readPlatformInstalledAppDescriptors,
  readPlatformProductDescriptors,
} from '../../../platform/apps/envelope.js';
export {
  ChatApiError,
  errorStatusCode,
  handleCanonicalCatError,
  handleRestError,
  sendRestError,
} from './routeErrors.js';
import { ChatApiError } from './routeErrors.js';
export {
  cancelSessionIds,
  cleanupSessionsForProductDelete,
  closeSessionIds,
  collectActiveChannelSessionIds,
  hasActiveChannelTurn,
  waitForCancelledChannelTurns,
} from './routeSessions.js';
import {
  cleanupSessionsForProductDelete,
  closeSessionIds,
  type ProductDeleteRuntimeCleanupSummary,
} from './routeSessions.js';
export {
  maybeAutoResumeRecoveredCatContinuation,
} from './routeContinuationRecovery.js';
import { maybeAutoResumeRecoveredCatContinuation } from './routeContinuationRecovery.js';
import type {
  AppShellPayload,
  AssignChannelCatInput,
  CreateChatChannelInput,
  CreateCatInput,
  ChatChannelCat,
  ChatChannelView,
  ParallelChatGroupSummary,
  ChatState,
} from './contracts.js';
import type { TransportWorkGoldenPathPort } from '../../../platform/transports/work-delivery/port.js';
import type { TelegramCommandPort } from '../../../platform/transports/telegram/commandPort.js';

export interface ChatApiDependencies {
  mobileRemoteOrigin?: string;
  isPluginSkillAvailable?: (skillId: string) => boolean;
  companionPublications?: import('./companionPublications.js').ChatCompanionPublications;
  catImages?: import('./catImages.js').ChatCatImages;
  runtimeDataResetAvailable?: boolean;
  withPlatformDataReset?: import('../../../shared/platformDataReset.js').PlatformResetCoordinator;
  resetEvidenceDirectories?: string[];
  config: AppConfig;
  runtimeClient: RuntimeClient;
  chatStore: ChatStore;
  mutationGate: AsyncKeyedGate;
  orchestratorChannelRouter: OrchestratorChannelRouter<CompanionBoxStore, ChatState>;
  orchestratorPlannerSurface: OrchestratorPlannerSurface<ChatState>;
  telegramRelay?: TelegramRelay;
  telegramRoomBridge: TelegramRoomBridge<ChatState>;
  pollingSupervisor?: TelegramPollingSupervisor;
  /** Transport-owned slash commands; restarted polling consumers must keep them. */
  telegramCommands?: TelegramCommandPort;
  /** SPEC-114 golden path, injected by the host. */
  transportWorkGoldenPath?: TransportWorkGoldenPathPort | null;
  telegramCommandSurfaceSync?: {
    reconcile(options?: {
      staleBotTokens?: Array<string | null | undefined>;
    }): Promise<void>;
  };
  companionStore: CompanionBoxStore;
  companionActivityStore: CompanionActivityStore;
  memoryService: CatsMemoryService;
  eventHub?: ChatEventHub;
  providerAgentDecisionRequester?: ProviderAgentDecisionRequester;
  /** SPEC-142 FR-14 to FR-20: proposals and their cards. */
  conversationProposals?: import('./conversationProposals.js').ConversationProposalService;
  providerCapabilityBootstrapConfig?: ProviderCapabilityBootstrapConfig | null;
  providerCapabilityBootstrapDiagnosticSink?: ProviderCapabilityBootstrapDiagnosticSink;
  externalIssueImport?: ExternalIssueImportFetchOptions;
  authStore?: PlatformAuthStore;
  auth?: PlatformAuthConfig;
  now?: () => Date;
}

export type ChatApiRouteContext = RouteContext<ChatApiDependencies>;

export const CHAT_API_SLICE = 'chat';
export const DEFAULT_CHAT_SCOPE_ID = 'default';

export function nowFrom(dependencies: ChatApiDependencies): Date {
  return dependencies.now?.() ?? new Date();
}

export class ChannelSubscriptionNotFoundError extends Error {}

/** Product-owned projection consumed through the existing Chat API boundary. */
export async function buildChannelSubscriptionView(
  dependencies: ChatApiDependencies,
  channelId: string,
): Promise<{
  selectedChannelId: string;
  selectedChannel: ChatChannelView;
  parallelChatGroups: ParallelChatGroupSummary[];
}> {
  if (dependencies.chatStore.readPresentation) {
    const snapshot = await dependencies.chatStore.readPresentation(channelId);
    if (!snapshot.selected) throw new ChannelSubscriptionNotFoundError(`Channel not found: ${channelId}`);
    return { selectedChannelId: channelId,
      selectedChannel: presentedChannelWindow({ metadata: snapshot.metadata, ...snapshot.selected, core: snapshot.core }),
      parallelChatGroups: summarizeParallelChatGroups(presentationChat(snapshot), channelId) };
  }
  let state = await dependencies.chatStore.read();
  if (!state.channels.some((channel) => channel.id === channelId)) {
    throw new ChannelSubscriptionNotFoundError(`Channel not found: ${channelId}`);
  }
  // Reading a transcript must not wait for Runtime health/setup or full shell work.
  state = await repairChannelReadState({
    chatStore: dependencies.chatStore,
    mutationGate: dependencies.mutationGate,
    runtimeDataDir: dependencies.config.runtimeDataDir,
    now: dependencies.now,
  }, channelId, state);
  return {
    selectedChannelId: channelId,
    selectedChannel: enrichConversationPresentation(buildChannelView(state, channelId), await dependencies.chatStore.readCore()),
    parallelChatGroups: summarizeParallelChatGroups(state, channelId),
  };
}

export async function enqueueGuideCatAssistRefreshIfRuntimeReachable(
  dependencies: ChatApiDependencies,
  options: {
    guideCat: GuideCatRecord | null;
    ownerDisplayName?: string | null;
    now?: Date;
  },
): Promise<void> {
  if (!options.guideCat) {
    return;
  }

  try {
    const runtime = await dependencies.runtimeClient.getHealth();
    queueGuideCatAssistRefresh({
      runtimeClient: dependencies.runtimeClient, coreStore: dependencies.chatStore, chatStore: dependencies.chatStore,
      onUpdated: () => dependencies.eventHub?.emit({ kind: 'assist_changed', timestamp: new Date().toISOString() }),
      chatStatePath: dependencies.config.chatStatePath,
      guideCat: options.guideCat,
      ownerDisplayName: options.ownerDisplayName,
      runtimeReachable: runtime.reachable,
      now: options.now ?? nowFrom(dependencies),
    });
  } catch {
    // Mutation already succeeded. Assist refresh stays best-effort.
  }
}

export async function reconcileTelegramTransportAfterBindingMutation(
  context: ChatApiRouteContext,
  options: {
    staleBotTokens?: Array<string | null | undefined>;
  } = {},
): Promise<void> {
  const {
    telegramCommandSurfaceSync,
    pollingSupervisor,
    telegramRelay,
    telegramRoomBridge,
    chatStore,
    memoryService,
    runtimeClient,
    eventHub,
    transportWorkGoldenPath,
    telegramCommands,
  } = context.dependencies;
  if (telegramCommandSurfaceSync) {
    try {
      await telegramCommandSurfaceSync.reconcile(options);
    } catch {
      // Binding mutation already succeeded. Command/menu sync stays best-effort.
    }
  }
  if (!pollingSupervisor || !telegramRelay) {
    return;
  }
  try {
    const pollingCtx = await readTelegramPollingContext(chatStore);
    await pollingSupervisor.reconcilePolling({
      bindings: pollingCtx.bindings,
      context: pollingCtx.context,
      refreshContext: async () => (await readTelegramPollingContext(chatStore)).context,
      roomBridge: telegramRoomBridge,
      memoryService,
      runtimeClient,
      telegramRelay,
      goldenPath: transportWorkGoldenPath ?? null,
      commands: telegramCommands ?? null,
      onBridgeResult: (bridgeResult) => publishTelegramBridgeResult(eventHub, bridgeResult),
    });
  } catch {
    // Binding cleanup already succeeded. Polling reconciliation stays best-effort.
  }
}

export function requireValidChatScopeId(chatScopeId: string): void {
  if (chatScopeId !== DEFAULT_CHAT_SCOPE_ID) {
    throw new Error(`Chat not found: ${chatScopeId}`);
  }
}

export async function buildAppShellPayload(
  dependencies: ChatApiDependencies,
  state?: Awaited<ReturnType<ChatStore['read']>>,
): Promise<AppShellPayload> {
  const presentation = await dependencies.chatStore.readPresentation?.();
  const core = presentation?.core ?? await dependencies.chatStore.readCore();
  let resolvedState = presentation ? presentationChat(presentation) : state ?? await dependencies.chatStore.read();
  const selectedChannelId = resolvedState.selectedChannelId?.trim();
  if (selectedChannelId && !presentation) {
    resolvedState = await repairChannelReadState(
      {
        chatStore: dependencies.chatStore,
        mutationGate: dependencies.mutationGate,
        runtimeDataDir: dependencies.config.runtimeDataDir,
        now: dependencies.now,
      },
      selectedChannelId,
      resolvedState,
      core,
    );
  }
  const runtime = await dependencies.runtimeClient.getHealth();
  const runtimeSetup = await readRuntimeSetupSummary(dependencies.runtimeClient);
  const installedApps = await readPlatformInstalledAppDescriptors(
    dependencies.config.chatStatePath,
  );
  const products = await readPlatformProductDescriptors(
    dependencies.config.chatStatePath,
  );
  const botBindings = core.botBindings.map((binding) => {
    const matchedCat = resolvedState.cats.find((cat) =>
      binding.catActorId
        ? createCatActorId(cat.id) === binding.catActorId
        : binding.bossCatActorId
          ? createCatActorId(cat.id) === binding.bossCatActorId
          : false,
    );

    return {
      id: binding.id,
      platform: binding.platform,
      botName: binding.botName,
      catId: matchedCat?.id ?? null,
      catName: matchedCat?.name ?? null,
      inboundMode: binding.inboundMode ?? 'polling',
      roomMode: resolveEffectiveBotBindingRoomMode(),
      isBossBinding: isAdminCat(matchedCat),
      status: binding.status,
      outboundFanoutEnabled: binding.outboundFanoutEnabled !== false,
      updatedAt: binding.updatedAt,
      webhookPath: `/api/transports/telegram/webhook/${binding.id}`,
      hasBotToken: Boolean(binding.botToken),
      hasWebhookSecret: Boolean(binding.webhookSecret),
    };
  });

  const platformPrefs = await readPlatformPreferences(dependencies.config.chatStatePath);
  const lobbyDirectory = await readLobbyDirectorySummaries(
    dependencies.config.chatStatePath,
    new Set(resolvedState.cats.filter((cat) => cat.status === 'active').map((cat) => cat.id)),
  );
  const bootstrapAttemptId = await readDesktopHostBootstrapAttemptId(
    dependencies.config.desktopHostStatePath,
  );
  // PLAN-077 Slice 17: ensure the platform-host product data scope id
  // exists, generating a fresh UUIDv4 on first launch. The same id flows
  // to renderers via the app-shell envelope and into the
  // `cats://companion/v1/<scopeId>/...` reference resolver.
  const scopeId = await ensurePlatformScopeId({
    filePath: resolvePlatformScopeIdPathFromChatState(dependencies.config.chatStatePath),
  });
  const guideCatAssist = await resolveChatGuideCatAssistReadModel({
    chatStatePath: dependencies.config.chatStatePath,
    guideCat: core.guideCat,
    ownerDisplayName: core.ownerProfile.displayName,
    runtimeReachable: runtime.reachable,
    core, chat: resolvedState, now: nowFrom(dependencies),
    awaitingReplyChannelIds: presentation ? new Set(presentation.awaitingReplyChannelIds) : undefined,
  });
  queueGuideCatAssistRefresh({
    runtimeClient: dependencies.runtimeClient, coreStore: dependencies.chatStore, chatStore: dependencies.chatStore,
    onUpdated: () => dependencies.eventHub?.emit({ kind: 'assist_changed', timestamp: new Date().toISOString() }),
    chatStatePath: dependencies.config.chatStatePath,
    guideCat: core.guideCat,
    ownerDisplayName: core.ownerProfile.displayName,
    runtimeReachable: runtime.reachable,
    now: nowFrom(dependencies),
    readModel: guideCatAssist,
  });

  const config = dependencies.config;
  const mobilePairing = buildMobilePairingReadiness({
    enabled: config.mobilePairingEnabled,
    bundleAvailable: config.mobilePairingEnabled && await hasMobilePairingBundles(config.mobileBundleRoot),
    remoteOrigin: dependencies.mobileRemoteOrigin,
    host: config.host,
    port: config.port,
  });
  const payload = createAppShell(
    dependencies.config,
    runtime,
    resolvedState,
    nowFrom(dependencies),
    {
      bootstrapAttemptId,
      setupCompleteAt: core.setupCompleteAt,
      ownerDisplayName: core.ownerProfile.displayName,
      ownerAvatarColor: core.ownerProfile.avatarColor,
      ownerAvatarUrl: core.ownerProfile.avatarUrl ?? null,
      guideCat: core.guideCat,
      assistantPresets: core.assistantPresets,
      botBindings,
      lastProductSurface: platformPrefs.lastProductSurface,
      desktop: {
        startAtLogin: platformPrefs.startAtLogin,
        openWindowOnStartup: platformPrefs.openWindowOnStartup,
        systemTrayEnabled: platformPrefs.systemTrayEnabled,
        mobilePairing,
      },
      language: {
        assistantResponseLanguage: platformPrefs.assistantResponseLanguage,
        uiLanguagePreference: platformPrefs.uiLanguagePreference,
      },
      lobby: {
        animationMode: platformPrefs.lobbyAnimationMode,
      },
      lobbyDirectory,
      lobbyGuideCatAssist: guideCatAssist.lobby,
      newChatAssist: guideCatAssist.newChat,
      codeGuideCatAssist: guideCatAssist.newCode,
      workGuideCatAssist: guideCatAssist.newWork,
      runtimeSetup,
      scopeId,
      installedApps,
      products,
    },
  );
  if (presentation?.selected) payload.chat.selectedChannel = presentedChannelWindow({
    metadata: presentation.metadata, ...presentation.selected, core });
  else if (payload.chat.selectedChannel) payload.chat.selectedChannel = enrichConversationPresentation(payload.chat.selectedChannel, core);
  return payload;
}

export interface PersistedChannelCreate {
  state: ChatState;
  /** True when a one-to-one direct message reused the Cat's existing lane. */
  reusedDirectLane: boolean;
}

export async function persistCreatedChannel(
  context: ChatApiRouteContext,
  input: CreateChatChannelInput,
): Promise<PersistedChannelCreate> {
  // Single parse step at the HTTP boundary: validate the raw policy payload
  // and resolve it into a fully narrowed RuntimeSessionPolicy at the same
  // time, instead of running validate-then-resolve as two separate stages.
  const parsed = parseRuntimeSessionPolicyCreateInput({
    repoPath: input.repoPath,
    policy: {
      workspaceKind: input.runtimeWorkspaceKind,
      workspaceAccess: input.runtimeWorkspaceAccess,
      permissionMode: input.runtimePermissionMode,
        executionPolicy: input.runtimeExecutionPolicy ?? undefined,
    },
  });
  if (!parsed.ok) {
    throw new ChatApiError(
      400,
      parsed.issue.code,
      parsed.issue.message,
      parsed.issue.details,
    );
  }

  const now = nowFrom(context.dependencies);
  let reusedDirectLane = false;
  const persistedState = await updateChatState(context.dependencies.chatStore, (state) => {
    // One direct lane per Cat: a client whose payload has not seen a lane
    // created elsewhere (another client, Telegram) must not add a second one.
    const existingLane = findReusableDirectLaneForCreate(state, input);
    if (existingLane) {
      reusedDirectLane = true;
      return { ...state, selectedChannelId: existingLane.id };
    }
    reusedDirectLane = false;

    const created = createChannel(
      state,
      input,
      now,
      { prevalidatedRuntimePolicy: parsed.policy },
    );
    return rememberNewChatDefaultParticipant(created, created.selectedChannelId);
  });
  return { state: persistedState, reusedDirectLane };
}

export function resolveCreateOriginSurface(
  originSurface: unknown,
  options: {
    targetNoun: string;
  },
): PlatformSurfaceId {
  if (originSurface === undefined || originSurface === null) {
    throw new ChatApiError(
      400,
      'origin_surface_required',
      `${options.targetNoun} originSurface is required.`,
    );
  }

  const explicitSurface = normalizePlatformSurface(originSurface);
  if (explicitSurface) {
    return explicitSurface;
  }

  throw new ChatApiError(
    400,
    'invalid_origin_surface',
    `${options.targetNoun} originSurface must be one of: chat, work, code.`,
    {
      received: originSurface,
    },
  );
}

async function writeCoreWithUpdatedBindings(
  context: ChatApiRouteContext,
  update: (
    bindings: Awaited<ReturnType<ChatStore['readCore']>>['botBindings'],
    nowIso: string,
  ) => Awaited<ReturnType<ChatStore['readCore']>>['botBindings'],
): Promise<void> {
  const nowIso = nowFrom(context.dependencies).toISOString();
  await context.dependencies.chatStore.updateCore((currentCore) => ({
    ...currentCore,
    updatedAt: nowIso,
    botBindings: update(
      currentCore.botBindings.map((binding) => structuredClone(binding)),
      nowIso,
    ),
  }));
}

export async function persistDeletedChannel(
  context: ChatApiRouteContext,
  channelId: string,
): Promise<ProductDeleteRuntimeCleanupSummary> {
  const currentState = await context.dependencies.chatStore.read();
  const channel = requireChannel(currentState, channelId);

  const runtimeCleanup = await cleanupSessionsForProductDelete(
    context,
    collectLinkedChannelSessionIds(channel),
  );

  await updateChatState(context.dependencies.chatStore, (state) => deleteChannel(state, channelId));
  return runtimeCleanup;
}

export async function persistRenamedChannel(
  context: ChatApiRouteContext,
  channelId: string,
  title: string,
): Promise<ChatState> {
  return updateConversationState(context.dependencies.chatStore, channelId, (state) =>
    renameChannel(state, channelId, title, nowFrom(context.dependencies)));
}

export async function persistUpdatedChannelParticipant(
  context: ChatApiRouteContext,
  channelId: string,
  participantId: string,
  input: {
    name?: string | null;
    roleHint?: string | null;
    provider?: string | null;
    instance?: string | null;
    model?: string | null;
    modelSelection?: ProviderModelSelection | null;
  },
): Promise<ChatState> {
  await assertWritableConversation(context.dependencies.chatStore, channelId);
  return updateConversationState(context.dependencies.chatStore, channelId, (state) => {
    assertConversationWritable(requireChannel(state, channelId));
    return updateChannelParticipant(
    state,
    channelId,
    participantId,
    input,
    nowFrom(context.dependencies),
  ); });
}

export async function persistRenamedParallelChatGroup(
  context: ChatApiRouteContext,
  groupId: string,
  title: string,
): Promise<ChatState> {
  return updateChatState(context.dependencies.chatStore, (state) => renameParallelChatGroup(
    state,
    groupId,
    title,
    nowFrom(context.dependencies),
  ));
}

export async function persistUngroupedParallelChatGroup(
  context: ChatApiRouteContext,
  groupId: string,
): Promise<ChatState> {
  return updateChatState(context.dependencies.chatStore, (state) => ungroupParallelChatGroup(state, groupId));
}

export async function persistDeletedParallelChatGroup(
  context: ChatApiRouteContext,
  groupId: string,
): Promise<ChatState> {
  const currentState = await context.dependencies.chatStore.read();
  const group = currentState.parallelChatGroups.find((candidate) => candidate.id === groupId);
  if (!group) {
    throw new Error(`Parallel chat group not found: ${groupId}`);
  }

  await cleanupSessionsForProductDelete(context, group.memberChannelIds.flatMap((channelId) => {
    const channel = requireChannel(currentState, channelId);
    return collectLinkedChannelSessionIds(channel);
  }));

  return updateChatState(context.dependencies.chatStore, (state) => deleteParallelChatGroup(state, groupId));
}

export async function persistCreatedCat(
  context: ChatApiRouteContext,
  input: CreateCatInput,
): Promise<ChatState> {
  return updateChatState(context.dependencies.chatStore, (state) => {
    assertCatSkillProfileAvailable(context.dependencies, input.skillProfile, input.provider);
    return createCat(state, input, nowFrom(context.dependencies));
  });
}

export function assertCatSkillProfileAvailable(
  dependencies: Pick<ChatApiDependencies, 'isPluginSkillAvailable'>,
  profile: string | null | undefined,
  provider: string | null | undefined,
): void {
  const skillId = profile?.trim();
  if (skillId?.startsWith('plugin:') && !dependencies.isPluginSkillAvailable?.(skillId)) {
    throw new ChatApiError(409, 'plugin_skill_unavailable',
      'Install and enable this Plugin in Settings before assigning its skills to a Cat.');
  }
  if (skillId?.startsWith('plugin:') && !['codex', 'claude'].includes(provider ?? '')) {
    throw new ChatApiError(409, 'plugin_provider_unsupported',
      'Agency skills require a native Codex or Claude Cat. Disable the skill before changing provider.');
  }
}

export async function persistArchivedCat(
  context: ChatApiRouteContext,
  currentState: ChatState,
  catId: string,
  patch: (state: ChatState) => ChatState = (state) => state,
): Promise<ChatState> {
  const now = nowFrom(context.dependencies);
  await closeSessionIds(context, collectCatSessionIds(currentState, catId));
  const nextState = await updateChatState(context.dependencies.chatStore, (state) => archiveCat(patch(state), catId, now));
  await writeCoreWithUpdatedBindings(context, (bindings) =>
    bindings.filter((binding) =>
      binding.catActorId !== createCatActorId(catId) && binding.bossCatActorId !== createCatActorId(catId),
    ));
  void reconcileTelegramTransportAfterBindingMutation(context);
  return nextState;
}

export async function persistUnarchivedCat(
  context: ChatApiRouteContext,
  currentState: ChatState,
  catId: string,
  patch: (state: ChatState) => ChatState = (state) => state,
): Promise<ChatState> {
  const nextState = await updateChatState(context.dependencies.chatStore, (state) =>
    unarchiveCat(patch(state), catId, nowFrom(context.dependencies)));
  await writeCoreWithUpdatedBindings(context, (bindings) =>
    bindings.filter((binding) =>
      binding.catActorId !== createCatActorId(catId) && binding.bossCatActorId !== createCatActorId(catId),
    ));
  void reconcileTelegramTransportAfterBindingMutation(context);
  return nextState;
}

export async function persistUpdatedCat(
  context: ChatApiRouteContext,
  currentState: ChatState,
  nextState: ChatState,
  catId: string,
  patch: (state: ChatState) => ChatState,
): Promise<ChatState> {
  const currentCat = requireCat(currentState, catId);
  const nextCat = requireCat(nextState, catId);
  if (catParticipatesInChat(currentCat.products) && !catParticipatesInChat(nextCat.products)) {
    await closeSessionIds(context, collectCatSessionIds(currentState, catId));
  }
  return updateChatState(context.dependencies.chatStore, patch);
}

export async function persistCatAssignmentUpdate(
  context: ChatApiRouteContext,
  channelId: string,
  input: AssignChannelCatInput,
): Promise<{ persisted: ChatState; isNew: boolean }> {
  const now = nowFrom(context.dependencies);
  const currentState = await readWritableConversationState(context.dependencies.chatStore, channelId);
  const currentChannel = requireChannel(currentState, channelId);
  assertConversationWritable(currentChannel);
  const existingAssignment = currentChannel.catAssignments.find(
    (candidate) => candidate.catId === input.catId,
  );
  const isNew = !existingAssignment;
  const reactivatedAssignment = existingAssignment?.status === 'removed';
  const previousSessionId = existingAssignment
    ? resolveParticipantLeaseAttachment(currentChannel, existingAssignment.participantId)?.sessionId ?? null
    : null;
  const previousProvider = existingAssignment?.execution.target.provider ?? null;
  const previousInstance = existingAssignment?.execution.target.instance ?? null;
  const previousModel = existingAssignment?.execution.target.model ?? null;

  let nextState = assignCatToChannel(currentState, channelId, input, now);
  const updatedChannel = requireChannel(nextState, channelId);
  const updatedAssignment = updatedChannel.catAssignments.find(
    (candidate) => candidate.catId === input.catId,
  );
  const targetChanged = Boolean(
    existingAssignment
    && updatedAssignment
    && (
      updatedAssignment.execution.target.provider !== previousProvider
      || updatedAssignment.execution.target.instance !== previousInstance
      || updatedAssignment.execution.target.model !== previousModel
    ),
  );

  if (targetChanged && previousSessionId) {
    try {
      await bestEffortFlushRuntimeSessionMemory({
        runtimeClient: context.dependencies.runtimeClient,
        sessionId: previousSessionId,
        requestedPhase: 'pre_reset',
        memoryService: context.dependencies.memoryService,
        companionStore: context.dependencies.companionStore,
        coreStore: context.dependencies.chatStore,
        now: context.dependencies.now?.(),
      });
      await context.dependencies.runtimeClient.closeSession(previousSessionId);
    } catch (closeError) {
      const cat = requireCat(nextState, input.catId);
      nextState = appendClosedRuntimeSessionFailureMessage(
        nextState,
        channelId,
        {
          ...resolveChannelLifecycleCanonicalMetadata(nextState, channelId),
          target: {
            participantKind: 'cat',
            participantId: existingAssignment?.participantId ?? input.catId,
            participantName: cat.name,
          },
          sessionId: previousSessionId,
          body: `Failed to close ${cat.name}'s previous session cleanly: ${
            closeError instanceof Error ? closeError.message : 'Unknown runtime error'
          }`,
          now,
        },
      );
    }
  }

  if (targetChanged && updatedAssignment) {
    nextState = setChannelCatLease(nextState, channelId, input.catId, {
      sessionId: null,
      status: 'not_started',
      cwd: null,
      lastError: null,
      provider: updatedAssignment.execution.target.provider,
      model: updatedAssignment.execution.target.model,
      startedAt: null,
      lastUsedAt: null,
    }, now);
  }

  const refreshedChannel = requireChannel(nextState, channelId);
  const updatedCat = refreshedChannel.catAssignments.find(
    (candidate) => candidate.catId === input.catId,
  );
  const assignmentTargetId = updatedCat?.participantId ?? input.catId;
  const resolvedChannel = requireChannel(nextState, channelId);
  // A joining cat shares a teammate's runtime workspace when the room has no folder.
  const teammateWorkspaceCwd = collectParticipantLeaseAttachments(resolvedChannel)
    .find((attachment) =>
      attachment.participantId !== updatedCat?.participantId
      && isRuntimeSessionWorkspacePath(attachment.cwd))
    ?.cwd ?? null;
  const spawnCwd = resolveChannelSpawnCwd(resolvedChannel.repoPath, resolvedChannel.chatCwd)
    ?? teammateWorkspaceCwd;
  const channelIsLive = refreshedChannel.status === 'active'
    || collectParticipantLeaseAttachments(refreshedChannel, {
      statuses: ['ready', 'initializing'],
    }).some((attachment) => attachment.participantId !== updatedCat?.participantId);
  const updatedCatSessionId = updatedCat
    ? resolveParticipantLeaseAttachment(refreshedChannel, updatedCat.participantId)?.sessionId ?? null
    : null;
  const needsSession = updatedCat
    && updatedCat.status === 'active'
    && !updatedCatSessionId
    && (isNew || targetChanged || channelIsLive)
    && Boolean(spawnCwd);

  if (needsSession) {
    let createdSessionId: string | null = null;
    const canonicalIdentity = resolveChannelCanonicalIdentity(nextState, channelId);
    let conversationId: string | null = canonicalIdentity.conversationId;
    let containerId: string | null = canonicalIdentity.containerId;
    let transportBindingId: string | null = null;
    try {
      const resolvedChannelView = buildChannelView(nextState, channelId);
      const resolvedCat = resolvedChannelView.assignedCats.find(
        (candidate) => candidate.catId === input.catId && candidate.status === 'active',
      );
      if (!resolvedCat) {
        throw new Error(`Channel cat assignment not found: ${input.catId}`);
      }
      const runtimeEnvelope = await resolveRuntimeEnvelopeForTarget(
        nextState,
        resolvedChannelView,
        buildCatTarget(resolvedCat),
        undefined,
        null,
        now,
        context.dependencies.companionStore,
      );
      const sessionPolicy = resolveChannelRuntimeSessionPolicy(resolvedChannel);
      ({
        conversationId,
        containerId,
        transportBindingId,
      } = resolveRuntimeEnvelopeCanonicalMetadata(
        nextState,
        channelId,
        runtimeEnvelope.context,
      ));
      const { spawnCwd: sessionPolicySpawnCwd, ...runtimePolicy } = sessionPolicy;
      const effectiveWorkspaceKind = (
        spawnCwd
        && !sessionPolicySpawnCwd
        && runtimePolicy.workspaceKind === 'sandbox'
      )
        ? 'source'
        : runtimePolicy.workspaceKind;
      const session = await createSupervisedRuntimeSession({
        runtimeClient: context.dependencies.runtimeClient,
        input: enrichRuntimeInvocation(resolvedChannel, {
          provider: updatedCat.execution.target.provider,
          instance: updatedCat.execution.target.instance,
          model: updatedCat.execution.target.model,
          modelSelection:
            updatedCat.execution.modelSelection
            ?? createExplicitProviderModelSelection(updatedCat.execution.target.model),
          cwd: spawnCwd ?? sessionPolicySpawnCwd ?? undefined,
          ...runtimePolicy,
          interactionHost: PLATFORM_INTERACTION_HOST,
          workspaceKind: effectiveWorkspaceKind,
          // The host tools' grant names the participant whose session this is (SPEC-142).
          context: { ...runtimeEnvelope.context, metadata: {
            ...(runtimeEnvelope.context?.metadata ?? {}), targetParticipantId: assignmentTargetId } },
          skills: runtimeEnvelope.skills,
        }, { phase: 'session_create' }),
        supervision: {
          product: 'cats-chat',
          surface: 'cat-assignment-session-start',
          runId: channelId,
          actionId: `${channelId}:${input.catId}:assignment-session-start`,
          actorRef: input.catId,
          reason: 'channel_cat_assignment',
        },
      });
      createdSessionId = session.id;
      const attachmentWorkspacePath = await ensureChannelAttachmentWorkspace({
        channelId,
        repoPath: resolvedChannel.repoPath,
        chatCwd: resolvedChannel.chatCwd,
        runtimeDataDir: context.dependencies.config.runtimeDataDir,
      });
      await syncChannelAttachmentsToWorkspace({
        attachmentWorkspacePath,
        targetWorkspacePath: session.cwd,
      });
      const timestamp = now.toISOString();
      nextState = setChannelCatLease(nextState, channelId, input.catId, {
        sessionId: session.id,
        status: session.status === 'ready' ? 'ready' : 'initializing',
        cwd: session.cwd,
        lastError: null,
        provider: session.provider,
        model: session.model,
        startedAt: timestamp,
        lastUsedAt: timestamp,
      }, now);
      if (!spawnCwd && !sessionPolicySpawnCwd && session.cwd) {
        nextState = setChannelChatCwd(nextState, channelId, session.cwd, now);
      }
      nextState = setChannelStatus(nextState, channelId, 'active', now);
      const cat = requireCat(nextState, input.catId);
      nextState = appendStartedRuntimeSessionMessage(
        nextState,
        channelId,
        {
          target: {
            participantKind: 'cat',
            participantId: assignmentTargetId,
            participantName: cat.name,
          },
          provider: session.provider,
          instance: updatedCat.execution.target.instance ?? null,
          session,
          now,
          containerId,
          conversationId,
          transportBindingId,
        },
      );
    } catch (sessionError) {
      if (createdSessionId) await closeUnreferencedConversationSessions(context.dependencies, channelId, [createdSessionId]);
      const errorMessage = sessionError instanceof Error ? sessionError.message : 'Unknown runtime error';
      nextState = setChannelCatLease(nextState, channelId, input.catId, {
        status: 'error',
        lastError: errorMessage,
      }, now);
      const cat = requireCat(nextState, input.catId);
      nextState = appendFailedRuntimeSessionMessage(
        nextState,
        channelId,
        {
          target: {
            participantKind: 'cat',
            participantId: assignmentTargetId,
            participantName: cat.name,
          },
          provider: updatedCat.execution.target.provider,
          instance: updatedCat.execution.target.instance ?? null,
          error: errorMessage,
          now,
          containerId,
          conversationId,
          transportBindingId,
        },
      );
    }
  }

  const persisted = await persistPreparedParticipantState(context, currentState, nextState, channelId);
  const persistedChannel = requireChannel(persisted, channelId);
  const persistedAssignment = persistedChannel.catAssignments.find(
    (candidate) => candidate.catId === input.catId,
  );
  const recoveredSessionId = persistedAssignment
    ? resolveParticipantLeaseAttachment(persistedChannel, persistedAssignment.participantId)?.sessionId ?? null
    : null;
  const shouldAttemptRecoveredContinuationAutoResume = Boolean(
    isNew
    || reactivatedAssignment
    || (
      recoveredSessionId
      && (
        targetChanged
        || previousSessionId !== recoveredSessionId
      )
    ),
  );

  if (shouldAttemptRecoveredContinuationAutoResume) {
    await maybeAutoResumeRecoveredCatContinuation(
      context,
      channelId,
      input.catId,
      now,
    );
  }

  return {
    persisted: await readConversationState(context.dependencies.chatStore, channelId),
    isNew,
  };
}

export async function persistCatAssignmentRemoval(
  context: ChatApiRouteContext,
  channelId: string,
  catId: string,
): Promise<void> {
  const currentState = await readWritableConversationState(context.dependencies.chatStore, channelId);
  const channel = requireChannel(currentState, channelId);
  assertConversationWritable(channel);
  const assignment = channel.catAssignments.find(
    (candidate) => candidate.catId === catId,
  );
  if (!assignment) {
    throw new Error(`Channel cat assignment not found: ${catId}`);
  }

  const cat = requireCat(currentState, catId);
  const now = nowFrom(context.dependencies);
  await persistParticipantRemoval(context, currentState, channelId, {
    participantId: assignment.participantId,
    name: cat.name,
  }, removeCatFromChannel(currentState, channelId, catId, now), now);
}

/** Removes a cat or temporary participant and closes the session it ran in. */
export async function persistChannelParticipantRemoval(
  context: ChatApiRouteContext,
  channelId: string,
  participantId: string,
): Promise<void> {
  const currentState = await readWritableConversationState(context.dependencies.chatStore, channelId);
  const channel = requireChannel(currentState, channelId);
  assertConversationWritable(channel);
  const participant = resolveChannelParticipantAssignments(channel)
    .find((candidate) => candidate.participantId === participantId && candidate.status === 'active');
  if (!participant) {
    throw new Error(`Channel participant not found: ${participantId}`);
  }
  const now = nowFrom(context.dependencies);
  await persistParticipantRemoval(context, currentState, channelId, {
    participantId,
    name: participant.name,
  }, removeChannelParticipant(currentState, channelId, participantId, now), now);
}

async function persistParticipantRemoval(
  context: ChatApiRouteContext,
  currentState: ChatState,
  channelId: string,
  participant: { participantId: string; name: string },
  removedState: ChatState,
  now: Date,
): Promise<void> {
  const channel = requireChannel(currentState, channelId);
  let nextState = removedState;
  const activeSessionId = resolveParticipantLeaseAttachment(channel, participant.participantId)?.sessionId ?? null;

  if (activeSessionId) {
    try {
      await bestEffortFlushRuntimeSessionMemory({
        runtimeClient: context.dependencies.runtimeClient,
        sessionId: activeSessionId,
        requestedPhase: 'pre_reset',
        memoryService: context.dependencies.memoryService,
        companionStore: context.dependencies.companionStore,
        coreStore: context.dependencies.chatStore,
        now: context.dependencies.now?.(),
      });
      await context.dependencies.runtimeClient.closeSession(
        activeSessionId,
      );
    } catch (closeError) {
      nextState = appendClosedRuntimeSessionFailureMessage(
        nextState,
        channelId,
        {
          ...resolveChannelLifecycleCanonicalMetadata(nextState, channelId),
          target: {
            participantKind: 'cat',
            participantId: participant.participantId,
            participantName: participant.name,
          },
          sessionId: activeSessionId,
          body: `Failed to close ${participant.name}'s session cleanly: ${
            closeError instanceof Error ? closeError.message : 'Unknown runtime error'
          }`,
          now,
        },
      );
    }
  }

  await persistPreparedParticipantState(context, currentState, nextState, channelId);
}

async function persistPreparedParticipantState(context: ChatApiRouteContext, baseline: ChatState,
  prepared: ChatState, channelId: string): Promise<ChatState> {
  const before = requireChannel(baseline, channelId), desired = requireChannel(prepared, channelId);
  try {
    return await updateConversationState(context.dependencies.chatStore, channelId, latest => {
      const channel = requireChannel(latest, channelId);
      assertConversationWritable(channel);
      return { ...latest, channels: latest.channels.map(value => value.id === channelId
        ? mergePreparedParticipantMutation(channel, before, desired) : value) };
    });
  } catch (error) {
    const existing = new Set(collectLinkedChannelSessionIds(before));
    await closeUnreferencedConversationSessions(context.dependencies, channelId,
      collectLinkedChannelSessionIds(desired).filter(id => !existing.has(id)));
    throw error;
  }
}

export function sendChannelExport(
  context: ChatApiRouteContext,
  state: ChatState,
  channelId: string,
): void {
  const payload = exportChannel(state, channelId);
  const filename = escapeContentDispositionFilename(
    buildChannelExportFilename(state, channelId),
  );

  sendJson(context.response, 200, payload, {
    'content-disposition': `attachment; filename="${filename}"`,
  });
}

export async function persistDeletedCat(
  context: ChatApiRouteContext,
  catId: string,
): Promise<void> {
  const currentState = await context.dependencies.chatStore.read();
  const now = nowFrom(context.dependencies);
  await cleanupSessionsForProductDelete(context, collectCatSessionIds(currentState, catId));
  await updateChatState(context.dependencies.chatStore, (state) => deleteCat(state, catId, now));
  // SPEC-103: a deleted Cat leaves every Clowder and Cattery it was in. The Cat is
  // already gone, so a failure here is reported, not returned; lists skip a
  // membership whose Cat no longer exists.
  try {
    await directoryStoreFor(context.dependencies.config.chatStatePath).update((snapshot) => ({
      snapshot: removeCatFromDirectory(snapshot, catId, now),
      result: null,
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`[cats-platform-directory] delete_cat_memberships: ${message}
`);
  }
  await writeCoreWithUpdatedBindings(context, (bindings) =>
    bindings.filter((binding) =>
      binding.catActorId !== createCatActorId(catId) && binding.bossCatActorId !== createCatActorId(catId),
    ));
  void reconcileTelegramTransportAfterBindingMutation(context);
}
