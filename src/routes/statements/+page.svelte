<script>
	import { pageTitle } from '#lib/config.js';
	import { fmtMoney, fmtDate, fmtPeriod } from '#lib/format.js';

	let { data } = $props();
</script>

<svelte:head><title>{pageTitle('Statements')}</title></svelte:head>

<div class="page-head">
	<div>
		<h1>Statements</h1>
		<p class="muted">{data.statements.length} imported</p>
	</div>
</div>

<div class="card">
	{#if data.statements.length === 0}
		<p class="muted">Nothing yet. <a href="/upload">Upload a statement</a>.</p>
	{:else}
		<table class="simple">
			<thead>
				<tr>
					<th>Payment run</th>
					<th>Paid</th>
					<th>Period</th>
					<th>Distributions</th>
					<th class="num">Lines</th>
					<th class="num">Net</th>
				</tr>
			</thead>
			<tbody>
				{#each data.statements as s (s.id)}
					<tr>
						<td><a href="/statements/{s.id}">{s.payment_run_code}</a></td>
						<td>{fmtDate(s.payment_date)}</td>
						<td>{s.distribution_periods.map(fmtPeriod).join(', ')}</td>
						<td class="muted small">{s.statement_descriptions.join(' · ')}</td>
						<td class="num">{s.line_count}</td>
						<td class="num"><strong>{fmtMoney(s.total_net)}</strong></td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</div>

<style>
	.small {
		font-size: 0.8rem;
	}
</style>
