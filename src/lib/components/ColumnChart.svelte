<script>
	import { fmtMoney, nice } from '#lib/format.js';

	/**
	 * columns: [{ label, sublabel?, href?, segments: [{ key, value }] }]
	 * keys: ordered list of segment keys (for colours and legend)
	 */
	let { columns = [], keys = [], height = 240 } = $props();

	const PALETTE = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)'];
	const colour = (key) => PALETTE[keys.indexOf(key) % PALETTE.length];

	let totals = $derived(columns.map((c) => c.segments.reduce((s, x) => s + x.value, 0)));
	let max = $derived(Math.max(...totals, 0.0001));
</script>

{#if columns.length === 0}
	<p class="muted">No statements yet.</p>
{:else}
	{#if keys.length > 1}
		<div class="legend">
			{#each keys as k (k)}
				<span><i style:background={colour(k)}></i>{nice(k)}</span>
			{/each}
		</div>
	{/if}
	<div class="chart" style:height="{height}px">
		{#each columns as col, i (col.label + i)}
			<div class="col" title="{col.label}: {fmtMoney(totals[i])}">
				<div class="total num">{fmtMoney(totals[i])}</div>
				<div class="stack" style:height="{(totals[i] / max) * 100}%">
					{#each col.segments as s (s.key)}
						<div
							class="seg"
							style:flex-grow={s.value}
							style:background={colour(s.key)}
							title="{nice(s.key)}: {fmtMoney(s.value)}"
						></div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
	<div class="labels">
		{#each columns as col, i (col.label + i)}
			<div class="xlabel">
				{#if col.href}<a href={col.href}>{col.label}</a>{:else}{col.label}{/if}
				{#if col.sublabel}<span class="muted">{col.sublabel}</span>{/if}
			</div>
		{/each}
	</div>
{/if}

<style>
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		font-size: 0.9rem;
		color: var(--muted);
		margin-bottom: 1rem;
	}
	.legend i {
		display: inline-block;
		width: 0.8rem;
		height: 0.8rem;
		border-radius: 3px;
		margin-right: 0.35rem;
		vertical-align: -1px;
	}
	.chart,
	.labels {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(0, 1fr);
		gap: 0.75rem;
	}
	.chart {
		align-items: end;
		border-bottom: 1px solid var(--border);
		padding-top: 1.5rem;
	}
	.col {
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: center;
		min-width: 0;
	}
	.total {
		font-size: 0.85rem;
		font-weight: 500;
		margin-bottom: 0.5rem;
		white-space: nowrap;
	}
	.stack {
		width: min(100%, 80px);
		min-height: 18px;
		display: flex;
		flex-direction: column-reverse;
		border-radius: 10px 10px 0 0;
		overflow: hidden;
	}
	.seg {
		flex-basis: 0;
		min-height: 1px;
	}
	.xlabel {
		text-align: center;
		font-size: 0.875rem;
		padding-top: 0.75rem;
		display: grid;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.xlabel a {
		color: var(--text);
	}
	.xlabel span {
		font-size: 0.875rem;
	}
</style>
