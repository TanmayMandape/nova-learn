import os
import re
import uuid
import shutil
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Query
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional
from app.services.db import db
from app.services.pdf_rag_service import (
    process_and_index_pdf,
    query_pdf_explainer,
    UPLOADS_DIR
)

router = APIRouter(prefix="/materials", tags=["Materials & PDF AI"])


def _serialize_material(material: dict) -> dict:
    mid = material.get("id")
    return {
        **material,
        "file_url": f"/materials/{mid}/file",
        "download_url": f"/materials/{mid}/file?download=true",
    }


@router.post("/upload")
async def upload_pdf_material(
    file: UploadFile = File(...),
    classroom_id: Optional[str] = Form(None),
    title: Optional[str] = Form(None)
):
    original_filename = os.path.basename(file.filename or "document.pdf")
    if not original_filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files (.pdf) are supported.")

    effective_classroom_id = (classroom_id or "").strip() or "global"
    cleaned_name = re.sub(r"[^a-zA-Z0-9._-]", "_", original_filename)
    safe_filename = f"{effective_classroom_id[:8]}_{uuid.uuid4().hex[:8]}_{cleaned_name}"
    save_path = os.path.join(UPLOADS_DIR, safe_filename)

    try:
        with open(save_path, "wb") as f:
            shutil.copyfileobj(file.file, f)

        if os.path.getsize(save_path) == 0:
            raise HTTPException(status_code=400, detail="Uploaded PDF file is empty.")

        vectorstore, pages, chunks, pdf_type, figures = process_and_index_pdf(
            pdf_path=save_path,
            classroom_id=effective_classroom_id
        )

        clean_title = (title or "").strip()
        if not clean_title:
            base_name = os.path.splitext(original_filename)[0]
            clean_title = base_name.replace("_", " ").replace("-", " ").strip().title() or original_filename

        saved = db.save_material(
            classroom_id=effective_classroom_id,
            title=clean_title,
            filename=original_filename,
            file_path=save_path,
            doc_type=pdf_type,
            pages=pages,
            chunks=chunks
        )

        return {
            "success": True,
            "status": "ready",
            "material": _serialize_material(saved),
            "stats": {
                "pages": pages,
                "chunks": chunks,
                "type": pdf_type,
                "figures_detected": len(figures),
                "figures": figures
            }
        }
    except HTTPException:
        if os.path.exists(save_path):
            os.remove(save_path)
        raise
    except Exception as e:
        if os.path.exists(save_path):
            os.remove(save_path)
        raise HTTPException(status_code=500, detail=f"PDF upload/indexing error: {str(e)}")


@router.get("/")
async def list_materials(classroom_id: Optional[str] = Query(None)):
    materials = db.get_materials(classroom_id=classroom_id)
    return {"materials": [_serialize_material(m) for m in materials]}


@router.get("/{material_id}/file")
async def get_material_file(material_id: str, download: bool = Query(False)):
    material = db.get_material_by_id(material_id)
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")

    file_path = material.get("file_path")
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="PDF file not found on disk")

    filename = material.get("filename") or "document.pdf"
    disposition = "attachment" if download else "inline"
    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=filename,
        content_disposition_type=disposition,
    )


class ExplainerQueryRequest(BaseModel):
    classroom_id: Optional[str] = "global"
    query: str


@router.post("/query")
async def explain_concept(req: ExplainerQueryRequest):
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")

    response_data = query_pdf_explainer(
        classroom_id=req.classroom_id or "global",
        query=req.query.strip()
    )

    return response_data
