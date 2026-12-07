<script>
	/** items: [{ label, value, note? }] */
	let { items = [] } = $props();
</script>

<div class="stats">
	{#each items as item (item.label)}
		<div class="card stat">
			<div class="label muted">{item.label}</div>
			<div class="value num">{item.value}</div>
			{#if item.note}<div class="note muted">{item.note}</div>{/if}
		</div>
	{/each}
</div>

<style>
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
		gap: 1rem;
	}
	.stat {
		padding: 1rem 1.25rem;
	}
	.label {
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.value {
		font-size: 1.6rem;
		font-weight: 650;
		margin-top: 0.2rem;
	}
	.note {
		font-size: 0.8rem;
		margin-top: 0.15rem;
	}
</style>
