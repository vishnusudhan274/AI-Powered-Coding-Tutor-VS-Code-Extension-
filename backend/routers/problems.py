# Problems router
from fastapi import APIRouter, HTTPException
from models import DetectRequest, DetectResponse
from services.problem_matcher import match_problem, load_problems

router = APIRouter()

@router.post("/detect", response_model=DetectResponse)
def detect_problem(req: DetectRequest):
    problem, confidence = match_problem(req.comment)
    if problem and confidence >= 0.7:
        return DetectResponse(found=True, problem=problem, confidence=confidence)
    return DetectResponse(found=False, confidence=confidence)

@router.get("/all")
def get_all_problems():
    return load_problems()

@router.get("/{problem_id}")
def get_problem(problem_id: int):
    problems = load_problems()
    match = next((p for p in problems if p["id"] == problem_id), None)
    if not match:
        raise HTTPException(status_code=404, detail="Problem not found")
    return match