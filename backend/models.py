from pydantic import BaseModel
from typing import Optional, List

class DetectRequest(BaseModel):
    comment: str

class HintRequest(BaseModel):
    problem_id: int
    level: int
    user_code: Optional[str] = ""
    attempt_count: int = 0

class AnalyzeRequest(BaseModel):
    problem_id: int
    code: str
    language: str = "python"

class DetectResponse(BaseModel):
    found: bool
    problem: Optional[dict] = None
    confidence: float = 0.0

class HintResponse(BaseModel):
    level: int
    hint: str
    is_final: bool
    pattern_revealed: bool
    next_level_available: bool

class AnalysisResponse(BaseModel):
    has_nested_loops: bool
    estimated_complexity: str
    suggestions: List[str]
    is_optimal: bool
    feedback: str