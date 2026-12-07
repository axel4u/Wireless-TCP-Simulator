"""HTTP interface for the existing wireless TCP simulation."""
from typing import Literal
import math
from fastapi import FastAPI
from pydantic import BaseModel, Field
from backend.simulation import run_simulation

app = FastAPI(title="Wireless TCP Simulator API", version="2.0")

class SimulationRequest(BaseModel):
    scenario: Literal["baseline", "adaptive_wireless", "adaptive_congestion"] = "baseline"
    packets: int = Field(20, ge=1, le=500)
    loss: float = Field(0.1, ge=0, le=1)
    delay_ms: float = Field(25, ge=0, le=10000)
    rto_ms: float = Field(100, gt=0, le=60000)
    seed: int = Field(7, ge=0, le=2147483647)
    signal_dbm: float = Field(-65, ge=-150, le=0)
    queue_delay_ms: float = Field(0, ge=0, le=10000)
    loss_mode: Literal["shared", "random"] = "shared"
    channel_model: Literal["independent", "burst"] = "independent"
    good_to_bad_probability: float = Field(0.02, ge=0, le=1)
    bad_to_good_probability: float = Field(0.25, ge=0, le=1)
    good_state_loss_probability: float = Field(0.01, ge=0, le=1)
    bad_state_loss_probability: float = Field(0.8, ge=0, le=1)
    burst_trace_mode: Literal["shared-time", "sequential"] = "shared-time"

def json_safe(value):
    if isinstance(value, float) and not math.isfinite(value):
        return None
    if isinstance(value, dict):
        return {k: json_safe(v) for k, v in value.items()}
    if isinstance(value, (tuple, list)):
        return [json_safe(v) for v in value]
    return value

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.post("/api/simulate")
def simulate(request: SimulationRequest):
    return json_safe(run_simulation(**request.model_dump()))

# Serve the compiled frontend when deployed as a single container.
from pathlib import Path
from fastapi.staticfiles import StaticFiles

static_dir = Path(__file__).resolve().parent.parent / "static"
if static_dir.is_dir():
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="frontend")
