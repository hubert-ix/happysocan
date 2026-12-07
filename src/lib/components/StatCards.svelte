<script>
	/**
	 * items: [{ label, value, note?, trend?, tone?, spark?, ring? }]
	 * - trend: a fraction (0.12 = +12%) shown in bold before the note
	 * - note: a string, or an array of strings and { strong: '…' } parts
	 * - tone: 'warm' | 'cool' colours the value
	 * - spark: { values: number[], tone?: 'warm' | 'cool', label } draws a sparkline
	 * - ring: { value: 0–1, label } draws a progress ring
	 */
	import { fmtPct } from '#lib/format.js';

	let { items = [] } = $props();

	const W = 110;
	const H = 32;

	function sparkPoints(values) {
		if (!values?.length) return '';
		const max = Math.max(...values);
		const min = Math.min(...values, 0);
		const span = max - min || 1;
		const step = values.length > 1 ? W / (values.length - 1) : 0;
		return values
			.map((v, i) => `${(i * step).toFixed(1)},${(H - 2 - ((v - min) / span) * (H - 4)).toFixed(1)}`)
			.join(' ');
	}

	const noteParts = (note) => (Array.isArray(note) ? note : note ? [note] : []);
</script>

<div class="stats">
	{#each items as item (item.label)}
		<div class="card stat" class:has-ring={item.ring}>
			<div class="body">
				<div class="label muted">{item.label}</div>
				<div class="value num {item.tone ?? ''}">{item.value}</div>
				{#if item.trend != null || item.note || item.spark}
					<div class="foot">
						<div class="note muted">
							{#if item.trend != null}
								<span class={item.trend >= 0 ? 'positive' : 'negative'}
									>{item.trend >= 0 ? '↑' : '↓'} {fmtPct(Math.abs(item.trend))}</span
								>
							{/if}
							{#each noteParts(item.note) as part}
								{#if typeof part === 'string'}{part}{:else}<strong>{part.strong}</strong>{/if}
							{/each}
						</div>
						{#if item.spark?.values?.length > 1}
							<svg class="spark {item.spark.tone ?? 'cool'}" width={W} height={H} viewBox="0 0 {W} {H}" role="img" aria-label={item.spark.label}>
								<polyline points={sparkPoints(item.spark.values)} />
							</svg>
						{/if}
					</div>
				{/if}
			</div>
			{#if item.ring}
				<svg class="ring" width="64" height="64" viewBox="0 0 40 40" role="img" aria-label={item.ring.label}>
					<circle class="ring-track" cx="20" cy="20" r="15" />
					<circle
						class="ring-fill"
						cx="20"
						cy="20"
						r="15"
						pathLength="100"
						stroke-dasharray="{Math.min(Math.max(item.ring.value, 0), 1) * 100} 100"
						transform="rotate(-90 20 20)"
					/>
				</svg>
			{/if}
		</div>
	{/each}
</div>

<style>
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
		gap: 1rem;
	}
	.stat {
		padding: 1.25rem 1.25rem 1.4rem;
	}
	.has-ring {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.body {
		min-width: 0;
		flex: 1;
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
	.value.warm {
		color: var(--tone-warm);
	}
	.value.cool {
		color: var(--tone-cool);
	}
	.foot {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		gap: 0.5rem;
		margin-top: 0.35rem;
	}
	.note {
		font-size: 0.875rem;
	}
	.note strong {
		color: var(--text);
		font-weight: 650;
	}
	.spark {
		flex: none;
		overflow: visible;
	}
	.spark polyline {
		fill: none;
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.spark.cool polyline {
		stroke: var(--tone-cool);
	}
	.spark.warm polyline {
		stroke: var(--tone-warm-line);
	}
	.ring {
		flex: none;
	}
	.ring circle {
		fill: none;
		stroke-width: 6;
	}
	.ring-track {
		stroke: var(--track);
	}
	.ring-fill {
		stroke: var(--tone-cool);
	}
</style>
