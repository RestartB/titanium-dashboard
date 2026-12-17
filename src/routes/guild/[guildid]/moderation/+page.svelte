<script lang="ts">
  import { DiscordPermission } from '#lib/helpers/discord.ts';

  import { Row, ToggleRow, AnchorRow } from '#lib/components/ui/row/index.ts';
  import Toggle from '#lib/components/ui/inputs/Toggle.svelte';
  import NumberInput from '#lib/components/ui/inputs/Number.svelte';
  import Saver from '#lib/components/Saver.svelte';
  import Beta from '#lib/components/ui/Beta.svelte';
  import ToggledContent from '#lib/components/ui/ToggledContent.svelte';
  import Assistant from '#lib/components/permissions/Assistant.svelte';
  import PermRow from '#lib/components/permissions/PermRow.svelte';
  import Tip from '#lib/components/ui/Tip.svelte';
  import TextArea from '#lib/components/ui/inputs/TextArea.svelte';
  import { ChevronRight, Book } from '@lucide/svelte';

  const { data } = $props();
  let dataState = $state(data);
</script>

<Saver page="moderation" {data} bind:dataState />

{#if dataState.serverSettings}
  <div class="flex items-center justify-between gap-4">
    <div class="flex-1">
      <h2 class="text-4xl font-bold">Moderation</h2>
      <p>Moderate your server and manage cases.</p>
    </div>
    <Toggle bind:toggled={dataState.serverSettings.modules.moderation} />
  </div>
{/if}

<ToggledContent enabled={dataState.serverSettings && dataState.serverSettings.modules.moderation}>
  {#if data.serverInfo}
    <Assistant
      permissions={BigInt(data.serverInfo.bot_permissions)}
      allRequired={DiscordPermission.ModerateMembers |
        DiscordPermission.KickMembers |
        DiscordPermission.BanMembers |
        DiscordPermission.ManageMessages |
        DiscordPermission.ReadMessageHistory |
        DiscordPermission.ViewAuditLog}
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
        required={DiscordPermission.ManageMessages}
        title="Manage Messages"
        description="Allows Titanium to purge messages."
      />
      <PermRow
        permissions={BigInt(data.serverInfo.bot_permissions)}
        required={DiscordPermission.ReadMessageHistory}
        title="View Message History"
        description="Allows Titanium to check what messages need to be purged."
      />
      <PermRow
        permissions={BigInt(data.serverInfo.bot_permissions)}
        required={DiscordPermission.ViewAuditLog}
        title="View Audit Log"
        description="Allows Titanium to monitor external moderation events."
      />
    </Assistant>
  {/if}

  <AnchorRow href="/guild/{dataState.serverBranding.id}/moderation/cases" Icon={ChevronRight} title="View Cases">
    <div class="flex h-full w-full items-center gap-4">
      <div class="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-600 xs:flex">
        <Book size={28} />
      </div>
      <div>
        <h2 class="text-xl font-bold">Cases</h2>
        <p>View moderation cases that have been created in this server.</p>
      </div>
      <Beta class="ml-auto w-fit shrink-0" />
    </div>
  </AnchorRow>

  <hr class="border-zinc-500" />
  <p class="text-base font-bold text-zinc-300/60">General Settings</p>

  <ToggleRow bind:toggled={dataState.pageSettings.dm_users}>
    <div>
      <h2 class="text-xl font-bold">DM Users</h2>
      <p>
        When this option is enabled, Titanium will attempt to DM users when a case is created against them as a result
        of a moderation action. This includes actions like bans, kicks, mutes, and warnings.
      </p>
    </div>
  </ToggleRow>

  <ToggleRow bind:toggled={dataState.pageSettings.external_cases}>
    <div>
      <h2 class="text-xl font-bold">Create External Cases</h2>
      <p>
        Titanium will monitor the server's audit log, and create cases for users punished not using Titanium - for
        example, using the built in Discord tools or a different moderation bot.
      </p>
    </div>
  </ToggleRow>

  <hr class="border-zinc-500" />
  <p class="text-base font-bold text-zinc-300/60">Punishment Defaults</p>

  <Row>
    <div>
      <h2 class="text-xl font-bold">Ban Delete Days</h2>
      <p>
        Enter the amount of days of a user's messages that should be purged when a user is banned from the server. A max
        of 7 days is allowed. Enter 0 to disable.
      </p>
    </div>
    <NumberInput bind:value={dataState.pageSettings.ban_days} min={0} max={7} class="mt-2" />
  </Row>

  <hr class="border-zinc-500" />
  <p class="text-base font-bold text-zinc-300/60">Additional Info</p>

  <Tip>
    Set additional information here that will always be displayed in the DM sent to users when they are punished. A
    maximum of 256 characters is allowed for each.
  </Tip>

  <Row>
    <div>
      <h2 class="text-xl font-bold">Warnings</h2>
      <p>Additional information to be displayed in warning DMs.</p>
    </div>
    <TextArea bind:value={dataState.pageSettings.warn_additional} class="mt-2" />
  </Row>

  <Row>
    <div>
      <h2 class="text-xl font-bold">Mutes</h2>
      <p>Additional information to be displayed in mute DMs.</p>
    </div>
    <TextArea bind:value={dataState.pageSettings.mute_additional} class="mt-2" />
  </Row>

  <Row>
    <div>
      <h2 class="text-xl font-bold">Kicks</h2>
      <p>Additional information to be displayed in kick DMs.</p>
    </div>
    <TextArea bind:value={dataState.pageSettings.kick_additional} class="mt-2" />
  </Row>

  <Row>
    <div>
      <h2 class="text-xl font-bold">Bans</h2>
      <p>Additional information to be displayed in ban DMs.</p>
    </div>
    <TextArea bind:value={dataState.pageSettings.ban_additional} class="mt-2" />
  </Row>
</ToggledContent>
