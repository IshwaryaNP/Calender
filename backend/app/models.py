from datetime import datetime
from sqlalchemy import Column, Integer, String, Text

from app.database import Base


def local_now_str() -> str:
    return datetime.now().strftime("%Y-%m-%dT%H:%M:%S")


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(100), nullable=False, index=True)
    description = Column(Text, nullable=True)
    date = Column(String(10), nullable=False, index=True)
    start_time = Column(String(5), nullable=False)
    end_time = Column(String(5), nullable=False)
    category = Column(String(20), nullable=False, index=True)
    reminder_minutes = Column(Integer, nullable=True)
    created_at = Column(String(19), nullable=False, default=local_now_str)
    updated_at = Column(
        String(19),
        nullable=False,
        default=local_now_str,
        onupdate=local_now_str,
    )
