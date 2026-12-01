from fastapi import APIRouter, Query, HTTPException
from app.services.db import db
from app.services.ai_services import generate_notes
from app.models.schemas import LectureCreate, Lecture
from typing import List, Optional

router = APIRouter(prefix="/lectures", tags=["Lectures"])


@router.post("/", response_model=Lecture)
async def create_lecture(lecture_in: LectureCreate):
    transcript = (lecture_in.transcript or "").strip()
    if not transcript or len(transcript) < 10:
        raise HTTPException(
            status_code=400,
            detail="Transcript is required and must contain meaningful lecture content (at least 10 characters)."
        )

    try:
        notes = generate_notes(transcript)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=502,
            detail=f"AI Notes Generation failed: {str(e)}"
        )

    saved = db.save_lecture(
        title=lecture_in.title,
        transcript=transcript,
        summary=notes,
        classroom_id=lecture_in.classroom_id,
        department=lecture_in.department or "Computer Science"
    )
    return saved


@router.get("/", response_model=List[Lecture])
async def get_lectures(classroom_id: Optional[str] = Query(None)):
    lectures = db.get_lectures(classroom_id=classroom_id)
    return lectures
