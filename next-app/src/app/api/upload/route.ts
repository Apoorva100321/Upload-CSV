import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export async function POST(request: Request) {
	try {
		const timeoutPromise = new Promise<Response>((_, reject) => {
			const id = setTimeout(() => {
				clearTimeout(id);
				reject(new Error("Timeout"));
			}, 55_000); // ensure we respond within a minute
		});

		const handler = (async () => {
			const formData = await request.formData();
			const file = formData.get("file");

			if (!file || !(file instanceof File)) {
				return new Response("status,message\nerror,No file provided\n", {
					status: 400,
					headers: { "content-type": "text/csv; charset=utf-8" },
				});
			}

			const name = file.name || "upload.csv";
			const type = (file as any).type || "";
			const isCsv = name.toLowerCase().endsWith(".csv") || type === "text/csv";
			if (!isCsv) {
				return new Response("status,message\nerror,Only CSV files are allowed\n", {
					status: 415,
					headers: { "content-type": "text/csv; charset=utf-8" },
				});
			}

			const arrayBuffer = await file.arrayBuffer();
			const buffer = Buffer.from(arrayBuffer);

			const uploadDir = path.join(process.cwd(), "public", "uploads");
			await fs.mkdir(uploadDir, { recursive: true });

			const timestamp = Date.now();
			const safeName = name.replace(/[^a-zA-Z0-9._-]/g, "_");
			const filename = `${timestamp}-${safeName}`;
			const filePath = path.join(uploadDir, filename);

			await fs.writeFile(filePath, buffer);

			const fileUrl = `/uploads/${filename}`;
			const csv = `status,message,url\nsuccess,Uploaded successfully,${fileUrl}\n`;
			return new Response(csv, {
				status: 200,
				headers: { "content-type": "text/csv; charset=utf-8" },
			});
		})();

		return (await Promise.race([handler, timeoutPromise])) as Response;
	} catch (error) {
		return new Response("status,message\nerror,Upload failed\n", {
			status: 500,
			headers: { "content-type": "text/csv; charset=utf-8" },
		});
	}
}


