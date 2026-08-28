from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from app.realtime.event_manager import event_manager

router = APIRouter()

@router.get("/events/stream")
async def event_stream():
    queue = event_manager.subscribe()
    return StreamingResponse(
        event_manager.event_generator(queue),
        media_type="text/event-stream"
    )
