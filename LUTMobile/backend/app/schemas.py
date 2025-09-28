from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class MediaMeta(BaseModel):
    file_name: str
    type: str

class SubmissionPrepRequest(BaseModel):
    idempotency_key: str
    timestamp: datetime
    latitude: float
    longitude: float
    media: List[MediaMeta]

class SubmissionPrepResponse(BaseModel):
    submission_id: str
    upload_urls: List[str]
