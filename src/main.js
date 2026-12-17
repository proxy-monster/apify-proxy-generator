import { Actor, log } from 'apify';

const BASE_URL = 'https://dashboard.proxy.monster/api/v1';

async function api(token, path, params = {}) {
	const url = new URL(BASE_URL + path);
	for (const [key, value] of Object.entries(params)) {
		if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
	}
	const res = await fetch(url, {
		headers: { Authorization: `Bearer ${token}`, Accept: 'application/json', 'User-Agent': 'proxy-monster-apify-actor/0.1' },
	});
	const body = await res.json().catch(() => ({}));
	if (!res.ok) {
		const message = body?.error?.message ?? res.statusText;
		throw new Error(`proxy.monster API ${res.status} on ${path}: ${message}`);
	}
	return body;
}

await Actor.init();

try {
	const input = (await Actor.getInput()) ?? {};
	const token = (input.apiToken ?? '').trim();
	if (!token) throw new Error('Set "apiToken": create one at dashboard.proxy.monster → Developers → API tokens.');

	let serviceId = (input.serviceId ?? '').trim();
	if (!serviceId) {
		const product = input.product && input.product !== 'any' ? input.product : undefined;
		const { data } = await api(token, '/services', { status: 'active', product, limit: 100 });
		if (!data.length) {
			throw new Error(
				`No active ${product ?? ''} service on this account. Buy one at https://proxy.monster or set "serviceId".`,
			);
		}
		serviceId = data[0].id;
		log.info(`Using service ${serviceId} (${data[0].product}).`);
	}

	const list = await api(token, `/services/${encodeURIComponent(serviceId)}/proxy-list`, {
		output: 'json',
		format: input.format ?? 'host_port_user_pass',
		protocol: input.protocol ?? 'http',
		quantity: input.count ?? 10,
		country: input.country?.trim().toUpperCase(),
		state: input.state?.trim(),
		city: input.city?.trim(),
		session: input.session,
		session_minutes: input.session === 'sticky' ? input.sessionMinutes : undefined,
	});

	for (const warning of list.warnings ?? []) log.warning(warning);

	await Actor.pushData(
		list.lines.map((proxy) => ({
			proxy,
			service_id: list.service_id,
			product: list.product,
			protocol: list.protocol,
			country: input.country?.toUpperCase() || null,
			session: input.session ?? null,
		})),
	);
	await Actor.setValue('proxies.txt', list.lines.join('\n') + '\n', { contentType: 'text/plain; charset=utf-8' });
	await Actor.setValue('OUTPUT', { service_id: list.service_id, product: list.product, count: list.count, warnings: list.warnings });

	log.info(`Generated ${list.count} proxy lines. Dataset: one row per proxy; key-value store: proxies.txt.`);
	await Actor.exit();
} catch (err) {
	await Actor.fail(err.message);
}
