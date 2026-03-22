# Analysis router
from fastapi import APIRouter, HTTPException
from models import AnalyzeRequest
from services.code_analyzer import analyze_code
from services.problem_matcher import load_problems

router = APIRouter()

@router.post("/analyze")
def analyze(req: AnalyzeRequest):
    problems = load_problems()
    problem = next((p for p in problems if p["id"] == req.problem_id), None)
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    result = analyze_code(problem, req.code, req.language)
    return result