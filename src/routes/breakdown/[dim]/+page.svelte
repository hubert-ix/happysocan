<script>
	import { pageTitle } from '#lib/config.js';
	import StatCards from '#lib/components/StatCards.svelte';
	import ColumnChart from '#lib/components/ColumnChart.svelte';
	import BarList from '#lib/components/BarList.svelte';
	import { fmtMoney, fmtDate, fmtPct, nice } from '#lib/format.js';

	let { data } = $props();

	const TOP = 5;
	let total = $derived(data.rows.reduce((s, r) => s + r.net, 0));
	let leader = $derived(data.rows[0]);

	// Chart: the top 5 entries over time, everything else grouped as "Other".
	let topLabels = $derived(data.rows.slice(0, TOP).map((r) => r.label));
	let keys = $derived(data.rows.length > TOP ? [...topLabels, 'Other'] : topLabels);
	let columns = $derived(
		data.statements.map((s) => {
			const sums = {};
			for (const r of data.perStatement.filter((x) => x.statement_id === s.id)) {
				const key = topLabels.includes(r.label) ? r.label : 'Other';
				sums[key] = (sums[key] ?? 0) + r.net;
			}
			return {
				label: s.payment_run_code,
				sublabel: fmtDate(s.payment_date),
				href: `/statements/${s.id}`,
				segments: keys.filter((k) => sums[k]).map((k) => ({ key: k, value: sums[k] }))
			};
		})
	);
</script>

<svelte:head><title>{pageTitle(data.dim.label)}</title></svelte:head>

<div class="page-head">
	<div>
		<p class="muted crumbs"><a href="/">Dashboard</a> /</p>
		<h1>{data.dim.label}</h1>
	</div>
</div>

<div
	class="stack-l"
	style:--accent="oklch(var(--bar-l) var(--bar-c) {data.dim.hue})"
	style:--track="oklch(var(--track-l) var(--track-c) {data.dim.hue})"
>
	<StatCards
		items={[
			{ label: 'Lifetime earnings', value: fmtMoney(total) },
			{ label: data.dim.label, value: String(data.rows.length) },
			{
				label: 'Top',
				value: fmtMoney(leader?.net),
				note: leader ? `${nice(leader.label)} · ${fmtPct(total ? leader.net / total : 0)}` : ''
			}
		]}
	/>

	<section class="card">
		<h2>Per statement</h2>
		<ColumnChart {columns} {keys} />
	</section>

	<section class="card">
		<h2>All {data.dim.label.toLowerCase()}</h2>
		<BarList rows={data.rows} limit={50} />
	</section>
</div>

<style>
	.crumbs {
		margin: 0 0 0.25rem;
	}
</style>
