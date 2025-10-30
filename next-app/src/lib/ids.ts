export function generateRequestId(): string {
	if (typeof window !== "undefined") {
		const c: any = (window as any).crypto;
		if (c?.randomUUID) return c.randomUUID();
	}
	const g: any = (globalThis as any);
	if (g?.crypto?.randomUUID) return g.crypto.randomUUID();
	return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}


