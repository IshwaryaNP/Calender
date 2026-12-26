from typing import Optional

from sqlalchemy import and_, or_
from sqlalchemy.orm import Session

from app.models import Event, local_now_str
from app.schemas import EventCreate, EventUpdate


def create_event(db: Session, payload: EventCreate) -> Event:
    now = local_now_str()
    event = Event(
        title=payload.title,
        description=payload.description,
        date=payload.date,
        start_time=payload.start_time,
        end_time=payload.end_time,
        category=payload.category,
        reminder_minutes=payload.reminder_minutes,
        created_at=now,
        updated_at=now,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


def get_event(db: Session, event_id: int) -> Optional[Event]:
    return db.query(Event).filter(Event.id == event_id).first()


def list_events(
    db: Session,
    start: Optional[str] = None,
    end: Optional[str] = None,
    q: Optional[str] = None,
    category: Optional[str] = None,
) -> list[Event]:
    query = db.query(Event)
    if start:
        query = query.filter(Event.date >= start)
    if end:
        query = query.filter(Event.date <= end)
    if q and q.strip():
        pattern = f"%{q.strip()}%"
        query = query.filter(Event.title.ilike(pattern))
    if category:
        query = query.filter(Event.category == category)
    return query.order_by(Event.date.asc(), Event.start_time.asc(), Event.id.asc()).all()


def get_events_by_date(db: Session, date: str) -> list[Event]:
    return (
        db.query(Event)
        .filter(Event.date == date)
        .order_by(Event.start_time.asc(), Event.id.asc())
        .all()
    )


def search_events(db: Session, q: str) -> list[Event]:
    trimmed = q.strip()
    if not trimmed:
        return []
    pattern = f"%{trimmed}%"
    return (
        db.query(Event)
        .filter(Event.title.ilike(pattern))
        .order_by(Event.date.asc(), Event.start_time.asc(), Event.id.asc())
        .all()
    )


def get_events_by_category(db: Session, category: str) -> list[Event]:
    return (
        db.query(Event)
        .filter(Event.category == category)
        .order_by(Event.date.asc(), Event.start_time.asc(), Event.id.asc())
        .all()
    )


def get_upcoming_events(
    db: Session,
    from_date: str,
    from_time: str,
    limit: int = 5,
    category: Optional[str] = None,
) -> list[Event]:
    query = db.query(Event).filter(
        or_(
            Event.date > from_date,
            and_(Event.date == from_date, Event.start_time > from_time),
        )
    )
    if category:
        query = query.filter(Event.category == category)
    return (
        query.order_by(Event.date.asc(), Event.start_time.asc(), Event.id.asc())
        .limit(limit)
        .all()
    )


def update_event(db: Session, event: Event, payload: EventUpdate) -> Event:
    event.title = payload.title
    event.description = payload.description
    event.date = payload.date
    event.start_time = payload.start_time
    event.end_time = payload.end_time
    event.category = payload.category
    event.reminder_minutes = payload.reminder_minutes
    event.updated_at = local_now_str()
    db.commit()
    db.refresh(event)
    return event


def delete_event(db: Session, event: Event) -> None:
    db.delete(event)
    db.commit()
