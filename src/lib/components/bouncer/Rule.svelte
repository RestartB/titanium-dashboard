<script lang="ts">
  import { dragHandle } from 'svelte-dnd-action';

  import Row from '#lib/components/ui/row/Row.svelte';
  import Toggle from '#lib/components/ui/inputs/Toggle.svelte';
  import Alert from '#lib/components/ui/Alert.svelte';
  import TriggerPicker from './TriggerPicker.svelte';
  import TriggerTile from './TriggerTile.svelte';
  import CriterionPicker from './CriterionPicker.svelte';
  import CriterionTile from './CriterionTile.svelte';
  import ActionPicker from '#lib/components/pickers/ActionPicker.svelte';
  import ActionTile from '#lib/components/ui/ActionTile.svelte';

  import { GripVertical, Trash, Plus } from '@lucide/svelte';

  import type { ServerBranding, ServerInfo } from '#lib/interfaces/serverInfo.ts';
  import type { BouncerRuleSchema } from '#lib/validators/index.ts';

  let {
    serverBranding,
    serverInfo,
    limit,
    enforcingLimit,
    rule = $bindable(),
    deleteThis
  }: {
    serverBranding: ServerBranding;
    serverInfo: ServerInfo;
    limit: number;
    enforcingLimit: boolean;
    rule: BouncerRuleSchema;
    deleteThis: () => void;
  } = $props();

  let createTriggerOpen = $state(false);
  let createCriterionOpen = $state(false);
  let createActionOpen = $state(false);
</script>

{#if createTriggerOpen}
  <TriggerPicker bind:rule bind:overlayOpen={createTriggerOpen} />
{/if}

{#if createCriterionOpen}
  <CriterionPicker bind:rule bind:overlayOpen={createCriterionOpen} />
{/if}

{#if createActionOpen}
  <ActionPicker type="bouncer" bind:rule bind:overlayOpen={createActionOpen} />
{/if}

<div>
  <Row class="space-y-2">
    <div class="flex flex-wrap items-center gap-4">
      <button class="cursor-grab touch-none text-zinc-300 active:cursor-grabbing" use:dragHandle aria-label="Drag rule">
        <GripVertical />
      </button>
      <input class="min-w-16 flex-1 truncate" placeholder="Enter rule name..." bind:value={rule.rule_name} />
      <Toggle bind:toggled={rule.enabled} />

      <button
        class="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-red-600 bg-red-700 p-2 px-2 text-base transition-colors hover:bg-red-600 sm:p-1"
        onclick={deleteThis}
      >
        <Trash size={16} class="shrink-0" />
        <p class="hidden sm:block">Delete Rule</p>
      </button>
    </div>

    <div
      class="space-y-2 transition-opacity"
      class:opacity-30={!rule.enabled}
      class:pointer-events-none={!rule.enabled}
      class:select-none={!rule.enabled}
    >
      <div>
        <h2 class="font-bold">Triggers</h2>
        <p>What triggers this rule to be checked.</p>
        <div class="mt-2 flex h-fit w-full flex-wrap gap-2 rounded-lg bg-zinc-700 p-2">
          <button
            class="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-zinc-600 bg-zinc-700 p-1 px-2 text-base transition-colors hover:bg-zinc-600"
            onclick={() => (createTriggerOpen = true)}
          >
            <Plus size={16} />
            <p>Add Trigger...</p>
          </button>

          {#if rule.member_join}
            <TriggerTile type="Member Join" deleteThis={() => (rule.member_join = false)} />
          {/if}
          {#if rule.member_update}
            <TriggerTile type="Member Update" deleteThis={() => (rule.member_update = false)} />
          {/if}
          {#if rule.suspicious_reaction}
            <TriggerTile type="Suspicious Reaction" deleteThis={() => (rule.suspicious_reaction = false)} />
          {/if}
        </div>
      </div>

      <div>
        <h2 class="font-bold">Criteria</h2>
        <p>The criteria that must be met before actions are ran.</p>
        <div class="mt-2 flex h-fit w-full flex-wrap gap-2 rounded-lg bg-zinc-700 p-2">
          <button
            class="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-zinc-600 bg-zinc-700 p-1 px-2 text-base transition-colors hover:bg-zinc-600"
            onclick={() => (createCriterionOpen = true)}
          >
            <Plus size={16} />
            <p>Add Criterion...</p>
          </button>
          {#each rule?.criteria as _, index (index)}
            <CriterionTile
              {limit}
              {enforcingLimit}
              bind:criterion={rule.criteria[index]}
              deleteThis={() => rule.criteria.splice(index, 1)}
            />
          {/each}
        </div>
      </div>

      {#if (rule.member_join || rule.member_update) && rule.criteria.length === 0}
        <Alert>At least 1 criteria is required for member join / update triggers.</Alert>
      {/if}

      <div>
        <h2 class="font-bold">Actions</h2>
        <p>Ran when all criteria are met.</p>
        <div class="mt-2 flex h-fit w-full flex-wrap gap-2 rounded-lg bg-zinc-700 p-2">
          <button
            class="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-zinc-600 bg-zinc-700 p-1 px-2 text-base transition-colors hover:bg-zinc-600"
            onclick={() => (createActionOpen = true)}
          >
            <Plus size={16} />
            <p>Add Action...</p>
          </button>
          {#each rule?.actions as _, index (index)}
            <ActionTile
              {serverBranding}
              {serverInfo}
              actionKind="automod"
              bind:action={rule.actions[index]}
              deleteThis={() => rule.actions.splice(index, 1)}
            />
          {/each}
        </div>
      </div>

      <div class="flex items-center gap-2">
        <Toggle bind:toggled={rule.match_all_criteria} />
        <p>Require all criteria to match before triggering</p>
      </div>
      <div class="flex items-center gap-2">
        <Toggle bind:toggled={rule.stop_if_triggered} />
        <p>Stop processing further rules if this one matches</p>
      </div>
    </div>
  </Row>
</div>
