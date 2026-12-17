<script lang="ts">
  import { flip } from 'svelte/animate';
  import { DiscordPermission } from '#lib/helpers/discord.ts';
  import { dragHandleZone, SHADOW_ITEM_MARKER_PROPERTY_NAME } from 'svelte-dnd-action';

  import Rule from '#lib/components/bouncer/Rule.svelte';
  import Toggle from '#lib/components/ui/inputs/Toggle.svelte';
  import Button from '#lib/components/ui/inputs/Button.svelte';
  import ToggledContent from '#lib/components/ui/ToggledContent.svelte';
  import Saver from '#lib/components/Saver.svelte';
  import { AnchorRow } from '#lib/components/ui/row/index.ts';
  import Alert from '#lib/components/ui/Alert.svelte';
  import Tip from '#lib/components/ui/Tip.svelte';
  import LimitPill from '#lib/components/ui/LimitPill.svelte';
  import Assistant from '#lib/components/permissions/Assistant.svelte';
  import PermRow from '#lib/components/permissions/PermRow.svelte';
  import { Plus, ScrollText, ChevronRight } from '@lucide/svelte';

  import type { BouncerRuleSchema } from '#lib/validators/bouncer.ts';
  import type { DndEvent } from 'svelte-dnd-action';

  type DndAutomodRule = BouncerRuleSchema & Partial<Record<typeof SHADOW_ITEM_MARKER_PROPERTY_NAME, boolean>>;

  const { data } = $props();
  let dataState = $state(data);
  const flipDurationMs = 300;

  function createBlankRule(order: number): BouncerRuleSchema {
    return {
      id: crypto.randomUUID(),

      rule_name: '',
      enabled: true,
      match_all_criteria: true,

      order: order,
      stop_if_triggered: false,

      member_join: false,
      member_update: false,
      suspicious_reaction: false,

      actions: [],
      criteria: []
    };
  }

  function handleSort(e: CustomEvent<DndEvent<BouncerRuleSchema>>) {
    dataState.pageSettings.rules = e.detail.items.map((rule, order) => ({
      ...rule,
      order
    }));
  }

  function getShadowMarker(rule: BouncerRuleSchema) {
    return (rule as DndAutomodRule)[SHADOW_ITEM_MARKER_PROPERTY_NAME];
  }
</script>

<Saver page="bouncer" {data} bind:dataState />

<div class="flex items-center justify-between gap-4">
  <div class="flex-1">
    <h2 class="text-4xl font-bold">Bouncer</h2>
    <p>Monitor users as they join and update their profiles.</p>
  </div>
  <Toggle bind:toggled={dataState.serverSettings.modules.bouncer} />
</div>

{#if !dataState.serverSettings.modules.moderation}
  <Alert>To enable this feature, enable the Moderation feature first.</Alert>
{/if}

<ToggledContent enabled={dataState.serverSettings.modules.bouncer && dataState.serverSettings.modules.moderation}>
  <Assistant
    permissions={BigInt(data.serverInfo.bot_permissions)}
    allRequired={DiscordPermission.ModerateMembers |
      DiscordPermission.KickMembers |
      DiscordPermission.BanMembers |
      DiscordPermission.ManageRoles |
      DiscordPermission.ManageNicknames}
  >
    <PermRow
      permissions={BigInt(data.serverInfo.bot_permissions)}
      required={DiscordPermission.ModerateMembers}
      title="Timeout Users"
      description="Allows Titanium to mute and unmute members."
    />
    <PermRow
      permissions={BigInt(data.serverInfo.bot_permissions)}
      required={DiscordPermission.KickMembers}
      title="Kick Users"
      description="Allows Titanium to kick members."
    />
    <PermRow
      permissions={BigInt(data.serverInfo.bot_permissions)}
      required={DiscordPermission.BanMembers}
      title="Ban Users"
      description="Allows Titanium to ban and unban members."
    />
    <PermRow
      permissions={BigInt(data.serverInfo.bot_permissions)}
      required={DiscordPermission.ManageRoles}
      title="Manage Roles"
      description="Allows Titanium to add, remove and toggle roles."
    />
    <PermRow
      permissions={BigInt(data.serverInfo.bot_permissions)}
      required={DiscordPermission.ManageNicknames}
      title="Manage Nicknames"
      description="Allows Titanium to reset nicknames."
    />
  </Assistant>

  <AnchorRow href="/guild/{dataState.serverBranding.id}/logging#titanium" Icon={ChevronRight} title="Configure Logs">
    <div class="flex h-full items-center gap-4">
      <div class="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-600 xs:flex">
        <ScrollText size={28} />
      </div>
      <div>
        <h2 class="text-xl font-bold">Log Channel</h2>
        <p>Go to the Titanium category on the logging page to add a channel for bouncer logs.</p>
      </div>
    </div>
  </AnchorRow>

  <hr class="border-zinc-500" />
  <p class="text-base font-bold text-zinc-300/60">Rules</p>

  <div class="flex flex-wrap items-center gap-2">
    <Button
      onclick={() => {
        dataState.pageSettings.rules.push(createBlankRule(dataState.pageSettings.rules.length));
      }}
      disabled={data.serverInfo.limits.enforcing &&
        dataState.pageSettings.rules.length >= data.serverInfo.limits.automod_rules}
    >
      <Plus size={20} />
      Add Rule
    </Button>

    {#if data.serverInfo.limits.enforcing}
      <LimitPill amount={dataState.pageSettings.rules.length} limit={data.serverInfo.limits.automod_rules} />
    {/if}
  </div>

  <Tip>
    Rules run in the order they are in below. Use the drag handle in the top left of each rule to change the running
    order.
  </Tip>

  <section
    use:dragHandleZone={{
      items: dataState.pageSettings.rules,
      flipDurationMs
    }}
    onconsider={handleSort}
    onfinalize={handleSort}
    class="flex flex-col gap-4"
  >
    {#each dataState.pageSettings.rules as rule, index (`${rule.id}-${getShadowMarker(rule) ?? ''}`)}
      <div animate:flip={{ duration: flipDurationMs }} data-is-dnd-shadow-item-hint={getShadowMarker(rule)}>
        <Rule
          serverBranding={dataState.serverBranding}
          serverInfo={dataState.serverInfo}
          limit={data.serverInfo.limits.bad_word_list_size}
          enforcingLimit={data.serverInfo.limits.enforcing}
          bind:rule={dataState.pageSettings.rules[index]}
          deleteThis={() => dataState.pageSettings.rules.splice(index, 1)}
        />
      </div>
    {/each}
  </section>
</ToggledContent>
