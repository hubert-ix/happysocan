<script>
	import { pageTitle } from '#lib/config.js';
	import { fmtMoney, fmtNumber, fmtPct } from '#lib/format.js';

	let { data } = $props();
	let query = $state('');
	let total = $derived(data.works.reduce((s, w) => s + w.net, 0));
	let shown = $derived(
		data.works.filter((w) => w.title.toLowerCase().includes(query.trim().toLowerCase()))
	);
</script>

<svelte:head><title>{pageTitle('Works')}</title></svelte:head>

<div class="page-head">
	<div>
		<h1>Works</h1>
		<p class="muted">{data.works.length} works across {data.statementCount} statements</p>
	</div>
	<input type="search" placeholder="Search works…" bind:value={query} style="max-width: 260px" />
</div>

<div class="card">
	<table class="simple">
		<thead>
			<tr>
				<th>Work</th>
				<th>ISWC</th>
				<th>SOCAN #</th>
				<th class="num">Statements</th>
				<th class="num">Lines</th>
				<th class="num">Uses</th>
				<th class="num">Share</th>
				<th class="num">Net</th>
			</tr>
		</thead>
		<tbody>
			{#each shown as w (w.id)}
				<tr>
					<td><a href="/works/{w.id}">{w.title}</a></td>
					<td class="muted">{w.iswc ?? '—'}</td>
					<td class="muted">{w.socan_work_number ?? '—'}</td>
					<td class="num">{w.statements}</td>
					<td class="num">{w.lines}</td>
					<td class="num">{fmtNumber(w.usage)}</td>
					<td class="num muted">{fmtPct(total ? w.net / total : 0)}</td>
					<td class="num"><strong>{fmtMoney(w.net)}</strong></td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
