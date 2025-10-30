import { NextRequest } from "next/server";
import { saveCsvForRequest } from "@/lib/callbackStore";

export async function POST(request: NextRequest) {
	const requestId = request.nextUrl.searchParams.get("requestId") || "";
	if (!requestId) {
		return new Response("Missing requestId", { status: 400 });
	}
	const formData = await request.formData();
	const file = formData.get("file");
	if (!file || !(file instanceof File)) {
		return new Response("No file provided", { status: 400 });
	}
	const text = await file.text();
	saveCsvForRequest(requestId, text);
	return new Response("OK", { status: 200 });
}


