import YahooFinance from 'yahoo-finance2';

const yahooFinance = new YahooFinance();

type YahooFinanceInstance = InstanceType<typeof YahooFinance>;

export type YahooMethod = {
	[K in keyof YahooFinanceInstance]: YahooFinanceInstance[K] extends (...args: unknown[]) => unknown ? K : never;
}[keyof YahooFinanceInstance];

export class YahooApiError extends Error {
	constructor(
		message: string,
		readonly status: number = 400,
	) {
		super(message);
		this.name = 'YahooApiError';
	}
}

export class YahooApi {
	async call<M extends YahooMethod>(
		method: M,
		params: Parameters<YahooFinanceInstance[M]>,
	): Promise<Awaited<ReturnType<YahooFinanceInstance[M]>>> {
		const fn = yahooFinance[method];

		if (typeof fn !== 'function') {
			throw new YahooApiError(`Unsupported method: ${String(method)}`, 404);
		}

		try {
			return fn.apply(yahooFinance, params);
		} catch (error) {
			if (error instanceof Error) {
				throw new YahooApiError(error.message, 502);
			}

			throw new YahooApiError('Unknown Yahoo Finance error', 500);
		}
	}
}

export const yahooApi = new YahooApi();
