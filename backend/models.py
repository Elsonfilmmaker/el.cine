from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid

class SessionBase(BaseModel):
    user_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    platform: str = "web"
    user_agent: Optional[str] = None

class SessionCreate(SessionBase):
    pass

class Session(SessionBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    start_time: datetime = Field(default_factory=datetime.utcnow)
    end_time: Optional[datetime] = None
    duration_seconds: Optional[float] = None

class EventBase(BaseModel):
    session_id: str
    type: str # e.g., "gesture", "interaction"
    name: str # e.g., "pinch", "rotate", "explode"
    data: Optional[Dict[str, Any]] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class EventCreate(EventBase):
    pass

class Event(EventBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))

class Settings(BaseModel):
    rotation_sensitivity: float = 1.0
    zoom_sensitivity: float = 1.0
    spin_threshold: float = 0.3
