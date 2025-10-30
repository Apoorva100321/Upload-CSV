from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks
from fastapi.responses import PlainTextResponse
from fastapi.middleware.cors import CORSMiddleware
import requests
import time

app = FastAPI()

# Allow the Next.js frontend on http://localhost:3000
app.add_middleware(
	CORSMiddleware,
	allow_origins=["http://localhost:3000"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)


def send_csv_callback(callback_url: str):
	time.sleep(10)
	csv_content = "id,value\n1,foo\n2,bar\n"
	files = {"file": ("dummy.csv", csv_content, "text/csv")}
	try:
		requests.post(callback_url, files=files)
	except Exception:
		pass


@app.post("/upload")
async def upload_pdf(
	background_tasks: BackgroundTasks,
	file: UploadFile = File(...),
	callback_url: str = Form(...),
):
	# simulate processing by sending callback in background
	background_tasks.add_task(send_csv_callback, callback_url)
	return PlainTextResponse("Processing", status_code=200)


if __name__ == "__main__":
	import uvicorn
	uvicorn.run(app, host="0.0.0.0", port=8000)


