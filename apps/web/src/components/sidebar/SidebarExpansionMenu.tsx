import { msg, useGT, useMessages } from "gt-react";
import { ChevronsDownUpIcon } from "lucide-react";
import { Fragment, type ReactElement } from "react";

import type { SidebarBulkExpansionAction } from "../../sidebarBulkExpansion";
import { Button } from "../ui/button";
import { Menu, MenuItem, MenuPopup, MenuSeparator, MenuTrigger } from "../ui/menu";
import { Tooltip, TooltipPopup, TooltipTrigger } from "../ui/tooltip";

export interface SidebarExpansionMenuEntry {
  readonly action: SidebarBulkExpansionAction;
  readonly label: string;
}

/** Entries the menu and the command palette offer. */
export const SIDEBAR_EXPANSION_MENU_GROUPS: ReadonlyArray<
  ReadonlyArray<SidebarExpansionMenuEntry>
> = [
  [
    { action: "collapse-sections", label: msg("Collapse all sections") },
    { action: "expand-sections", label: msg("Expand all sections") },
  ],
];

export function SidebarExpansionMenu({
  groups,
  onAction,
  trigger,
}: {
  groups: ReadonlyArray<ReadonlyArray<SidebarExpansionMenuEntry>>;
  onAction: (action: SidebarBulkExpansionAction) => void;
  /** Replaces the legacy sidebar's small icon button, keeping the header's own button style. */
  trigger?: ReactElement;
}) {
  const gt = useGT();
  const messages = useMessages();
  const label = gt("Collapse or expand all");
  return (
    <Menu>
      {trigger ? (
        <MenuTrigger render={trigger}>
          <ChevronsDownUpIcon />
        </MenuTrigger>
      ) : (
        <Tooltip>
          <TooltipTrigger
            render={
              <MenuTrigger
                render={<Button size="icon-xs" variant="ghost-muted" aria-label={label} />}
              />
            }
          >
            <ChevronsDownUpIcon className="size-3.5" />
          </TooltipTrigger>
          <TooltipPopup side="right">{label}</TooltipPopup>
        </Tooltip>
      )}
      <MenuPopup align="end" side="bottom">
        {groups.map((entries, index) => (
          <Fragment key={entries[0]?.action ?? index}>
            {index > 0 ? <MenuSeparator /> : null}
            {entries.map((entry) => (
              <MenuItem key={entry.action} onClick={() => onAction(entry.action)}>
                {messages(entry.label)}
              </MenuItem>
            ))}
          </Fragment>
        ))}
      </MenuPopup>
    </Menu>
  );
}
