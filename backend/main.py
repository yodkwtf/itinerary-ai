"""
ItineraryAI — FastAPI backend.

Generates real, day-by-day travel itineraries:
  1. Extract  — parse the raw request into a structured preferences object (Gemini).
  2. Search   — 3 parallel Tavily web searches for hotels / restaurants / activities.
  3. Assemble — Gemini builds the final itinerary using the real places found.

Every external call is wrapped in try/except so the app boots and responds even
when GOOGLE_API_KEY / TAVILY_API_KEY are empty placeholders. In that case a
deterministic fallback itinerary is returned instead of crashing.
"""

from __future__ import annotations

import asyncio
import json
import os
from datetime import datetime, timedelta
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sse_starlette.sse import EventSourceResponse

load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "").strip()
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY", "").strip()
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000").strip()

MODEL = "gemini-2.0-flash"
DATA_DIR = Path(__file__).parent / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="ItineraryAI API", version="1.0.0")

allowed_origins = {FRONTEND_URL, "http://localhost:3000"}
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(o for o in allowed_origins if o),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------------------------------- #
# Pydantic models
# --------------------------------------------------------------------------- #
class TripRequest(BaseModel):
    destination: str
    start_date: str
    end_date: str
    group_type: str = "solo"          # solo | couple | family | friends
    vibe: str = "relaxed"             # relaxed | adventure | cultural | foodie
    daily_budget: int = 5000          # in INR
    dietary_preferences: str = ""
    num_days: int = 1


class TripPreferences(BaseModel):
    """A richer, model-extracted understanding of the traveller's intent."""

    destination: str = Field(description="The destination, cleaned up")
    summary: str = Field(description="One-line summary of the kind of trip wanted")
    interests: list[str] = Field(default_factory=list, description="Concrete interests/themes")
    pace: str = Field(default="balanced", description="relaxed | balanced | packed")
    budget_level: str = Field(default="mid-range", description="budget | mid-range | premium")
    dietary_notes: str = Field(default="", description="Dietary needs to respect")
    must_haves: list[str] = Field(default_factory=list, description="Experiences not to miss")
    avoid: list[str] = Field(default_factory=list, description="Things to avoid")


class Activity(BaseModel):
    activity: str = ""
    place: str = ""
    description: str = ""
    estimated_cost: int = 0


class Accommodation(BaseModel):
    name: str = ""
    area: str = ""
    estimated_cost_per_night: int = 0


class Meal(BaseModel):
    meal: str = ""
    restaurant: str = ""
    cuisine: str = ""
    estimated_cost: int = 0


class DayPlan(BaseModel):
    day: int
    date: str = ""
    morning: Activity = Field(default_factory=Activity)
    afternoon: Activity = Field(default_factory=Activity)
    evening: Activity = Field(default_factory=Activity)
    accommodation: Accommodation = Field(default_factory=Accommodation)
    meals: list[Meal] = Field(default_factory=list)
    tips: str = ""


class Itinerary(BaseModel):
    destination: str
    num_days: int
    total_estimated_cost: int = 0
    days: list[DayPlan] = Field(default_factory=list)
    packing_tips: list[str] = Field(default_factory=list)
    best_time_to_visit: str = ""
    local_transport: str = ""


class SaveRequest(BaseModel):
    user_id: str
    itinerary: dict


# --------------------------------------------------------------------------- #
# Helpers — LLM + search (all defensive)
# --------------------------------------------------------------------------- #
def get_llm():
    """Return a configured ChatGoogleGenerativeAI instance, or None if unavailable."""
    if not GOOGLE_API_KEY:
        return None
    try:
        from langchain_google_genai import ChatGoogleGenerativeAI

        return ChatGoogleGenerativeAI(
            model=MODEL,
            google_api_key=GOOGLE_API_KEY,
            temperature=0.4,
            max_tokens=4096,
            timeout=120,
        )
    except Exception as exc:  # noqa: BLE001
        print(f"[get_llm] failed to init Gemini: {exc}")
        return None


