from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
import boto3
import uuid

from . import models, schemas, crud
from .database import SessionLocal, engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI()
BUCKET_NAME = "your-s3-bucket-name"
s3_client = boto3.client("s3")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/sync/prep", response_model=schemas.SubmissionPrepResponse)
def prepare_submission_upload(req: schemas.SubmissionPrepRequest, db: Session = Depends(get_db)):
    # Idempotency check would be implemented here (omitted for brevity)
    submission_id = str(uuid.uuid4())

    upload_urls = []
    for meta in req.media:
        key = f"{submission_id}/{meta.file_name}"
        url = s3_client.generate_presigned_url(
            ClientMethod="put_object",
            Params={"Bucket": BUCKET_NAME, "Key": key, "ContentType": meta.type},
            ExpiresIn=3600,
        )
        upload_urls.append(url)
    
    return schemas.SubmissionPrepResponse(submission_id=submission_id, upload_urls=upload_urls)

@app.post("/submissions/{submission_id}/complete")
def complete_submission(submission_id: str):
    # Mark submission as ready, trigger AI processing (omitted)
    return {"status": "processing_started"}
