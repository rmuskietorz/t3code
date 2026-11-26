import type {
  OrchestrationV2AppThread,
  OrchestrationV2ProviderThread,
  ProviderInstanceId,
} from "@t3tools/contracts";

/**
 * Session imports bind to their CLI conversation via a strong native ref, so the
 * same provider must resume it natively: a handoff would repeat the history, and a
 * new session under the existing id makes the CLI exit. Older imports lack the ref.
 */
export function importedNativeHistoryResumes(input: {
  readonly historyOrigin: OrchestrationV2AppThread["historyOrigin"];
  readonly providerThread:
    | Pick<OrchestrationV2ProviderThread, "nativeThreadRef" | "providerInstanceId">
    | null
    | undefined;
  readonly providerInstanceId: ProviderInstanceId;
}): boolean {
  return (
    input.historyOrigin === "v1_import" &&
    input.providerThread?.nativeThreadRef?.strength === "strong" &&
    input.providerThread.providerInstanceId === input.providerInstanceId
  );
}