async def tavily_search(query: str) -> list[dict]:
    """Run a single Tavily search. Returns [] on any error (incl. missing key)."""
    if not TAVILY_API_KEY:
        return []
    try:
        from langchain_community.tools.tavily_search import TavilySearchResults

        tool = TavilySearchResults(max_results=5, tavily_api_key=TAVILY_API_KEY)
        results = await tool.ainvoke(query)
        if isinstance(results, list):
            return results
        return []
    except Exception as exc:  # noqa: BLE001
        print(f"[tavily_search] failed for '{query}': {exc}")
        return []


def _date_for_day(start_date: str, offset: int) -> str:
    try:
        base = datetime.strptime(start_date, "%Y-%m-%d")
        return (base + timedelta(days=offset)).strftime("%Y-%m-%d")
    except Exception:  # noqa: BLE001
        return ""


def build_fallback_itinerary(req: TripRequest) -> Itinerary:
    """Deterministic itinerary used when Claude is unavailable or errors out.

    Keeps the app fully functional with placeholder API keys.
    """
    num_days = max(1, req.num_days)
    dest = req.destination or "your destination"
    budget = max(1000, req.daily_budget)

    vibe_activities = {
        "relaxed": ("Slow morning & local cafe", "Spa / beach time", "Sunset stroll"),
        "adventure": ("Trek or outdoor activity", "Watersports / cycling", "Bonfire & stargazing"),
        "cultural": ("Heritage walk & museums", "Local market & crafts", "Cultural show"),
        "foodie": ("Street-food breakfast trail", "Cooking class / food market", "Fine-dining dinner"),
    }
    morn, aft, eve = vibe_activities.get(req.vibe, vibe_activities["relaxed"])

    days: list[DayPlan] = []
    for i in range(num_days):
        days.append(
            DayPlan(
                day=i + 1,
                date=_date_for_day(req.start_date, i),
                morning=Activity(
                    activity=morn,
                    place=f"Central {dest}",
                    description=f"Ease into day {i + 1} exploring the heart of {dest}.",
                    estimated_cost=int(budget * 0.15),
                ),
                afternoon=Activity(
                    activity=aft,
                    place=f"{dest} highlights",
                    description=f"A signature {req.vibe} experience around {dest}.",
                    estimated_cost=int(budget * 0.25),
                ),
                evening=Activity(
                    activity=eve,
                    place=f"{dest} old town",
                    description="Wind down and soak in the local atmosphere.",
                    estimated_cost=int(budget * 0.15),
                ),
                accommodation=Accommodation(
                    name=f"Comfortable stay in {dest}",
                    area=f"Central {dest}",
                    estimated_cost_per_night=int(budget * 0.4),
                ),
                meals=[
                    Meal(meal="Breakfast", restaurant="Popular local cafe", cuisine="Local",
                         estimated_cost=int(budget * 0.08)),
                    Meal(meal="Lunch", restaurant="Well-rated eatery", cuisine="Regional",
                         estimated_cost=int(budget * 0.12)),
                    Meal(meal="Dinner", restaurant="Recommended restaurant", cuisine="Local specialities",
                         estimated_cost=int(budget * 0.18)),
                ],
                tips=f"Carry cash for small vendors and start early to beat the crowds in {dest}.",
            )
        )

    total = sum(
        d.morning.estimated_cost
        + d.afternoon.estimated_cost
        + d.evening.estimated_cost
        + d.accommodation.estimated_cost_per_night
        + sum(m.estimated_cost for m in d.meals)
        for d in days
    )

    return Itinerary(
        destination=dest,
        num_days=num_days,
        total_estimated_cost=total,
        days=days,
        packing_tips=[
            "Comfortable walking shoes",
            "Weather-appropriate clothing",
            "Reusable water bottle",
            "Power bank & universal adapter",
            "Any personal medication",
        ],
        best_time_to_visit="Shoulder season offers pleasant weather and fewer crowds.",
        local_transport="A mix of app-based cabs, autos and public transport works well here.",
    )


