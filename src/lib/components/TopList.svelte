<script>
	import { fmtMoney, fmtPct, nice } from '#lib/format.js';

	/**
	 * A dashboard card: the top `limit` rows of one breakdown. The whole card links to `href`.
	 * `hue` (OKLCH angle) sets the card's colour palette.
	 */
	let { title, href, rows = [], limit = 10, hue = 278 } = $props();

	let top = $derived(rows.slice(0, limit));
	let max = $derived(Math.max(...top.map((r) => r.net), 0.0001));
	let total = $derived(rows.reduce((s, r) => s + r.net, 0));
</script>

<a class="card top" {href} style:--hue={hue}>
	<div class="head">
		<h2>{title}</h2>
		<span class="muted count">{rows.length} total <span class="arrow">→</span></span>
	</div>

	{#if top.length === 0}
		<p class="muted">No data.</p>
	{:else}
		<ul>
			{#each top as r, i (r.label + i)}
				<li>
					<div class="row">
						<span class="label" title={r.label}>{nice(r.label)}</span>
						<span class="amounts">
							{#if total > 0}<span class="pct num muted">{fmtPct(r.net / total)}</span>{/if}
							<span class="value num">{fmtMoney(r.net)}</span>
						</span>
					</div>
					<div class="track">
						<div
							class="fill"
							style:width="{Math.max((r.net / max) * 100, 1)}%"
							style:opacity={1 - (i / Math.max(top.length - 1, 1)) * 0.35}
						></div>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</a>

<style>
	.top {
		display: block;
		color: inherit;
		transition:
			box-shadow 0.15s ease,
			transform 0.15s ease;
	}
	.top:hover {
		text-decoration: none;
		transform: translateY(-2px);
		box-shadow:
			0 2px 4px rgba(38, 48, 43, 0.05),
			0 10px 28px rgba(38, 48, 43, 0.09);
	}
	.top:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
		margin-bottom: 1.25rem;
	}
	.top {
		--bar: oklch(var(--bar-l) var(--bar-c) var(--hue));
		--bar-track: oklch(var(--track-l) var(--track-c) var(--hue));
	}
	h2 {
		margin: 0;
		font-size: 1.05rem;
		display: flex;
		align-items: center;
		gap: 0.55rem;
	}
	.dot {
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
		background: var(--bar);
	}
	.count {
		font-size: 0.85rem;
		white-space: nowrap;
	}
	.arrow {
		display: inline-block;
		transition: transform 0.15s ease;
	}
	.top:hover .arrow {
		transform: translateX(3px);
		color: var(--bar);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.85rem;
	}
	.row {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		font-size: 0.925rem;
	}
	.label {
		font-weight: 500;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.amounts {
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
		white-space: nowrap;
	}
	.pct {
		font-size: 0.8rem;
	}
	.value {
		font-weight: 600;
		white-space: nowrap;
	}
	.track {
		height: 6px;
		margin-top: 0.35rem;
		background: var(--bar-track);
		border-radius: 999px;
		overflow: hidden;
	}
	.fill {
		height: 100%;
		background: var(--bar);
		border-radius: 999px;
	}
</style>
