import type { ContextMenuItem } from "@t3tools/contracts";
import {
  SidebarCustomProjectGroupSortOrder,
  type SidebarCustomProjectGroup,
  type SidebarProjectSortOrder,
} from "@t3tools/contracts/settings";
import * as Schema from "effect/Schema";
import { msg } from "gt-react";

import { m, type MessageResolver } from "../../i18n/messages";

const SIDEBAR_PROJECT_SORT_ORDER_LABELS: Record<SidebarProjectSortOrder, string> = {
  updated_at: msg("Last user message"),
  created_at: msg("Created at"),
  manual: msg("Manual"),
};

export function customProjectGroupSortOrderOptions(
  globalSortOrder: SidebarProjectSortOrder,
  resolve: MessageResolver = m,
): ReadonlyArray<{ readonly value: SidebarCustomProjectGroupSortOrder; readonly label: string }> {
  return [
    {
      value: "inherit",
      label: resolve(
        msg("Sidebar default ({order})", {
          order: resolve(SIDEBAR_PROJECT_SORT_ORDER_LABELS[globalSortOrder]),
        }),
      ),
    },
    { value: "manual", label: resolve(msg("Manual")) },
    { value: "name", label: resolve(msg("Name", { $context: "sort by name" })) },
    { value: "updated_at", label: resolve(msg("Recent activity")) },
  ];
}

const SORT_MENU_ID_PREFIX = "sort-projects:";
const isSortOrder = Schema.is(SidebarCustomProjectGroupSortOrder);

export function buildCustomProjectGroupContextMenuItems(
  group: SidebarCustomProjectGroup,
  globalSortOrder: SidebarProjectSortOrder,
  resolve: MessageResolver = m,
): ContextMenuItem<string>[] {
  const current = group.projectSortOrder ?? "inherit";
  return [
    { id: "rename", label: resolve(msg("Rename group")) },
    {
      id: `${SORT_MENU_ID_PREFIX}submenu`,
      label: resolve(msg("Sort projects")),
      children: customProjectGroupSortOrderOptions(globalSortOrder, resolve).map((option) => ({
        id: `${SORT_MENU_ID_PREFIX}${option.value}`,
        label: option.label,
        ...(option.value === current ? { checked: true } : {}),
      })),
    },
    { id: "delete", label: resolve(msg("Delete group")), icon: "trash", destructive: true },
  ];
}

export function parseCustomProjectGroupSortMenuId(
  id: string | null,
): SidebarCustomProjectGroupSortOrder | null {
  if (!id?.startsWith(SORT_MENU_ID_PREFIX)) return null;
  const value = id.slice(SORT_MENU_ID_PREFIX.length);
  return isSortOrder(value) ? value : null;
}
