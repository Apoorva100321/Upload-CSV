import { NextRequest } from "next/server";
import { getErrorForRequest, hasCsvForRequest } from "@/lib/callbackStore";

export async function GET(request: NextRequest) {
	const requestId = request.nextUrl.searchParams.get("requestId") || "";
	if (!requestId) {
		return Response.json({ ready: false, error: "Missing requestId" }, { status: 400 });
	}
	const ready = hasCsvForRequest(requestId);
	const error = getErrorForRequest(requestId);
	const base = `${request.nextUrl.origin}`;
	const downloadPath = ready ? `${base}/api/callback/download?requestId=${encodeURIComponent(requestId)}` : null;
	return Response.json({ ready, downloadPath, error });
}


