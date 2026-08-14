from pydantic import BaseModel, Field

class SimulationRequest(BaseModel):
    train_id: str
    additional_delay: int = Field(default=10, ge=0, le=180)
    scenario: str = "delay"

class ActionApproval(BaseModel):
    train_id: str
    action: str
    approved: bool
