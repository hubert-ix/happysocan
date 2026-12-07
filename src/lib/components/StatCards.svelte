<script>
	/** items: [{ label, value, note?, trend? }] — trend is a fraction (0.12 = +12%) shown before the note */
	import { fmtPct } from '#lib/format.js';

	let { items = [] } = $props();
</script>

<div class="stats">
	{#each items as item (item.label)}
		<div class="card stat">
			<div class="label muted">{item.label}</div>
			<div class="value num">{item.value}</div>
			{#if item.trend != null || item.note}
				<div class="note muted">
					{#if item.trend != null}
						<span class={item.trend >= 0 ? 'positive' : 'negative'}
							>{item.trend >= 0 ? '↑' : '↓'} {fmtPct(Math.abs(item.trend))}</span
						>
					{/if}
					{item.note ?? ''}
				</div>
			{/if}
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
		padding: 1.25rem 1.25rem 1.4rem;
	}
	.label {
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	.value {
		font-size: 1.9rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		margin-top: 0.35rem;
	}
	.note {
		font-size: 0.875rem;
		margin-top: 0.35rem;
	}
</style>
