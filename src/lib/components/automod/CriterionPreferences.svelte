<script lang="ts">
  import FullscreenOverlay from '#lib/components/ui/FullscreenOverlay.svelte';
  import LimitPill from '#lib/components/ui/LimitPill.svelte';
  import Toggle from '#lib/components/ui/inputs/Toggle.svelte';
  import Duration from '#lib/components/ui/inputs/Duration.svelte';
  import Number from '#lib/components/ui/inputs/Number.svelte';
  import WordTile from '#lib/components/ui/WordTile.svelte';
  import Alert from '#lib/components/ui/Alert.svelte';
  import Tip from '#lib/components/ui/Tip.svelte';
  import { Plus } from '@lucide/svelte';

  import type { AutomodCriterionSchema } from '#lib/validators/automod.ts';

  let {
    criterion = $bindable(),
    limit,
    enforcingLimit,
    overlayOpen = $bindable(true)
  }: { criterion: AutomodCriterionSchema; limit: number; enforcingLimit: boolean; overlayOpen?: boolean } = $props();

  let newWordInput = $state('');
</script>

<FullscreenOverlay title="Set Preferences" padding={16} gap={16} bind:overlayOpen>
  {#if criterion.type === 'word_list'}
    <div class="w-full text-left">
      <p class="font-medium">Words</p>
      <p class="mb-2 text-sm text-zinc-400">Enter the words or phrases to match.</p>

      {#if enforcingLimit}
        <LimitPill amount={criterion.words?.length || 0} {limit} />
      {/if}

      <div class="my-2 flex h-fit w-full flex-wrap gap-2 rounded-lg bg-zinc-800 p-2">
        <div
          class="flex max-w-40 items-center justify-center gap-2 rounded-lg border-2 border-zinc-600 bg-zinc-700 p-1 px-2 text-base"
          class:opacity-50={enforcingLimit && (criterion.words?.length || 0) >= limit}
          class:cursor-not-allowed={enforcingLimit && (criterion.words?.length || 0) >= limit}
        >
          <input
            type="text"
            placeholder="Add Word..."
            class="h-full w-full"
            disabled={enforcingLimit && (criterion.words?.length || 0) >= limit}
            onkeydown={(e) => {
              if (e.key === 'Enter' && newWordInput) {
                criterion.words?.push(newWordInput);
                newWordInput = '';
              }
            }}
            bind:value={newWordInput}
          />
          <button
            class="cursor-pointer rounded-lg p-1 transition-colors hover:bg-zinc-600"
            disabled={enforcingLimit && (criterion.words?.length || 0) >= limit}
            onclick={() => {
              if (newWordInput) {
                criterion.words?.push(newWordInput);
                newWordInput = '';
              }
            }}
            aria-label="Add word"
          >
            <Plus size={16} />
          </button>
        </div>
        {#if criterion.words}
          {#each criterion.words as word, index (index)}
            <WordTile deleteThis={() => criterion.words?.splice(index, 1)} {word} />
          {/each}
        {/if}
      </div>

      <div class="mt-2 flex flex-wrap items-center gap-2">
        <div class="flex items-center gap-2">
          <Toggle bind:toggled={criterion.match_whole_word} />
          <p class="text-sm text-zinc-300/60">Match whole word</p>
        </div>

        <div class="flex items-center gap-2">
          <Toggle bind:toggled={criterion.match_all_words} />
          <p class="text-sm text-zinc-300/60">Match all words</p>
        </div>

        <div class="flex items-center gap-2">
          <Toggle bind:toggled={criterion.case_sensitive} />
          <p class="text-sm text-zinc-300/60">Case Sensitive</p>
        </div>
      </div>
    </div>
  {:else if criterion.type.startsWith('words_')}
    <div class="w-full text-left">
      <p class="font-medium">Severity Threshold</p>
      <p class="mb-2 text-sm text-zinc-400">
        How severe the language needs to be for this to trigger; higher number = more severe.
      </p>

      <div class="flex items-center justify-center gap-2">
        <div class="min-w-0 flex-1">
          <input
            type="range"
            min="1"
            max="4"
            class="h-3 w-full appearance-none rounded-full border border-zinc-600 bg-zinc-800
            [&::-moz-range-thumb]:size-5
            [&::-moz-range-thumb]:cursor-grab
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:border-0
          [&::-moz-range-thumb]:bg-zinc-400

            [&::-webkit-slider-thumb]:size-5
            [&::-webkit-slider-thumb]:cursor-grab
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-zinc-400"
            bind:value={criterion.threshold}
          />

          <div class="mx-2.75 mt-2 flex justify-between" aria-hidden="true">
            <span class="h-2 w-px bg-zinc-500"></span>
            <span class="h-2 w-px bg-zinc-500"></span>
            <span class="h-2 w-px bg-zinc-500"></span>
            <span class="h-2 w-px bg-zinc-500"></span>
          </div>
        </div>

        <p class="w-10 text-center font-bold">{criterion.threshold}</p>
      </div>
    </div>

    {#if criterion.threshold === 1}
      <Alert>
        This will likely identify false positives and may not work as expected. It will identify all levels of severity
        in Titanium's word list, including very weak language and emoji combos.
      </Alert>
    {:else if criterion.threshold === 2}
      <Tip>Identifies less severe to more severe language, as well as emoji combos. Good sweet spot.</Tip>
    {:else if criterion.threshold === 3}
      <Tip>Identifies more severe language. Good for avoiding less severe language that you may not want to catch.</Tip>
    {:else if criterion.threshold === 4}
      <Alert>Only identifies the most severe language. May miss some language that you would expect to catch.</Alert>
    {/if}
  {:else if criterion.type.endsWith('_spam')}
    <div class="w-full text-left">
      <p class="font-medium">Duration</p>
      <p class="mb-2 text-sm text-zinc-400">
        Set the duration of messages to check. Example: 60s - last 60 seconds of messages from the user will be checked.
      </p>
      <Duration class="w-full p-2" border={false} bind:seconds={criterion.duration} />
    </div>

    <div class="w-full text-left">
      <p class="mt-2 font-medium">Threshold</p>
      <p class="mb-2 text-sm text-zinc-400">
        If there are this amount of matches or more, the criteria will be met. Example: 5 emojis - messages within the
        duration specified above must have 5 emojis or more to trigger the criteria.
      </p>
      <Number
        min={1}
        max={1_892_160_000}
        class="w-full bg-zinc-800! p-2"
        border={false}
        bind:value={criterion.threshold}
      />
    </div>
  {/if}
</FullscreenOverlay>
