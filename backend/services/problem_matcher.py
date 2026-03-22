# Problem Matcher service
import json
import os
from rapidfuzz import fuzz, process

_problems = None

def load_problems():
    global _problems
    if _problems is None:
        path = os.path.join(os.path.dirname(__file__), "../data/problems.json")
        with open(path) as f:
            _problems = json.load(f)
    return _problems

def match_problem(comment: str):
    problems = load_problems()
    comment_clean = comment.strip().lower()

    candidates = []
    for p in problems:
        choices = [p["title"].lower(), p["slug"].replace("-", " ")] + p.get("aliases", [])
        for choice in choices:
            score = fuzz.token_sort_ratio(comment_clean, choice)
            candidates.append((score, p))

    if not candidates:
        return None, 0.0

    candidates.sort(key=lambda x: x[0], reverse=True)
    best_score, best_problem = candidates[0]

    confidence = best_score / 100.0
    return best_problem, confidence