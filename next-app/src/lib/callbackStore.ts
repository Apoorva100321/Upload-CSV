type CallbackRecord = {
	csvText?: string;
	errorMessage?: string;
	createdAt: number;
};

const store = new Map<string, CallbackRecord>();

export function saveCsvForRequest(requestId: string, csvText: string): void {
	store.set(requestId, { csvText, createdAt: Date.now() });
}

export function saveErrorForRequest(requestId: string, errorMessage: string): void {
	store.set(requestId, { errorMessage, createdAt: Date.now() });
}

export function getCsvForRequest(requestId: string): string | null {
	const entry = store.get(requestId);
	return entry?.csvText ?? null;
}

export function getErrorForRequest(requestId: string): string | null {
	const entry = store.get(requestId);
	return entry?.errorMessage ?? null;
}

export function hasCsvForRequest(requestId: string): boolean {
	const entry = store.get(requestId);
	return !!entry?.csvText;
}

// Optional: cleanup old entries (> 10 minutes)
setInterval(() => {
	const cutoff = Date.now() - 10 * 60 * 1000;
	for (const [key, value] of store.entries()) {
		if (value.createdAt < cutoff) store.delete(key);
	}
}, 60 * 1000);


