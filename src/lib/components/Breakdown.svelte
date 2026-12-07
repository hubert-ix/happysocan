<script>
	import BarList from './BarList.svelte';
	import { DIMENSIONS } from '#lib/dimensions.js';

	/** breakdowns: { [dim]: rows }; dims: which tabs to show */
	let { breakdowns, dims = DIMENSIONS.map((d) => d.key), title = 'Breakdown' } = $props();

	let tabs = $derived(DIMENSIONS.filter((d) => dims.includes(d.key) && breakdowns[d.key]));
	let active = $state(null);
	let current = $derived(active ?? tabs[0]?.key);

	function withLinks(dim, rows) {
		if (dim !== 'work') return rows;
		return rows.map((r) => ({ ...r, href: r.ref_id ? `/works/${r.ref_id}` : undefined }));
	}
</script>

<section class="card">
	<div class="head">
		<h2>{title}</h2>
		<div class="tabs" role="tablist">
			{#each tabs as t (t.key)}
				<button
					role="tab"
					aria-selected={current === t.key}
					class:active={current === t.key}
					onclick={() => (active = t.key)}>{t.label}</button
				>
			{/each}
		</div>
	</div>
	{#if current}
		<BarList rows={withLinks(current, breakdowns[current])} />
	{/if}
</section>

<style>
	.head {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1.5rem;
	}
	h2 {
		margin: 0;
	}
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
	}
	.tabs {
		gap: 0.4rem;
	}
	.tabs button {
		background: var(--pill);
		border: 0;
		border-radius: 999px;
		padding: 0.4rem 0.95rem;
		font-size: 0.9rem;
		font-weight: 500;
		color: var(--text);
	}
	.tabs button:hover {
		background: var(--accent-soft);
	}
	.tabs button.active {
		background: var(--accent);
		color: white;
	}
</style>
