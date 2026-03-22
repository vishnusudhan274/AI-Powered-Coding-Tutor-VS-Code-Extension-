# Backend entry point
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import problems, hints, analysis

app = FastAPI(title="LeetCode AI Tutor API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(problems.router, prefix="/problems", tags=["problems"])
app.include_router(hints.router, prefix="/hints", tags=["hints"])
app.include_router(analysis.router, prefix="/analysis", tags=["analysis"])

@app.get("/health")
def health():
    return {"status": "ok"}