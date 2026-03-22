from openai import OpenAI
import os
import re
import json
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))


def quick_analyze(code: str, language: str) -> dict:
    """Fast local analysis without LLM."""
    issues = []
    has_nested_loops = False
    complexity = "Unknown"

    if language == "python":
        nested_pattern = re.compile(
            r'for .+:\s*\n(?:[ \t]+.*\n)*?[ \t]+for .+:', re.MULTILINE
        )
        if nested_pattern.search(code):
            has_nested_loops = True
            complexity = "O(n²) or worse"
            issues.append(
                "Nested loops detected — likely O(n²). Can you reduce this with a hashmap or sliding window?"
            )

        func_pattern = re.compile(r'def (\w+)\(')
        funcs = func_pattern.findall(code)
        for fn in funcs:
            if (
                re.search(rf'\b{fn}\(', code)
                and '@cache' not in code
                and 'memo' not in code
                and 'dp' not in code
            ):
                issues.append(
                    f"Recursive function '{fn}' has no memoization. Are you recomputing subproblems?"
                )

        if not has_nested_loops and re.search(r'for .+:|while .+:', code):
            complexity = "O(n)"

        if re.search(r'\.sort\(|sorted\(', code):
            complexity = "O(n log n)"

    return {
        "has_nested_loops": has_nested_loops,
        "estimated_complexity": complexity,
        "suggestions": issues,
        "is_optimal": not has_nested_loops and len(issues) == 0,
        "feedback": "Quick analysis complete. Save your file for deeper AI feedback.",
    }


def llm_analyze(problem: dict, code: str, language: str) -> dict:
    """Deep LLM-powered analysis using OpenAI."""
    prompt = f"""You are a code reviewer for a LeetCode mentor system.
Problem: {problem['title']} (pattern: {problem['pattern']}, optimal: {problem['optimal_complexity']})
Language: {language}
Student's code:
```{language}
{code}
```

Analyze this code and respond in JSON format only (no markdown, no extra text):
{{
  "has_nested_loops": true or false,
  "estimated_complexity": "O(?)",
  "is_optimal": true or false,
  "feedback": "One encouraging sentence about what they got right + one thing to improve",
  "suggestions": ["actionable suggestion 1", "actionable suggestion 2"]
}}

Be a mentor — guide toward the insight, do not give away the solution."""

    response = client.chat.completions.create(
        model="gpt-4o",
        max_tokens=400,
        messages=[
            {
                "role": "system",
                "content": "You are an expert coding mentor. Always respond with valid JSON only.",
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
    )

    raw = response.choices[0].message.content

    try:
        raw = re.sub(r'```json|```', '', raw).strip()
        return json.loads(raw)
    except Exception:
        return quick_analyze(code, language)


def analyze_code(problem: dict, code: str, language: str = "python") -> dict:
    if len(code.strip()) < 20:
        return {
            "has_nested_loops": False,
            "estimated_complexity": "N/A",
            "suggestions": ["Start writing your solution — then I'll analyze it!"],
            "is_optimal": False,
            "feedback": "Write some code first and save to get feedback.",
        }

    quick = quick_analyze(code, language)
    if quick["suggestions"] or len(code) > 100:
        return llm_analyze(problem, code, language)
    return quick