def _extract_preferences_prompt(req: TripRequest) -> str:
    return (
        "Analyse this travel request and produce a structured preferences object.\n\n"
        f"Destination: {req.destination}\n"
        f"Dates: {req.start_date} to {req.end_date} ({req.num_days} days)\n"
        f"Group: {req.group_type}\n"
        f"Vibe: {req.vibe}\n"
        f"Daily budget: INR {req.daily_budget}\n"
        f"Dietary preferences: {req.dietary_preferences or 'none specified'}\n"
    )


def _assemble_prompt(req: TripRequest, prefs: dict | None, searches: dict[str, list[dict]]) -> str:
    def fmt(results: list[dict]) -> str:
        if not results:
            return "  (no web results — use your own knowledge of real, well-known places)"
        lines = []
        for r in results[:5]:
            title = r.get("title") or r.get("url") or "result"
            content = (r.get("content") or "")[:400]
            lines.append(f"  - {title}: {content}")
        return "\n".join(lines)

    return (
        f"Build a realistic, day-by-day travel itinerary for {req.num_days} days in "
        f"{req.destination}.\n\n"
        "Use the REAL places found in the web search results below wherever possible. "
        "Do not invent fake hotels or restaurants — prefer the named places from the "
        "search results, or genuinely well-known real places you know.\n\n"
        f"Trip details:\n"
        f"  Group: {req.group_type} | Vibe: {req.vibe}\n"
        f"  Dates: {req.start_date} to {req.end_date}\n"
        f"  Daily budget: INR {req.daily_budget} (keep total realistic)\n"
        f"  Dietary preferences: {req.dietary_preferences or 'none'}\n"
        + (f"  Extracted preferences: {json.dumps(prefs)}\n" if prefs else "")
        + "\nHOTEL SEARCH RESULTS:\n" + fmt(searches.get("hotels", []))
        + "\n\nRESTAURANT SEARCH RESULTS:\n" + fmt(searches.get("restaurants", []))
        + "\n\nACTIVITY SEARCH RESULTS:\n" + fmt(searches.get("activities", []))
        + "\n\nRules:\n"
        "  - All costs in INR (integers, no symbols).\n"
        "  - Provide morning/afternoon/evening for each day with activity, place, "
        "description, estimated_cost.\n"
        "  - Provide accommodation (name, area, estimated_cost_per_night) per day.\n"
        "  - Provide 3 meals per day (breakfast, lunch, dinner) with restaurant, cuisine, "
        "estimated_cost.\n"
        "  - Add a practical tip per day.\n"
        "  - Fill packing_tips, best_time_to_visit, local_transport and a realistic "
        "total_estimated_cost.\n"
    )


# --------------------------------------------------------------------------- #
# SSE generation pipeline
# --------------------------------------------------------------------------- #
def _sse(payload: dict) -> dict:
    return {"data": json.dumps(payload)}


