from pathlib import Path
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .models import SimulationRequest, ActionApproval
from .engine import simulate

BASE = Path(__file__).resolve().parent
DATA = BASE / "data" / "demo_network.json"

app = FastAPI(title="RailMind AI", version="2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)

def trains():
    return json.loads(DATA.read_text())["trains"]

@app.get("/api/health")
def health():
    return {"status":"healthy","project":"RailMind AI","ps":"SIH25022"}

@app.get("/api/network")
def network():
    return {"trains": trains()}

@app.post("/api/simulate")
def run_simulation(request: SimulationRequest):
    try:
        return simulate(trains(), request.train_id, request.additional_delay, request.scenario)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

@app.post("/api/approve")
def approve(request: ActionApproval):
    return {"saved": True, **request.model_dump(), "message":"Controller approval recorded for prototype demo."}
