from sqlalchemy.orm import Session
from . import models

def create_submission(db: Session, beneficiary_id: str, timestamp, latitude, longitude):
    submission = models.Submission(
        beneficiary_id=beneficiary_id,
        timestamp=timestamp,
        latitude=latitude,
        longitude=longitude,
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)
    return submission
