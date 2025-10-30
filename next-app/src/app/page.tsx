"use client";

import { useState } from "react";
import { generateRequestId } from "@/lib/ids";

export default function Home() {
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [status, setStatus] = useState<string>("");
	const [responseDownloadUrl, setResponseDownloadUrl] = useState<string>("");
	const [dragOver, setDragOver] = useState<boolean>(false);

	async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setStatus("");
		setResponseDownloadUrl("");
		if (!selectedFile) {
			setStatus("Please choose a file.");
			return;
		}
		// Enforce PDF on client
		const isPdf =
			selectedFile.name.toLowerCase().endsWith(".pdf") ||
			selectedFile.type === "application/pdf";
		if (!isPdf) {
			setStatus("Only PDF files are allowed.");
			return;
		}

		const id = generateRequestId();
		const callbackUrl = `${location.origin}/api/callback?requestId=${encodeURIComponent(id)}`;
		const formData = new FormData();
		formData.append("file", selectedFile);
		formData.append("callback_url", callbackUrl);
		try {
			setStatus("Uploading to processor...");
			const controller = new AbortController();
			const timeoutId = setTimeout(() => controller.abort(), 60_000);
        const res = await fetch(`http://localhost:8000/upload`, {
				method: "POST",
				body: formData,
				signal: controller.signal,
			});
			clearTimeout(timeoutId);
			if (!res.ok) {
				const text = await res.text();
				setStatus("Error starting processing: " + text);
				return;
			}
			setStatus("Processing...");
			// Start polling for readiness
			pollForResult(id);
		} catch (err: unknown) {
			if (err instanceof Error && err.name === "AbortError") {
				setStatus("Timed out: No response");
			} else {
				setStatus(err instanceof Error ? err.message : "Upload failed");
			}
		}
	}

	async function pollForResult(id: string) {
		const start = Date.now();
		const deadline = start + 60_000;
		while (Date.now() < deadline) {
			try {
				const res = await fetch(`/api/callback/status?requestId=${encodeURIComponent(id)}`, { cache: "no-store" });
				const data = await res.json();
				if (data?.error) {
					setStatus(`Error: ${data.error}`);
					return;
				}
				if (data.ready && data.downloadPath) {
					setResponseDownloadUrl(data.downloadPath);
					setStatus("CSV ready to download.");
					return;
				}
			} catch {}
			await new Promise((r) => setTimeout(r, 1500));
		}
		setStatus("Timed out waiting for callback.");
	}

	return (
		<div className="container">
			<div className="card">
				<h1 className="title">Upload a file</h1>
				<p className="muted">Choose a PDF and upload.</p>
				<form onSubmit={handleSubmit}>
					<div
						className={`dropzone${dragOver ? " dragover" : ""}`}
						onDragOver={(e) => {
							e.preventDefault();
							setDragOver(true);
						}}
						onDragLeave={() => setDragOver(false)}
						onDrop={(e) => {
							e.preventDefault();
							setDragOver(false);
						if (e.dataTransfer.files && e.dataTransfer.files[0]) {
							setSelectedFile(e.dataTransfer.files[0]);
							}
						}}
					>
						<input
							type="file"
							accept=".pdf,application/pdf"
							onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
							style={{ display: "none" }}
							id="file-input"
						/>
						<label htmlFor="file-input" style={{ cursor: "pointer", display: "block" }}>
							Drop file here or click to choose
						</label>
					</div>

					{selectedFile && (
						<div className="preview">
							<span>Selected:</span>
							<strong>{selectedFile.name}</strong>
						</div>
					)}

					<div className="actions">
						<button className="button" type="submit" disabled={!selectedFile}>
							Upload
						</button>
					</div>
				</form>

				{status && <p className="muted" style={{ marginTop: 12 }}>{status}</p>}
				{responseDownloadUrl && (
					<p className="muted" style={{ marginTop: 8 }}>
						CSV response: <a className="link" href={responseDownloadUrl} download="response.csv">Download</a>
					</p>
				)}
			</div>
		</div>
	);
}
