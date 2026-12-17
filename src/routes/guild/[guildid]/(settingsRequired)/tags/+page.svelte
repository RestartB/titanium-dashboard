<script lang="ts">
  import { getTags, createTag } from '#lib/remote/tags.remote.ts';
  import { newTagSchema } from '#lib/validators/tags.ts';

  import Saver from '#lib/components/Saver.svelte';
  import Toggle from '#lib/components/ui/inputs/Toggle.svelte';
  import ToggledContent from '#lib/components/ui/ToggledContent.svelte';
  import FullscreenOverlay from '#lib/components/ui/FullscreenOverlay.svelte';
  import Button from '#lib/components/ui/inputs/Button.svelte';
  import Tag from '#lib/components/tags/Tag.svelte';
  import TagForm from '#lib/components/tags/TagForm.svelte';
  import ToggleRow from '#lib/components/ui/row/ToggleRow.svelte';
  import AnchorRow from '#lib/components/ui/row/AnchorRow.svelte';
  import Pagination from '#lib/components/ui/Pagination.svelte';
  import LimitPill from '#lib/components/ui/LimitPill.svelte';
  import { RefreshCw, Plus, LoaderCircle, X, MessageCircle, ChevronRight } from '@lucide/svelte';

  const { data } = $props();
  let dataState = $state(data);

  let overlayOpen = $state(false);
  let advMode = $state(false);

  let currentPage = $state(1);
  let tagsFunction = $derived(
    getTags({
      guildId: data.serverBranding.id,
      limit: 50,
      offset: 50 * currentPage - 50
    })
  );
  let totalCount = $derived((await tagsFunction).total_count);
  let pageCount = $derived(Math.max(1, Math.ceil(totalCount / 50)));

  $effect(() => {
    if (createTag.result && createTag.result.success) {
      overlayOpen = false;
      advMode = false;
    }
  });

  function changePage(page: number) {
    currentPage = page;
  }
</script>

{#snippet submitButton()}
  <Button class="ml-auto w-fit bg-green-700! hover:bg-green-600!" border={false} smallPadding={true} type="submit">
    Submit
  </Button>
{/snippet}

{#if overlayOpen}
  <form
    {...createTag.preflight(newTagSchema).enhance(async (form) => {
      try {
        form.validate({ preflightOnly: true });
        if (!(await form.submit()) || !form.result || !form.result.success) {
          return;
        }
        form.element.reset();
      } catch (error) {
        console.error('Error when creating tag: ', error);
      }
    })}
    class="absolute"
  >
    <FullscreenOverlay
      title="Create Tag"
      padding={16}
      gap={16}
      height={1000}
      width={800}
      bottomRow={submitButton}
      bind:overlayOpen
    >
      <TagForm form={createTag} guildId={data.serverBranding.id} cv2={advMode} />
    </FullscreenOverlay>
  </form>
{/if}

<Saver {data} page="tags" bind:dataState />

<div class="flex items-center justify-between gap-4">
  <div class="flex-1">
    <h2 class="text-4xl font-bold">Tags</h2>
    <p>Send server wide quick responses with key words. Create new tags, or click on a tag to edit or delete.</p>
  </div>
  <Toggle bind:toggled={dataState.serverSettings.modules.tags} />
</div>

<ToggledContent enabled={dataState.serverSettings.modules.tags}>
  <p class="text-base font-bold text-zinc-300/60">Settings</p>

  <ToggleRow bind:toggled={dataState.pageSettings.allow_user_tags}>
    <div>
      <h2 class="text-xl font-bold">Allow User Tags</h2>
      <p>Allow user tags in this server. Users will be able to use their own tags.</p>
    </div>
  </ToggleRow>

  <AnchorRow href="/guild/{dataState.serverBranding.id}/tags/responses" Icon={ChevronRight} title="View Cases">
    <div class="flex h-full w-full items-center gap-4">
      <div class="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-600 xs:flex">
        <MessageCircle size={28} />
      </div>
      <div>
        <h2 class="text-xl font-bold">Quick Responses</h2>
        <p>
          Create quick responses to send tags quicker. When a message starts with your keyword, the tag will be sent.
        </p>
      </div>
    </div>
  </AnchorRow>

  <hr class="border-zinc-500" />
  <p class="text-base font-bold text-zinc-300/60">Manage Server Tags</p>

  {#if data.serverSettings.modules.tags}
    <svelte:boundary>
      <div class="flex flex-wrap items-center gap-2">
        <Button
          onclick={() => tagsFunction.refresh()}
          disablePadding={true}
          disabled={$effect.pending() ? true : false}
          class="p-2 transition-all disabled:cursor-not-allowed disabled:opacity-50"
        >
          {#if $effect.pending()}
            <RefreshCw size={20} class="shrink-0 animate-spin" />
          {:else}
            <RefreshCw size={20} class="shrink-0" />
          {/if}
        </Button>

        <Button
          onclick={() => {
            advMode = false;
            overlayOpen = true;
          }}
          smallPadding={true}
          disabled={$effect.pending() || (totalCount >= data.serverInfo.limits.tags && data.serverInfo.limits.enforcing)
            ? true
            : false}
          class="transition-all"
        >
          <Plus size={20} class="shrink-0" />
          Create Basic Tag
        </Button>

        <Button
          onclick={() => {
            advMode = true;
            overlayOpen = true;
          }}
          smallPadding={true}
          disabled={$effect.pending() || (totalCount >= data.serverInfo.limits.tags && data.serverInfo.limits.enforcing)
            ? true
            : false}
          class="transition-all"
        >
          <Plus size={20} class="shrink-0" />
          Create Advanced Tag
        </Button>
      </div>

      {#if data.serverInfo.limits.enforcing}
        <LimitPill amount={totalCount} limit={data.serverInfo.limits.tags} />
      {/if}

      <ul class="space-y-2">
        {#each (await tagsFunction).tags as tag (tag.id)}
          <Tag {tag} guildId={data.serverBranding.id} />
        {/each}

        <Pagination
          {changePage}
          pageCount={await pageCount}
          disabled={$effect.pending() ? true : false}
          bind:currentPage
        />
      </ul>

      {#snippet pending()}
        <div class="flex w-fit items-center gap-2">
          <LoaderCircle size={20} class="shrink-0 animate-spin" />
          Loading...
        </div>
      {/snippet}

      {#snippet failed()}
        <div class="flex w-fit items-center gap-4 font-bold">
          <X size={20} class="shrink-0" />
          An error occurred. Please reload the page and try again.
        </div>
      {/snippet}
    </svelte:boundary>
  {:else if !data.serverSettings.modules.tags && dataState.serverSettings.modules.tags}
    <p>To manage server tags, please save your settings first.</p>
  {:else}
    <p>To manage server tags, please enable the tags feature.</p>
  {/if}
</ToggledContent>
