from __future__ import annotations

import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import create_access_token, get_current_user, hash_password, verify_password
from app.database import get_db
from app.models import Creator, Project, Report, Score, User
from app.schemas import (
    AnalyzeRequest,
    LoginRequest,
    ReportAnalysis,
    ReportResponse,
    SaveReportRequest,
    SavedProjectResponse,
    TokenResponse,
    UserResponse,
    CreateUserRequest,
)
from app.services.ai import CreatorIntelligenceService


router = APIRouter()


@router.post("/create-user", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def create_user(payload: CreateUserRequest, db: Session = Depends(get_db)) -> TokenResponse:
    existing = db.scalar(select(User).where(User.email == payload.email.lower()))
    if existing:
        raise HTTPException(status_code=409, detail="A user with this email already exists")
    user = User(email=payload.email.lower(), name=payload.name, password_hash=hash_password(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return TokenResponse(access_token=create_access_token(user), user=UserResponse.model_validate(user))


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    return TokenResponse(access_token=create_access_token(user), user=UserResponse.model_validate(user))


@router.post("/analyze", response_model=ReportResponse)
async def analyze_creator(
    payload: AnalyzeRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ReportResponse:
    service = CreatorIntelligenceService()
    draft, analysis = await service.analyze(str(payload.creator_url))

    creator = Creator(
        username=draft.username,
        platform=draft.platform,
        bio=draft.bio,
        followers=draft.followers,
        engagement=draft.engagement,
        category=draft.category,
        location=draft.location,
        website=draft.website,
    )
    db.add(creator)
    db.flush()

    report = Report(
        creator_id=creator.id,
        analysis_json=analysis.model_dump_json(),
        opportunity_score=analysis.opportunity_score,
    )
    db.add(report)
    score = Score(creator_id=creator.id, **analysis.score_breakdown.model_dump())
    db.add(score)
    if payload.save:
        db.add(Project(saved_by_user=user.id, report=report, status="saved"))
    db.commit()
    db.refresh(report)
    return _report_response(report, saved=payload.save)


@router.get("/report/{report_id}", response_model=ReportResponse)
def get_report(
    report_id: str,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> ReportResponse:
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    saved = db.scalar(select(Project).where(Project.report_id == report_id, Project.saved_by_user == user.id)) is not None
    return _report_response(report, saved=saved)


@router.post("/save-report", response_model=SavedProjectResponse)
def save_report(
    payload: SaveReportRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> SavedProjectResponse:
    report = db.get(Report, payload.report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    existing = db.scalar(select(Project).where(Project.report_id == report.id, Project.saved_by_user == user.id))
    if existing:
        existing.notes = payload.notes
        existing.status = payload.status
        project = existing
    else:
        project = Project(saved_by_user=user.id, report_id=report.id, notes=payload.notes, status=payload.status)
        db.add(project)
    db.commit()
    db.refresh(project)
    return SavedProjectResponse(
        id=project.id,
        status=project.status,
        notes=project.notes,
        report=_report_response(report, saved=True),
        created_at=project.created_at,
    )


@router.get("/history", response_model=list[SavedProjectResponse])
def history(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[SavedProjectResponse]:
    projects = db.scalars(
        select(Project).where(Project.saved_by_user == user.id).order_by(Project.created_at.desc())
    ).all()
    return [
        SavedProjectResponse(
            id=project.id,
            status=project.status,
            notes=project.notes,
            report=_report_response(project.report, saved=True),
            created_at=project.created_at,
        )
        for project in projects
    ]


def _report_response(report: Report, saved: bool) -> ReportResponse:
    analysis = ReportAnalysis.model_validate(json.loads(report.analysis_json))
    return ReportResponse(
        id=report.id,
        creator=report.creator,
        analysis=analysis,
        opportunity_score=report.opportunity_score,
        generated_at=report.generated_at,
        saved=saved,
    )
