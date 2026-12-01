import { useAtomValue } from "@effect/atom-react";
import {
  isAtomCommandInterrupted,
  squashAtomCommandFailure,
} from "@t3tools/client-runtime/state/runtime";
import { Atom } from "effect/reactivity";
import { useGT } from "gt-react";
import { useState } from "react";

import { toastManager } from "../components/ui/toast";
import { agentSessionImportAll } from "../state/agentSessions";
import type { EnvironmentPresentation } from "../state/environments";
import { useAtomCommand } from "../state/use-atom-command";

/** Re-imports Claude and Codex sessions on every given environment that supports it. */
export function useAgentSessionReimport(environments: ReadonlyArray<EnvironmentPresentation>) {
  const gt = useGT();
  const [pending, setPending] = useState(false);
  const run = useAtomCommand(agentSessionImportAll);
  const supported = environments.filter(
    (environment) =>
      environment.connection.phase === "connected" &&
      environment.serverConfig?.environment.capabilities.agentSessionImportAll === true,
  );
  const allowedIds = useAtomValue(
    Atom.make((get) =>
      supported.flatMap((environment) =>
        get(agentSessionImportAll.permissionAtom(environment.environmentId))
          ? [environment.environmentId]
          : [],
      ),
    ),
  );

  const importAll = async () => {
    const results = await Promise.all(
      supported
        .filter((environment) => allowedIds.includes(environment.environmentId))
        .map(async (environment) => {
          const result = await run({ environmentId: environment.environmentId, input: {} });
          if (result._tag === "Success") return result.value.createdCount;
          if (!isAtomCommandInterrupted(result)) {
            toastManager.add({
              type: "error",
              title: gt("Could not import sessions on {environment}", {
                environment: environment.label,
              }),
              description: String(squashAtomCommandFailure(result)),
            });
          }
          return null;
        }),
    );
    const succeeded = results.filter((count) => count !== null);
    if (succeeded.length === 0) return;
    const created = succeeded.reduce((sum, count) => sum + count, 0);
    toastManager.add({
      type: "success",
      title:
        created === 0
          ? gt("No new sessions")
          : gt(
              "{count, plural, one {Imported {count} new session} other {Imported {count} new sessions}}",
              { count: created },
            ),
    });
  };

  // React Compiler does not support `try`/`finally` without `catch`.
  const reimport = async () => {
    if (pending) return;
    setPending(true);
    await importAll().finally(() => setPending(false));
  };

  return {
    supported: supported.length > 0,
    allowed: allowedIds.length > 0,
    pending,
    reimport,
  };
}
