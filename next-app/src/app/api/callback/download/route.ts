import { NextRequest } from "next/server";
import { getCsvForRequest } from "@/lib/callbackStore";

export async function GET(request: NextRequest) {
	const requestId = request.nextUrl.searchParams.get("requestId") || "";
	if (!requestId) {
		return new Response("Missing requestId", { status: 400 });
	}
	const csv = getCsvForRequest(requestId);
	if (!csv) {
		return new Response("Not ready", { status: 404 });
	}
	return new Response(csv, {
		status: 200,
		headers: {
			"content-type": "text/csv; charset=utf-8",
			"content-disposition": "attachment; filename=callback.csv",
		},
	});
}


