import {
  SidebarCustomProjectGroupSortOrder,
  type SidebarCustomProjectGroup,
  type SidebarProjectSortOrder,
} from "@t3tools/contracts/settings";
import * as Schema from "effect/Schema";
import { T, useGT, useMessages } from "gt-react";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import {
  customProjectGroupActions,
  useCustomProjectGroups,
  useCustomProjectGroupsEnabled,
} from "~/hooks/useCustomProjectGroups";
import { updateClientSettings, useClientSettings } from "~/hooks/useSettings";
import { Button } from "../ui/button";
import { DraftInput } from "../ui/draft-input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "../ui/select";
import { customProjectGroupSortOrderOptions } from "../sidebar/customProjectGroupSort";
import { Switch } from "../ui/switch";
import { Textarea } from "../ui/textarea";
import { SettingsRow } from "./settingsLayout";
import { useSearchableSetting } from "./settingsSearch";

const parsePathRules = (text: string) =>
  text
    .split("\n")
    .map((rule) => rule.trim())
    .filter((rule) => rule.length > 0);

function PathRulesInput({ group }: { group: SidebarCustomProjectGroup }) {
  const gt = useGT();
  const actions = customProjectGroupActions;
  const committed = group.pathRules.join("\n");
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Textarea
      size="sm"
      aria-label={gt("Path rules for {name}", { name: group.name })}
      placeholder={"/var/www/*\nC:\\Users\\me\\projects\\**"}
      spellCheck={false}
      value={draft ?? committed}
      onFocus={() => setDraft(committed)}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        const next = parsePathRules(draft ?? committed);
        setDraft(null);
        if (next.join("\n") !== committed) void actions.setPathRules(group.id, next);
      }}
    />
  );
}

const isGroupSortOrder = Schema.is(SidebarCustomProjectGroupSortOrder);

function GroupSortOrderSelect({
  group,
  globalSortOrder,
}: {
  group: SidebarCustomProjectGroup;
  globalSortOrder: SidebarProjectSortOrder;
}) {
  const gt = useGT();
  const messages = useMessages();
  const actions = customProjectGroupActions;
  const options = customProjectGroupSortOrderOptions(globalSortOrder, messages);
  const current = group.projectSortOrder ?? "inherit";
  return (
    <Select
      value={current}
      onValueChange={(value) => {
        if (isGroupSortOrder(value)) void actions.setProjectSortOrder(group.id, value);
      }}
    >
      <SelectTrigger
        size="sm"
        className="w-44"
        aria-label={gt("Project order in {name}", { name: group.name })}
      >
        <SelectValue>{options.find((option) => option.value === current)?.label}</SelectValue>
      </SelectTrigger>
      <SelectPopup align="end" alignItemWithTrigger={false}>
        {options.map((option) => (
          <SelectItem hideIndicator key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}

export function CustomProjectGroupsSettings() {
  const gt = useGT();
  const enabled = useCustomProjectGroupsEnabled();
  const groups = useCustomProjectGroups();
  const globalSortOrder = useClientSettings((settings) => settings.sidebarProjectSortOrder);
  const actions = customProjectGroupActions;
  const setting = useSearchableSetting();

  return (
    <>
      <SettingsRow
        {...setting("custom-project-groups")}
        description={gt(
          "Sort projects into your own groups, such as Work and Personal, and filter threads by group.",
        )}
        control={
          <Switch
            checked={enabled}
            onCheckedChange={(checked) =>
              updateClientSettings({ sidebarCustomProjectGroupsEnabled: Boolean(checked) })
            }
            aria-label={gt("Custom project groups")}
          />
        }
      />
      {enabled
        ? groups.map((group, index) => (
            <SettingsRow
              key={group.id}
              title={
                <DraftInput
                  size="sm"
                  className="w-full sm:w-56"
                  aria-label={gt("Group name")}
                  value={group.name}
                  onCommit={(name) => {
                    const trimmed = name.trim();
                    if (trimmed.length > 0) void actions.renameGroup(group.id, trimmed);
                  }}
                />
              }
              description={gt(
                "Projects matching a rule join this group unless you moved them yourself. One rule per line; * matches within a folder, ** across folders.",
              )}
              control={
                <div className="flex items-center gap-1">
                  <GroupSortOrderSelect group={group} globalSortOrder={globalSortOrder} />
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={gt("Move {name} up", { name: group.name })}
                    disabled={index === 0}
                    onClick={() => actions.moveGroupBy(group.id, -1)}
                  >
                    <ArrowUpIcon />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={gt("Move {name} down", { name: group.name })}
                    disabled={index === groups.length - 1}
                    onClick={() => actions.moveGroupBy(group.id, 1)}
                  >
                    <ArrowDownIcon />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={gt("Delete {name}", { name: group.name })}
                    onClick={() => void actions.deleteGroup(group.id)}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
              }
            >
              <PathRulesInput group={group} />
            </SettingsRow>
          ))
        : null}
      {enabled ? (
        <SettingsRow
          title={gt("Add a group")}
          description={gt(
            "Drag projects onto a group in the sidebar, or use Move to group in a project's menu.",
          )}
          control={
            <Button
              size="sm"
              variant="outline"
              onClick={() => actions.createGroup(`Group ${groups.length + 1}`)}
            >
              <PlusIcon />
              <T>Add group</T>
            </Button>
          }
        />
      ) : null}
    </>
  );
}
