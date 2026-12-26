from datetime import datetime
import re
from typing import Optional

from pydantic import BaseModel, ConfigDict, field_validator, model_validator

CATEGORY_COLORS: dict[str, str] = {
    "Personal": "#8B5CF6",
    "Work": "#3B82F6",
    "Education": "#10B981",
    "Meetings": "#F59E0B",
    "Birthdays": "#EC4899",
    "Other": "#64748B",
}

ALLOWED_CATEGORIES = tuple(CATEGORY_COLORS.keys())
ALLOWED_REMINDERS = (0, 5, 10, 15, 30, 60, 1440)

_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
_TIME_RE = re.compile(r"^(?:[01]\d|2[0-3]):[0-5]\d$")


def validate_date_str(value: str) -> str:
    if not _DATE_RE.match(value):
        raise ValueError("Date must be in YYYY-MM-DD format.")
    try:
        datetime.strptime(value, "%Y-%m-%d")
    except ValueError as exc:
        raise ValueError("Date is not a valid calendar date.") from exc
    return value


def validate_time_str(value: str) -> str:
    if not _TIME_RE.match(value):
        raise ValueError("Time must be in HH:mm 24-hour format.")
    return value


def validate_category(value: str) -> str:
    if value not in CATEGORY_COLORS:
        allowed = ", ".join(ALLOWED_CATEGORIES)
        raise ValueError(f"Category must be one of: {allowed}.")
    return value


class EventBase(BaseModel):
    title: str
    description: Optional[str] = None
    date: str
    start_time: str
    end_time: str
    category: str
    reminder_minutes: Optional[int] = None

    @field_validator("title")
    @classmethod
    def check_title(cls, v: str) -> str:
        trimmed = v.strip()
        if not trimmed:
            raise ValueError("Title is required and cannot be empty.")
        if len(trimmed) > 100:
            raise ValueError("Title must be at most 100 characters.")
        return trimmed

    @field_validator("description")
    @classmethod
    def check_description(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        trimmed = v.strip()
        if len(trimmed) > 1000:
            raise ValueError("Description must be at most 1000 characters.")
        return trimmed or None

    @field_validator("date")
    @classmethod
    def check_date(cls, v: str) -> str:
        return validate_date_str(v)

    @field_validator("start_time", "end_time")
    @classmethod
    def check_time(cls, v: str) -> str:
        return validate_time_str(v)

    @field_validator("category")
    @classmethod
    def check_category(cls, v: str) -> str:
        return validate_category(v)

    @field_validator("reminder_minutes")
    @classmethod
    def check_reminder(cls, v: Optional[int]) -> Optional[int]:
        if v is not None and v not in ALLOWED_REMINDERS:
            raise ValueError(
                "reminder_minutes must be null or one of: 0, 5, 10, 15, 30, 60, 1440."
            )
        return v

    @model_validator(mode="after")
    def check_time_order(self) -> "EventBase":
        if self.end_time <= self.start_time:
            raise ValueError("end_time must be later than start_time.")
        return self


class EventCreate(EventBase):
    pass


class EventUpdate(EventBase):
    pass


class EventOut(EventBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: str
    updated_at: str
