const CENSOR = '[redacted]';
const DEPTH = 10;

export const REDACT_KEYS = Object.freeze([
	'authorization',
	'proxy-authorization',
	'cookie',
	'set-cookie',
	'x-api-key',
	'apiKey',
	'api_key',
	'token',
	'accessToken',
	'access_token',
	'refreshToken',
	'refresh_token',
	'idToken',
	'id_token',
	'password',
	'passwd',
	'secret',
	'clientSecret',
	'client_secret',
	'privateKey',
	'private_key'
]);

const opaque = (value) => (value instanceof Date) || (value instanceof RegExp) || (value instanceof Map) || (value instanceof Set) || (value instanceof Promise) || ArrayBuffer.isView(value) || (value instanceof ArrayBuffer);

export const redactor = (config) => {
	if (config && (config.enabled === false))
		return (value) => value;

	const keys = new Set(REDACT_KEYS.map(key => key.toLowerCase()));
	if (config && Array.isArray(config.add)) {
		for (const key of config.add) {
			if (typeof key === 'string')
				keys.add(key.toLowerCase());
		}
	}

	const walk = (value, depth, ancestors) => {
		if ((value === null) || (typeof value !== 'object') || opaque(value))
			return value;
		if (ancestors.has(value))
			return '[circular]';
		if (depth >= DEPTH)
			return '[truncated]';

		ancestors.add(value);
		try {
			if (Array.isArray(value))
				return value.map(item => walk(item, depth + 1, ancestors));

			const descriptors = Object.getOwnPropertyDescriptors(value);
			for (const [ key, descriptor ] of Object.entries(descriptors)) {
				if (!('value' in descriptor)) {
					let current;
					try {
						current = value[key];
					}
					catch {
						current = undefined;
					}
					delete descriptor.get;
					delete descriptor.set;
					descriptor.writable = true;
					descriptor.value = current;
				}
				descriptor.value = keys.has(key.toLowerCase()) ? CENSOR : walk(descriptor.value, depth + 1, ancestors);
			}
			return Object.create(Object.getPrototypeOf(value), descriptors);
		}
		finally {
			ancestors.delete(value);
		}
	};

	return (value) => walk(value, 0, new Set());
};
