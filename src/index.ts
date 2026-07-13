import { yahooApi, YahooApiError, type YahooMethod } from './clients/yahoo';

export default {
	async fetch(request: Request) {
		const url = new URL(request.url);

		const method = url.searchParams.get('method');

		if (!method) {
			return Response.json({ error: 'Missing method parameter' }, { status: 400 });
		}

		let params: unknown[];

		try {
			params = JSON.parse(url.searchParams.get('params') ?? '[]');
		} catch {
			return Response.json({ error: 'Invalid params JSON' }, { status: 400 });
		}

		try {
			const result = await yahooApi.call(
				method as YahooMethod,
				params as never, // unavoidable because runtime JSON cannot be inferred
			);

			return Response.json(result);
		} catch (error) {
			if (error instanceof YahooApiError) {
				return Response.json({ error: error.message }, { status: error.status });
			}

			return Response.json({ error: 'Internal server error' }, { status: 500 });
		}
	},
};
