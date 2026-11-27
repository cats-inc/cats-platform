import type { AppConfig } from '../../../config.js';
import type { AssistantPresetRecord, GuideCatRecord } from '../../../core/types.js';
import type { RuntimeStatusSummary } from '../../../platform/runtime/client.js';
import type { GuideCatAssistSurfaceReadModel } from '../../../shared/guideCatAssist.js';
import type { PlatformInstalledAppDescriptor } from '../../../shared/catsAppManifest.js';
import type {
  PlatformDesktopPreferences,
  PlatformLanguagePreferences,
  PlatformLobbyCatSummary,
  PlatformLobbyCatterySummary,
  PlatformLobbyClowderSummary,
  PlatformLobbyPreferences,
  PlatformProductDescriptor,
  PlatformSurfaceId,
} from '../../../shared/platform-contract.js';
import {
  cloneProviderModelSelection,
  type ProviderModelSelection,
} from '../../../shared/providerSelection.js';
import type { RuntimeSetupSummary } from '../../../shared/runtimeSetup.js';
import {
  attachPlatformRuntimeRoot,
  createPlatformAppDescriptor,
  createPlatformResponseMetadata,
} from '../../../shared/platformEnvelopeMetadata.js';
import { buildMobilePairingReadiness } from '../../../shared/mobilePairing.js';
import { listPlatformProductDescriptors } from '../../../shared/platformProducts.js';
import { listEnabledPlatformSurfaces } from '../../../shared/platformSurfaces.js';
import { cloneAdvancedDraftControlsPreferences } from '../../shared/advancedDraftControls.js';
import { cloneConversationBehaviorPreferences } from '../../shared/conversationBehavior.js';
import { resolveBossCatJoinPolicy } from '../shared/bossCatJoins.js';
import { createDefaultFolderBrowsePreferences } from '../../shared/folderBrowsePreferences.js';
import type { AppShellPayload, ChatBotBindingSummary, ChatCatGroup, ChatState } from '../api/contracts.js';
import { createUnavailableRuntimeSetupSummary } from '../../../runtime/setup.js';
import { summarizeState } from './model/index.js';
import { isAdminCat } from '../../shared/catGroups.js';
import { resolveSetupCompletionTimestamp } from './setupCompletion.js';

type PlatformDesktopPreferencesInput =
  Omit<PlatformDesktopPreferences, 'mobilePairing'>
  & Partial<Pick<PlatformDesktopPreferences, 'mobilePairing'>>;

function resolveSetupCompleteAt(
  chat: ChatState,
  now: Date,
  setup?: {
    bootstrapAttemptId?: string | null;
    setupCompleteAt: string | null;
    ownerDisplayName: string;
    ownerAvatarColor: string | null;
    ownerAvatarUrl?: string | null;
    botBindings?: ChatBotBindingSummary[];
    lastProductSurface?: PlatformSurfaceId | null;
    desktop?: PlatformDesktopPreferencesInput;
    language?: PlatformLanguagePreferences;
    lobby?: PlatformLobbyPreferences;
    guideCat?: GuideCatRecord | null;
  },
): string | null {
  return resolveSetupCompletionTimestamp(chat, {
    explicitSetupCompleteAt: setup?.setupCompleteAt,
    ownerDisplayName: setup?.ownerDisplayName,
    botBindingCount: setup?.botBindings?.length ?? 0,
    fallbackTimestamp: chat.globalOrchestrator.updatedAt,
    now,
  });
}

