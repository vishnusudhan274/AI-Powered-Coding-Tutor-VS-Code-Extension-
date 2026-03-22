# Hints router
from fastapi import APIRouter, HTTPException
from models import HintRequest, HintResponse
from services.hint_generator import generate_hint
from services.problem_matcher import load_problems

router = APIRouter()

@router.post("/get")
def get_hint(req: HintRequest):
    problems = load_problems()
    problem = next((p for p in problems if p["id"] == req.problem_id), None)
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    level = max(1, min(6, req.level))
    result = generate_hint(problem, level, req.user_code, req.attempt_count)
    return result