<script>
	import { pageTitle } from '#lib/config.js';
	import StatCards from '#lib/components/StatCards.svelte';
	import ColumnChart from '#lib/components/ColumnChart.svelte';
	import Breakdown from '#lib/components/Breakdown.svelte';
	import LinesTable from '#lib/components/LinesTable.svelte';
	import { fmtMoney, fmtDate, fmtNumber } from '#lib/format.js';

	let { data } = $props();

	let w = $derived(data.work);
	let total = $derived(data.lines.reduce((s, l) => s + Number(l.net_amount), 0));
	let usage = $derived(data.lines.reduce((s, l) => s + Number(l.usage_count ?? 0), 0));
	let keys = $derived([...new Set(data.perStatement.map((r) => r.label))].sort());
	let columns = $derived(
		data.statements.map((s) => ({
			label: s.payment_run_code,
			sublabel: fmtDate(s.payment_date),
			href: `/statements/${s.id}`,
			segments: data.perStatement
				.filter((r) => r.statement_id === s.id)
				.map((r) => ({ key: r.label, value: Number(r.net) }))
				.sort((a, b) => keys.indexOf(a.key) - keys.indexOf(b.key))
		}))
	);
	let earningIn = $derived(new Set(data.perStatement.map((r) => r.statement_id)).size);
</script>

<svelte:head><title>{pageTitle(w.title)}</title></svelte:head>

<div class="page-head">
	<div>
		<p class="muted crumbs"><a href="/works">Works</a> /</p>
		<h1>{w.title}</h1>
		<p class="muted">
			ISWC {w.iswc ?? '—'} · SOCAN work # {w.socan_work_number ?? '—'}
		</p>
	</div>
</div>

<div class="stack-l">
	<StatCards
		items={[
			{ label: 'Lifetime earnings', value: fmtMoney(total) },
			{ label: 'Paid in', value: `${earningIn} of ${data.statements.length}`, note: 'statements' },
			{ label: 'Royalty lines', value: String(data.lines.length) },
			{ label: 'Reported uses', value: fmtNumber(usage) }
		]}
	/>

	<section class="card">
		<h2>Earnings per statement</h2>
		<ColumnChart {columns} {keys} height={180} />
	</section>

	<Breakdown breakdowns={data.breakdowns} title="Where it came from" />

	<section class="card">
		<h2>All lines</h2>
		<LinesTable lines={data.lines} hideWork />
	</section>
</div>

<style>
	.crumbs {
		margin: 0 0 0.25rem;
	}
	h1 + p {
		margin: 0;
	}
</style>
