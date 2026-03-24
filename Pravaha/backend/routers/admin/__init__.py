# routers/admin.py
import base64
import os
from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, EmailStr, Field
from utils.auth import oauth2_scheme, is_admin, get_current_user
from utils.database import Database
from typing import List

from .analytics import get_analytics
from .upload import (
    upload_to_db,
    copy_files_if_exist,
    get_list_of_selected_docs,
    get_list_of_all_docs,
)
from .ingest import ingest
from .sendbulk import send_mails
from .call import call, get_latest_summary, get_status
from .generate_proposal import generate_proposal as generate_proposal_from_docs
from .proposals import router as proposals_router
from .crm import router as crm_router
from .intelligence import router as intelligence_router
from .automations import router as automations_router

router = APIRouter(
    prefix="/admin",
    tags=["admin"],
    responses={404: {"description": "Not found"}},
    dependencies=[Depends(oauth2_scheme)],
)


@router.get("/")
async def check():
    return {"message": "Admin Endpoint"}


@router.get("/analytics")
async def analytics(_: str = Depends(is_admin)):
    return get_analytics()


@router.post("/upload_pdf")
async def upload_pdf(pdf_file: UploadFile, _: str = Depends(is_admin)):
    return upload_to_db(pdf_file)


@router.post("/update_selected_docs")
async def selected_document_list(filenames: List[str], _: str = Depends(is_admin)):
    copy_files_if_exist(filenames)


# ingest the pdfs
@router.get("/ingest")
async def ingest_pdfs(_: str = Depends(is_admin)):
    await ingest("current_user")
    return {"message": "Ingested", "status": "Done"}


@router.get("/generate_proposal")
async def generate_proposal(current_user: dict = Depends(get_current_user), _: str = Depends(is_admin)):
    return generate_proposal_from_docs(created_by=current_user.get("email", "admin"))



@router.get("/get_selected_docs")
async def get_selected_docs(_: str = Depends(is_admin)):
    return get_list_of_selected_docs()


@router.get("/get_all_docs")
async def get_all_docs(_: str = Depends(is_admin)):
    return get_list_of_all_docs()


class BulkEmailRequest(BaseModel):
    recipients: List[EmailStr] = Field(min_length=1, max_length=500)
    subject: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1)


@router.post("/send_bulk_email")
async def send_bulk_email(body: BulkEmailRequest, current_user: dict = Depends(get_current_user), _: str = Depends(is_admin)):
    recipients = [email.strip() for email in body.recipients]
    return send_mails(body.subject, body.body, recipients, sent_by=current_user.get("email"))


class CallRequest(BaseModel):
    phone_number: str
    script: str
    context: str = ""


@router.post("/call")
async def call_user(request: CallRequest, _: str = Depends(is_admin)):
    return call(request.phone_number, "User", request.script, request.context)


@router.get("/call_status")
async def call_status(call_id: str, _: str = Depends(is_admin)):
    return get_status(call_id)


@router.get("/get_last_summary")
async def get_last_summary(call_id: str | None = None, _: str = Depends(is_admin)):
    return get_latest_summary(call_id)


@router.get("/get_html_from_file", response_class=HTMLResponse)
async def get_html_from_file(file_name: str, _: str = Depends(is_admin)):
    file_path = "all_documents/" + file_name
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    with open(file_path, "rb") as file:
        html_content = file.read()

    return html_content


# ─── Proposal engagement routes ────────────────────────────────────────────
router.include_router(proposals_router)

# ─── CRM (HubSpot) integration routes ──────────────────────────────────────
router.include_router(crm_router)
router.include_router(automations_router)


# ─── Onboarding tracking ─────────────────────────────────────────────────────
from pydantic import BaseModel as _BM

class OnboardingStepRequest(_BM):
    step: str
    data: dict = {}


@router.post("/onboarding/step")
async def save_onboarding_step(body: OnboardingStepRequest, current_user: dict = Depends(get_current_user)):
    db = Database("pravaha")
    db.complete_onboarding_step(current_user["email"], body.step)
    if body.data:
        db.upsert_onboarding(current_user["email"], body.data)
    return {"status": "ok"}


@router.get("/onboarding")
async def get_onboarding_status(current_user: dict = Depends(get_current_user)):
    db = Database("pravaha")
    state = db.get_onboarding(current_user["email"])
    return state or {"completed_steps": [], "current_step": None}


router.include_router(intelligence_router)
