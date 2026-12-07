<script>
	import { fmtMoney, fmtPct, nice } from '#lib/format.js';

	/** rows: [{ label, net, lines, usage, href? }] */
	let { rows = [], limit = 12, showUsage = true } = $props();

	let expanded = $state(false);
	let total = $derived(rows.reduce((s, r) => s + r.net, 0));
	let max = $derived(Math.max(...rows.map((r) => r.net), 0.0001));
	let visible = $derived(expanded ? rows : rows.slice(0, limit));
</script>

{#if rows.length === 0}
	<p class="muted">No data.</p>
{:else}
	<ul class="bars">
		{#each visible as r (r.label + (r.href ?? ''))}
			<li>
				<div class="row">
					<span class="label" title={r.label}>
						{#if r.href}<a href={r.href}>{nice(r.label)}</a>{:else}{nice(r.label)}{/if}
					</span>
					<span class="value num">{fmtMoney(r.net)}</span>
					<span class="share num muted">{fmtPct(total ? r.net / total : 0)}</span>
				</div>
				<div class="track"><div class="fill" style:width="{Math.max((r.net / max) * 100, 0.5)}%"></div></div>
				<div class="meta muted">
					{r.lines} line{r.lines === 1 ? '' : 's'}{#if showUsage && r.usage}
						· {Number(r.usage).toLocaleString('en-CA')} uses{/if}
				</div>
			</li>
		{/each}
	</ul>
	{#if rows.length > limit}
		<button class="link" onclick={() => (expanded = !expanded)}>
			{expanded ? 'Show less' : `Show all ${rows.length}`}
		</button>
	{/if}
{/if}

<style>
	.bars {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 1.1rem;
	}
	.row {
		display: grid;
		grid-template-columns: 1fr auto 4.5rem;
		gap: 0.75rem;
		align-items: baseline;
	}
	.label {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.label {
		font-size: 1rem;
	}
	.value {
		font-weight: 700;
	}
	.share {
		text-align: right;
		font-size: 0.95rem;
	}
	.track {
		height: 6px;
		background: var(--track);
		border-radius: 999px;
		margin-top: 0.45rem;
		overflow: hidden;
	}
	.fill {
		height: 100%;
		background: var(--accent);
		border-radius: 999px;
	}
	.meta {
		font-size: 0.75rem;
		margin-top: 0.4rem;
	}
</style>