export function createAppShell(
  config: AppConfig,
  runtime: RuntimeStatusSummary,
  chat: ChatState,
  now: Date = new Date(),
  setup?: {
    bootstrapAttemptId?: string | null;
    setupCompleteAt: string | null;
    ownerDisplayName: string;
    ownerAvatarColor: string | null;
    ownerAvatarUrl?: string | null;
    botBindings?: ChatBotBindingSummary[];
    lastProductSurface?: PlatformSurfaceId | null;
    desktop?: PlatformDesktopPreferencesInput;
    language?: PlatformLanguagePreferences;
    lobby?: PlatformLobbyPreferences;
    lobbyDirectory?: {
      clowders: PlatformLobbyClowderSummary[];
      catteries: PlatformLobbyCatterySummary[];
    };
    runtimeSetup?: RuntimeSetupSummary;
    guideCat?: GuideCatRecord | null;
    assistantPresets?: AssistantPresetRecord[];
    installedApps?: PlatformInstalledAppDescriptor[];
    products?: PlatformProductDescriptor[];
    lobbyGuideCatAssist?: GuideCatAssistSurfaceReadModel | null;
    newChatAssist?: AppShellPayload['chat']['newChatAssist'];
    workGuideCatAssist?: GuideCatAssistSurfaceReadModel | null;
    codeGuideCatAssist?: GuideCatAssistSurfaceReadModel | null;
    scopeId?: string;
  },
): AppShellPayload {
  const summary = summarizeState(chat);
  const botBindings: ChatBotBindingSummary[] = setup?.botBindings ?? [];
  const resolvedSetupCompleteAt = resolveSetupCompleteAt(chat, now, setup);
  const browserRuntime = attachPlatformRuntimeRoot(runtime);

  return {
    app: createPlatformAppDescriptor(),
    products: structuredClone(setup?.products ?? listPlatformProductDescriptors()),
    installedApps: structuredClone(setup?.installedApps ?? []),
    desktop: {
      startAtLogin: setup?.desktop?.startAtLogin ?? true,
      openWindowOnStartup: setup?.desktop?.openWindowOnStartup ?? false,
      systemTrayEnabled: setup?.desktop?.systemTrayEnabled !== false,
      mobilePairing: structuredClone(
        setup?.desktop?.mobilePairing
        ?? buildMobilePairingReadiness({
          enabled: config.mobilePairingEnabled,
          bundleAvailable: false,
          host: config.host,
          port: config.port,
        }),
      ),
    },
    lobby: {
      animationMode: setup?.lobby?.animationMode ?? 'reduced',
      cats: buildLobbyCats(summary.cats),
      clowders: structuredClone(setup?.lobbyDirectory?.clowders ?? []),
      catteries: structuredClone(setup?.lobbyDirectory?.catteries ?? []),
      guideCatAssist: setup?.lobbyGuideCatAssist ?? null,
    },
    language: {
      assistantResponseLanguage: setup?.language?.assistantResponseLanguage ?? 'unspecified',
      uiLanguagePreference: setup?.language?.uiLanguagePreference ?? 'auto',
    },
    guideCatAssist: {
      codeNewDraft: setup?.codeGuideCatAssist ?? null,
      workNewDraft: setup?.workGuideCatAssist ?? null,
    },
    chat: {
      id: chat.id,
      name: chat.name,
      selectedChannelId: chat.selectedChannelId,
      cats: summary.cats,
      channels: summary.channels,
      parallelChatGroups: summary.parallelChatGroups,
      selectedChannel: summary.selectedChannel,
      globalOrchestrator: {
        ...summary.globalOrchestrator,
        status: browserRuntime.reachable ? 'ready' : 'warming',
      },
      newChatDefaults: structuredClone(chat.newChatDefaults),
      capabilities: {
        ...chat.capabilities,
        maxCats: config.maxCats,
        maxChatParticipants: config.maxChatParticipants,
        maxAudienceParticipants: config.maxAudienceParticipants,
        maxParallelChats: config.maxParallelChats,
        debugLiveTrace: config.debugLiveTrace,
        availableSurfaces: listEnabledPlatformSurfaces(),
      },
      conversationBehavior: cloneConversationBehaviorPreferences(
        chat.conversationBehavior,
      ),
      advancedDraftControls: cloneAdvancedDraftControlsPreferences(
        chat.advancedDraftControls,
      ),
      folderBrowsePreferences: structuredClone(
        chat.folderBrowsePreferences ?? createDefaultFolderBrowsePreferences(),
      ),
      bossCatJoinPolicy: resolveBossCatJoinPolicy(chat),
      botBindings,
      newChatAssist: structuredClone(setup?.newChatAssist ?? null),
    },
    runtime: browserRuntime,
    runtimeSetup: setup?.runtimeSetup ?? createUnavailableRuntimeSetupSummary(
      new Error('Runtime setup was missing while building the app shell.'),
    ),
    metadata: createPlatformResponseMetadata({
      generatedAt: now,
      host: config.host,
      port: config.port,
    }),
    bootstrapAttemptId: setup?.bootstrapAttemptId ?? null,
    scopeId: setup?.scopeId ?? '',
    setupCompleteAt: resolvedSetupCompleteAt,
    ownerDisplayName: setup?.ownerDisplayName ?? 'Owner',
    ownerAvatarColor: setup?.ownerAvatarColor ?? null,
    ownerAvatarUrl: setup?.ownerAvatarUrl ?? null,
    lastProductSurface: setup?.lastProductSurface ?? null,
    guideCat: setup?.guideCat ? structuredClone(setup.guideCat) : null,
    assistantPresets: structuredClone(setup?.assistantPresets ?? []),
  };
}

function buildLobbyCats(
  cats: readonly {
    id: string;
    name: string;
    group: ChatCatGroup;
    avatarColor: string | null;
    avatarUrl: string | null;
    status: string;
    createdAt: string;
    defaultExecutionTarget?: { provider: string; instance?: string | null; model?: string | null } | null;
    defaultModelSelection?: ProviderModelSelection | null;
  }[],
): PlatformLobbyCatSummary[] {
  return cats
    .filter((cat) => cat.status === 'active')
    .map((cat) => ({
      id: cat.id,
      name: cat.name,
      avatarColor: cat.avatarColor,
      avatarUrl: cat.avatarUrl,
      isBoss: isAdminCat(cat),
      createdAt: cat.createdAt,
      defaultExecutionTarget: cat.defaultExecutionTarget
        ? {
          provider: cat.defaultExecutionTarget.provider,
          instance: cat.defaultExecutionTarget.instance ?? null,
          model: cat.defaultExecutionTarget.model ?? null,
        }
        : null,
      defaultModelSelection: cloneProviderModelSelection(cat.defaultModelSelection ?? null),
      // Keep lobby payloads target-shaped so renderer surfaces can reuse the
      // shared execution-label resolver instead of inheriting a stale summary.
      executionLabel: null,
    }));
}
