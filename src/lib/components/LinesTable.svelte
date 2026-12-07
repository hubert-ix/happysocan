<script>
	import { fmtMoneyPrecise, fmtNumber, fmtDate, nice } from '#lib/format.js';

	/** lines: royalty_lines rows with works(title) joined; hideWork for the work page */
	let { lines = [], hideWork = false } = $props();

	let query = $state('');
	let sortKey = $state('net_amount');
	let sortDir = $state(-1);

	const columns = [
		{ key: 'work', label: 'Work', get: (l) => l.works?.title ?? '' },
		{ key: 'remitting_society', label: 'Society' },
		{ key: 'territory', label: 'Territory' },
		{ key: 'category', label: 'Category' },
		{ key: 'media_source', label: 'Source' },
		{ key: 'show_title', label: 'Show' },
		{ key: 'performance_start', label: 'Performed' },
		{ key: 'usage_count', label: 'Uses', numeric: true },
		{ key: 'net_amount', label: 'Net', numeric: true }
	];
	let shown = $derived(columns.filter((c) => !(hideWork && c.key === 'work')));
	const value = (c, l) => (c.get ? c.get(l) : l[c.key]);

	let filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		const col = columns.find((c) => c.key === sortKey);
		const rows = q
			? lines.filter((l) =>
					[l.works?.title, l.remitting_society, l.territory, l.category, l.media_source, l.show_title, l.episode_title]
						.filter(Boolean)
						.some((v) => v.toLowerCase().includes(q))
				)
			: [...lines];
		return rows.sort((a, b) => {
			const x = value(col, a);
			const y = value(col, b);
			if (col.numeric) return (Number(x ?? 0) - Number(y ?? 0)) * sortDir;
			return String(x ?? '').localeCompare(String(y ?? '')) * sortDir;
		});
	});
	let filteredTotal = $derived(filtered.reduce((s, l) => s + Number(l.net_amount), 0));

	function sortBy(key) {
		if (sortKey === key) sortDir = -sortDir;
		else {
			sortKey = key;
			sortDir = columns.find((c) => c.key === key)?.numeric ? -1 : 1;
		}
	}
</script>

<div class="toolbar">
	<input type="search" placeholder="Filter lines…" bind:value={query} />
	<span class="muted">{filtered.length} of {lines.length} lines · {fmtMoneyPrecise(filteredTotal)}</span>
</div>

<div class="scroll">
	<table>
		<thead>
			<tr>
				{#each shown as c (c.key)}
					<th class:num={c.numeric}>
						<button class="sort" onclick={() => sortBy(c.key)}>
							{c.label}{sortKey === c.key ? (sortDir > 0 ? ' ▲' : ' ▼') : ''}
						</button>
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each filtered as l (l.id)}
				<tr>
					{#each shown as c (c.key)}
						<td class:num={c.numeric}>
							{#if c.key === 'work'}
								<a href="/works/{l.work_id}">{l.works?.title}</a>
							{:else if c.key === 'net_amount'}
								{fmtMoneyPrecise(l.net_amount)}
							{:else if c.key === 'usage_count'}
								{fmtNumber(l.usage_count)}
							{:else if c.key === 'performance_start'}
								{fmtDate(l.performance_start)}
							{:else if c.key === 'show_title' && l.episode_title}
								{nice(l.show_title)} <span class="muted">· {nice(l.episode_title)}</span>
							{:else}
								{nice(value(c, l)) || '—'}
							{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.toolbar {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		margin-bottom: 0.75rem;
	}
	.toolbar input {
		max-width: 280px;
	}
	.scroll {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}
	th,
	td {
		padding: 0.45rem 0.6rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
		white-space: nowrap;
	}
	th.num,
	td.num {
		text-align: right;
	}
	.sort {
		background: none;
		border: 0;
		padding: 0;
		font: inherit;
		font-weight: 600;
		color: inherit;
		cursor: pointer;
	}
	tbody tr:hover {
		background: var(--hover);
	}
</style>
