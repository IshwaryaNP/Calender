from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app import crud
from app.database import get_db
from app.schemas import (
    EventCreate,
    EventOut,
    EventUpdate,
    validate_category,
    validate_date_str,
    validate_time_str,
)

router = APIRouter(prefix="/events", tags=["events"])


@router.post("", response_model=EventOut, status_code=status.HTTP_201_CREATED)
def create_event(payload: EventCreate, db: Session = Depends(get_db)):
    return crud.create_event(db, payload)


@router.get("", response_model=list[EventOut])
def list_events(
    start: Optional[str] = Query(default=None),
    end: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    if start is not None:
        try:
            validate_date_str(start)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
    if end is not None:
        try:
            validate_date_str(end)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
    if category is not None:
        try:
            validate_category(category)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
    return crud.list_events(db, start=start, end=end, q=q, category=category)


# Static routes declared BEFORE /events/{event_id}
@router.get("/date/{date}", response_model=list[EventOut])
def get_events_by_date(date: str, db: Session = Depends(get_db)):
    try:
        validate_date_str(date)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return crud.get_events_by_date(db, date)


@router.get("/search", response_model=list[EventOut])
def search_events(
    q: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
):
    return crud.search_events(db, q)


@router.get("/category/{category}", response_model=list[EventOut])
def get_events_by_category(category: str, db: Session = Depends(get_db)):
    try:
        validate_category(category)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return crud.get_events_by_category(db, category)


@router.get("/upcoming", response_model=list[EventOut])
def get_upcoming_events(
    from_date: Optional[str] = Query(default=None),
    from_time: Optional[str] = Query(default=None),
    limit: int = Query(default=5, ge=1, le=100),
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    now = datetime.now()
    eff_date = from_date if from_date is not None else now.strftime("%Y-%m-%d")
    eff_time = from_time if from_time is not None else now.strftime("%H:%M")

    try:
        validate_date_str(eff_date)
        validate_time_str(eff_time)
        if category is not None:
            validate_category(category)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    return crud.get_upcoming_events(
        db,
        from_date=eff_date,
        from_time=eff_time,
        limit=limit,
        category=category,
    )


@router.get("/{event_id}", response_model=EventOut)
def get_event(event_id: int, db: Session = Depends(get_db)):
    event = crud.get_event(db, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found.")
    return event


@router.put("/{event_id}", response_model=EventOut)
def update_event(
    event_id: int,
    payload: EventUpdate,
    db: Session = Depends(get_db),
):
    event = crud.get_event(db, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found.")
    return crud.update_event(db, event, payload)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(event_id: int, db: Session = Depends(get_db)):
    event = crud.get_event(db, event_id)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found.")
    crud.delete_event(db, event)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
