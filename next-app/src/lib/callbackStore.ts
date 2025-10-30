type CallbackRecord = {
	csvText: string;
	createdAt: number;
};

const store = new Map<string, CallbackRecord>();

export function saveCsvForRequest(requestId: string, csvText: string): void {
	store.set(requestId, { csvText, createdAt: Date.now() });
}

export function getCsvForRequest(requestId: string): string | null {
	const entry = store.get(requestId);
	return entry ? entry.csvText : null;
}

export function hasCsvForRequest(requestId: string): boolean {
	return store.has(requestId);
}

// Optional: cleanup old entries (> 10 minutes)
setInterval(() => {
	const cutoff = Date.now() - 10 * 60 * 1000;
	for (const [key, value] of store.entries()) {
		if (value.createdAt < cutoff) store.delete(key);
	}
}, 60 * 1000);


