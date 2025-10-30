import { NextRequest } from "next/server";
import { saveCsvForRequest, saveErrorForRequest } from "@/lib/callbackStore";

export async function POST(request: NextRequest) {
	const requestId = request.nextUrl.searchParams.get("requestId") || "";
	if (!requestId) {
		return new Response("Missing requestId", { status: 400 });
	}

	// Try JSON first (for error payloads)
	const contentType = request.headers.get("content-type") || "";
	if (contentType.includes("application/json")) {
		try {
			const body = await request.json();
			if (body && typeof body.error === "string" && body.error.length > 0) {
				saveErrorForRequest(requestId, body.error);
				return new Response("OK", { status: 200 });
			}
		} catch {}
	}

	// Fallback to multipart with file
	const formData = await request.formData();
	const file = formData.get("file");
	if (!file || !(file instanceof File)) {
		return new Response("No file provided", { status: 400 });
	}
	const text = await file.text();
	saveCsvForRequest(requestId, text);
	return new Response("OK", { status: 200 });
}


