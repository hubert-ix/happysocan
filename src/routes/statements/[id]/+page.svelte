<script>
	import StatCards from '#lib/components/StatCards.svelte';
	import Breakdown from '#lib/components/Breakdown.svelte';
	import LinesTable from '#lib/components/LinesTable.svelte';
	import { fmtMoney, fmtDate, fmtPct, fmtPeriod, fmtNumber } from '#lib/format.js';

	let { data } = $props();

	let s = $derived(data.statement);
	let total = $derived(Number(s.total_net));
	let foreign = $derived(data.breakdowns.distribution_type.find((r) => r.label === 'Foreign')?.net ?? 0);
	let usage = $derived(data.lines.reduce((sum, l) => sum + Number(l.usage_count ?? 0), 0));
	let change = $derived(
		data.previous && Number(data.previous.total_net)
			? total / Number(data.previous.total_net) - 1
			: null
	);
	let topWork = $derived(data.breakdowns.work[0]);
</script>

<svelte:head><title>{s.payment_run_code} · SOCAN Stats</title></svelte:head>

<div class="page-head">
	<div>
		<p class="muted crumbs"><a href="/statements">Statements</a> /</p>
		<h1>{s.payment_run_code}</h1>
		<p class="muted">
			Paid {fmtDate(s.payment_date)} · period {s.distribution_periods.map(fmtPeriod).join(', ')}
			· {s.statement_descriptions.join(' · ')}
		</p>
	</div>
	<div class="actions">
		<form method="POST" action="?/download">
			<button class="link">Download original CSV</button>
		</form>
		<form
			method="POST"
			action="?/delete"
			onsubmit={(e) => {
				if (!confirm(`Delete statement ${s.payment_run_code} and all its lines?`)) e.preventDefault();
			}}
		>
			<button class="danger">Delete</button>
		</form>
	</div>
</div>

<div class="stack-l">
	<StatCards
		items={[
			{
				label: 'Net total',
				value: fmtMoney(total),
				note:
					change === null
						? 'First statement'
						: `${change >= 0 ? '▲' : '▼'} ${fmtPct(Math.abs(change))} vs ${data.previous.payment_run_code}`
			},
			{ label: 'Royalty lines', value: String(s.line_count) },
			{ label: 'Foreign share', value: fmtPct(total ? foreign / total : 0), note: fmtMoney(foreign) },
			{ label: 'Top work', value: fmtMoney(topWork?.net), note: topWork?.label },
			{ label: 'Reported uses', value: fmtNumber(usage) }
		]}
	/>

	<Breakdown breakdowns={data.breakdowns} title="Where it came from" />

	<section class="card">
		<h2>All lines</h2>
		<LinesTable lines={data.lines} />
	</section>
</div>

<style>
	.crumbs {
		margin: 0 0 0.25rem;
	}
	.actions {
		display: flex;
		gap: 1rem;
		align-items: center;
	}
	.actions .link {
		margin: 0;
	}
	h1 + p {
		margin: 0;
	}
</style>
