<script>
	import { APP_NAME } from '#lib/config.js';
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';

	let { data, children } = $props();

	const [brandFirst, ...rest] = APP_NAME.split(' ');
	const brandRest = rest.join(' ');

	const links = [
		{ href: '/', label: 'Dashboard' },
		{ href: '/statements', label: 'Statements' },
		{ href: '/works', label: 'Works' }
	];
	const isActive = (href) =>
		href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if data.email}
	<header>
		<div class="inner">
			<a class="brand" href="/">
				<img src={favicon} alt="" width="30" height="30" />
				<span><strong>{brandFirst}</strong>{#if brandRest}<span class="stats">{brandRest}</span>{/if}</span>
			</a>
			<nav>
				{#each links as l (l.href)}
					<a href={l.href} class:active={isActive(l.href)}>{l.label}</a>
				{/each}
			</nav>
			<div class="right">
				<a class="button" href="/upload">Upload statement</a>
				<form method="POST" action="/logout">
					<button class="signout" title={data.email}>Sign out</button>
				</form>
			</div>
		</div>
	</header>
{/if}

<main>
	{@render children()}
</main>

<style>
	header {
		max-width: var(--page-width);
		margin: 1rem auto 0;
		padding: 0 1.5rem;
	}
	.inner {
		background: var(--surface);
		border-radius: var(--radius);
		box-shadow: var(--shadow);
		display: flex;
		align-items: center;
		gap: 1.5rem;
		height: 64px;
		padding: 0 1rem 0 1.25rem;
	}
	main {
		max-width: var(--page-width);
		margin: 0 auto;
		padding: 1.5rem 1.5rem 4rem;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		font-size: 1.2rem;
		color: var(--text);
		letter-spacing: -0.02em;
		white-space: nowrap;
		font-weight: 800;
	}
	.brand:hover {
		text-decoration: none;
	}
	.brand img {
		display: block;
		border-radius: 8px;
		transition: transform 0.2s ease;
	}
	.brand:hover img {
		transform: rotate(-6deg) scale(1.05);
	}
	.brand strong {
		font-weight: 800;
	}
	.brand .stats {
		color: var(--accent);
		margin-left: 0.2rem;
	}
	nav {
		display: flex;
		gap: 0.25rem;
	}
	nav a {
		color: var(--muted);
		padding: 0.5rem 1rem;
		border-radius: 999px;
		font-weight: 500;
	}
	nav a:hover {
		text-decoration: none;
		color: var(--text);
	}
	nav a.active {
		background: var(--accent-soft);
		color: var(--text);
		font-weight: 600;
	}
	.right {
		margin-left: auto;
		display: flex;
		gap: 1rem;
		align-items: center;
	}
	.signout {
		background: none;
		border: 0;
		color: var(--muted);
	}
	.signout:hover {
		color: var(--text);
	}
	@media (max-width: 720px) {
		.inner {
			gap: 0.75rem;
			height: auto;
			flex-wrap: wrap;
			padding-block: 0.75rem;
		}
	}
</style>
