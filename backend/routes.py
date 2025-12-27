from fastapi import APIRouter, HTTPException, Request
from .models import Session, SessionCreate, Event, EventCreate, Settings
from typing import List
import os
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime

router = APIRouter()

# DB Connection (Reusing the client from server.py would be better, but for now we grab it or pass it)
# Ideally, we should use dependency injection.
# For simplicity in this file-based agent approach, I'll access the db via a module-level var if I can, 
# or just re-init (not recommended) or expects request.app.state.db.

# Let's assume we can import 'db' from server.py OR we define routes here and include them in server.py
# where 'db' is available. 
# Best pattern: Dependency Injection.

# We will implement the logic inside server.py directly or import this router and pass DB.
# Let's stick to putting routes in server.py for the MVP to avoid circular imports 
# or complex setup, OR define router here and use a `get_db` dependency.

# Actually, let's just write the router here and assume `request.app.database` is available.

@router.post("/session/start", response_model=Session)
async def start_session(session_in: SessionCreate, request: Request):
    db = request.app.database
    session = Session(**session_in.dict())
    await db.sessions.insert_one(session.dict())
    return session

@router.post("/analytics/event", response_model=Event)
async def log_event(event_in: EventCreate, request: Request):
    db = request.app.database
    event = Event(**event_in.dict())
    await db.events.insert_one(event.dict())
    return event

@router.get("/settings", response_model=Settings)
async def get_settings():
    # Mock settings or fetch from DB
    return Settings()