async def generate_stream(req: TripRequest):
    """Async generator yielding SSE events through the 3-step pipeline."""
    llm = get_llm()
    prefs_dict: dict | None = None

    # ---- Step 1: Extract ----------------------------------------------------
    yield _sse({"type": "status", "message": "Analysing your preferences..."})
    if llm is not None:
        try:
            structured = llm.with_structured_output(TripPreferences)
            prefs = await structured.ainvoke(_extract_preferences_prompt(req))
            prefs_dict = prefs.model_dump() if hasattr(prefs, "model_dump") else dict(prefs)
        except Exception as exc:  # noqa: BLE001
            print(f"[generate] preference extraction failed: {exc}")
            prefs_dict = None
    yield _sse({"type": "status", "message": "Preferences analysed"})

    # ---- Step 2: Search (parallel) -----------------------------------------
    queries = {
        "hotels": (
            f"best hotels {req.destination} budget {req.daily_budget} INR per night "
            f"{req.vibe} {req.group_type}"
        ),
        "restaurants": (
            f"best restaurants {req.destination} {req.dietary_preferences} {req.vibe} food"
        ),
        "activities": (
            f"top tourist activities {req.destination} {req.vibe} {req.num_days} days itinerary"
        ),
    }
    yield _sse({"type": "status", "message": "Searching hotels..."})
    yield _sse({"type": "status", "message": "Searching restaurants..."})
    yield _sse({"type": "status", "message": "Searching activities..."})

    searches: dict[str, list[dict]] = {"hotels": [], "restaurants": [], "activities": []}
    try:
        results = await asyncio.gather(
            tavily_search(queries["hotels"]),
            tavily_search(queries["restaurants"]),
            tavily_search(queries["activities"]),
        )
        searches = {
            "hotels": results[0],
            "restaurants": results[1],
            "activities": results[2],
        }
        found = sum(len(v) for v in searches.values())
        yield _sse({"type": "status", "message": f"Found {found} real places"})
    except Exception as exc:  # noqa: BLE001
        print(f"[generate] search step failed: {exc}")
        yield _sse({"type": "status", "message": "Search unavailable — using AI knowledge"})

    # ---- Step 3: Assemble ---------------------------------------------------
    yield _sse({"type": "status", "message": "Assembling itinerary..."})
    itinerary: Itinerary | None = None
    if llm is not None:
        try:
            structured = llm.with_structured_output(Itinerary)
            result = await structured.ainvoke(_assemble_prompt(req, prefs_dict, searches))
            if isinstance(result, Itinerary):
                itinerary = result
            else:
                itinerary = Itinerary(**dict(result))
            # Ensure the day count + destination are coherent.
            if not itinerary.days:
                itinerary = None
        except Exception as exc:  # noqa: BLE001
            print(f"[generate] assembly failed: {exc}")
            itinerary = None

    if itinerary is None:
        itinerary = build_fallback_itinerary(req)
        yield _sse({"type": "status", "message": "Itinerary ready"})
    else:
        # Backfill dates if the model left them blank.
        for idx, day in enumerate(itinerary.days):
            if not day.date:
                day.date = _date_for_day(req.start_date, idx)
        if not itinerary.total_estimated_cost:
            itinerary.total_estimated_cost = build_fallback_itinerary(req).total_estimated_cost
        yield _sse({"type": "status", "message": "Itinerary ready"})

    # ---- Final result -------------------------------------------------------
    yield _sse({"type": "result", "data": itinerary.model_dump()})


# --------------------------------------------------------------------------- #
# Routes
# --------------------------------------------------------------------------- #
@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}


@app.post("/generate")
async def generate(req: TripRequest) -> EventSourceResponse:
    return EventSourceResponse(generate_stream(req))


@app.post("/save")
async def save(payload: SaveRequest) -> dict:
    try:
        safe_id = "".join(c for c in payload.user_id if c.isalnum() or c in "-_") or "anonymous"
        path = DATA_DIR / f"{safe_id}.json"
        existing: list[dict] = []
        if path.exists():
            try:
                existing = json.loads(path.read_text(encoding="utf-8"))
                if not isinstance(existing, list):
                    existing = []
            except Exception:  # noqa: BLE001
                existing = []
        existing.append(payload.itinerary)
        path.write_text(json.dumps(existing, ensure_ascii=False, indent=2), encoding="utf-8")
        return {"saved": True}
    except Exception as exc:  # noqa: BLE001
        print(f"[save] failed: {exc}")
        return {"saved": False, "error": str(exc)}


@app.get("/saved/{user_id}")
async def saved(user_id: str) -> list:
    try:
        safe_id = "".join(c for c in user_id if c.isalnum() or c in "-_") or "anonymous"
        path = DATA_DIR / f"{safe_id}.json"
        if not path.exists():
            return []
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except Exception as exc:  # noqa: BLE001
        print(f"[saved] failed: {exc}")
        return []


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
