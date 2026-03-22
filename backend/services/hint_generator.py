from openai import OpenAI
import os
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

HINT_PROMPTS = {
    1: """You are a coding mentor. The student is working on: "{title}" ({difficulty}, pattern: {pattern}).

Generate a Level 1 hint that helps them UNDERSTAND the problem deeply. Do NOT mention the solution or pattern name.
- Restate what is being asked in simpler terms
- Clarify any edge cases to consider
- Ask a guiding question about the input/output relationship

Respond in 2-3 sentences max. Sound like a mentor, not a textbook.""",

    2: """The student is working on: "{title}" ({difficulty}, pattern: {pattern}).
Brute force complexity: {brute_force_complexity}

Generate a Level 2 hint about the BRUTE FORCE approach only. Do NOT reveal the optimal solution.
- Guide them to think about the simplest possible solution
- Ask: what would you do if you checked every possibility?
- Mention the time complexity of brute force without giving code

2-3 sentences. Mentor tone.""",

    3: """The student is working on: "{title}" ({difficulty}, pattern: {pattern}).
Brute force: {brute_force_complexity} | Optimal: {optimal_complexity}
Key pattern hint: {pattern_hint}

Generate a Level 3 hint that reveals the INEFFICIENCY of brute force and hints at a better direction WITHOUT naming the pattern.
Example style: "Checking every pair is O(n²). What if you could remember values you've seen before to answer in O(1)?"

2-3 sentences. Ask a Socratic question that nudges toward the pattern.""",

    4: """The student is working on: "{title}" ({difficulty}, pattern: {pattern}).
Key insight: {key_insight}

Generate a Level 4 hint that NAMES the pattern ({pattern}) and explains WHY it fits this problem.
- Name the pattern clearly
- Explain the core idea of the pattern
- Connect it specifically to this problem

3-4 sentences.""",

    5: """The student is working on: "{title}" ({difficulty}, pattern: {pattern}).
Key insight: {key_insight}

Generate a Level 5 hint with PSEUDOCODE. Show the algorithmic structure without full code.
Format:
- Step-by-step pseudocode in plain English
- Note time and space complexity
- Ask if they can translate this to code

Keep it language-agnostic.""",

    6: """The student is working on: "{title}" ({difficulty}, pattern: {pattern}).
Key insight: {key_insight}

The student has attempted this multiple times. Provide the FULL SOLUTION with:
1. Python solution code (clean, commented)
2. Time complexity explanation
3. Space complexity explanation
4. Why this pattern fits

Be thorough but educational.""",
}


def generate_hint(problem: dict, level: int, user_code: str = "", attempt_count: int = 0) -> dict:
    template = HINT_PROMPTS.get(level, HINT_PROMPTS[1])
    prompt = template.format(
        title=problem["title"],
        difficulty=problem["difficulty"],
        pattern=problem["pattern"],
        brute_force_complexity=problem.get("brute_force_complexity", "O(n²)"),
        optimal_complexity=problem.get("optimal_complexity", "O(n)"),
        pattern_hint=problem.get("pattern_hint", ""),
        key_insight=problem.get("key_insight", ""),
    )

    if user_code and level >= 3:
        prompt += f"\n\nThe student's current code:\n```\n{user_code}\n```\nTailor the hint to their specific approach."

    response = client.chat.completions.create(
        model="gpt-4o",
        max_tokens=600,
        messages=[
            {
                "role": "system",
                "content": "You are an expert coding mentor who teaches problem-solving like a Socratic tutor. Never give away answers directly — guide the student to discover them.",
            },
            {
                "role": "user",
                "content": prompt,
            },
        ],
    )

    hint_text = response.choices[0].message.content

    return {
        "level": level,
        "hint": hint_text,
        "pattern_revealed": level >= 4,
        "is_final": level == 6,
        "next_level_available": level < 6,
    }