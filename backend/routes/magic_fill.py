from fastapi import APIRouter
import os
import json

from schemas import MagicFillRequest, MagicFillResponse

router = APIRouter(prefix="/api", tags=["magic-fill"])

def suggest_habit_details(habit_name: str, habit_type: str) -> dict:
    """Intelligently suggest habit details based on habit name"""
    habit_lower = habit_name.lower()
    
    # Default suggestions
    suggestions = {
        "goalValue": 1,
        "goalUnit": "times",
        "goalFrequency": "per day",
        "repeat": "Daily",
        "repeatSub": "Every Day",
        "timeOfDay": ["Morning", "Afternoon", "Evening"],
        "reminders": ["09:00"],
        "area": None,
        "checklist": []
    }
    
    # Goal value and unit suggestions based on habit type
    if "water" in habit_lower or "drink" in habit_lower:
        suggestions["goalValue"] = 2000
        suggestions["goalUnit"] = "ml"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning", "Afternoon", "Evening"]
        suggestions["reminders"] = ["08:00", "12:00", "18:00"]
        suggestions["area"] = "Health"
    elif "cholesterol" in habit_lower or "intake" in habit_lower or "food" in habit_lower or "calorie" in habit_lower or "gram" in habit_lower or "grams" in habit_lower:
        suggestions["goalValue"] = 100
        suggestions["goalUnit"] = "g"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning", "Afternoon", "Evening"]
        suggestions["reminders"] = ["08:00", "12:00", "18:00"]
        suggestions["area"] = "Health"
    elif "exercise" in habit_lower or "workout" in habit_lower or "gym" in habit_lower:
        suggestions["goalValue"] = 30
        suggestions["goalUnit"] = "minutes"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning"]
        suggestions["reminders"] = ["07:00"]
        suggestions["area"] = "Health"
        suggestions["checklist"] = ["Warm up", "Main workout", "Cool down"]
    elif "read" in habit_lower or "book" in habit_lower:
        suggestions["goalValue"] = 20
        suggestions["goalUnit"] = "pages"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Evening"]
        suggestions["reminders"] = ["20:00"]
        suggestions["area"] = "Personal"
    elif "meditate" in habit_lower or "meditation" in habit_lower:
        suggestions["goalValue"] = 10
        suggestions["goalUnit"] = "minutes"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning"]
        suggestions["reminders"] = ["07:00"]
        suggestions["area"] = "Personal"
    elif "walk" in habit_lower or "steps" in habit_lower:
        suggestions["goalValue"] = 10000
        suggestions["goalUnit"] = "times"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning", "Afternoon"]
        suggestions["reminders"] = ["08:00"]
        suggestions["area"] = "Health"
    elif "sleep" in habit_lower:
        suggestions["goalValue"] = 8
        suggestions["goalUnit"] = "times"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Evening"]
        suggestions["reminders"] = ["22:00"]
        suggestions["area"] = "Health"
    elif "journal" in habit_lower or "write" in habit_lower:
        suggestions["goalValue"] = 1
        suggestions["goalUnit"] = "times"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Evening"]
        suggestions["reminders"] = ["21:00"]
        suggestions["area"] = "Personal"
    elif "fruit" in habit_lower or "vegetable" in habit_lower:
        suggestions["goalValue"] = 5
        suggestions["goalUnit"] = "times"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning", "Afternoon", "Evening"]
        suggestions["reminders"] = ["12:00", "18:00"]
        suggestions["area"] = "Health"
    elif "coffee" in habit_lower or "caffeine" in habit_lower:
        if habit_type == "Bad":
            suggestions["goalValue"] = 2
            suggestions["goalUnit"] = "times"
            suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning", "Afternoon"]
        suggestions["area"] = "Health"
    elif "phone" in habit_lower or "social media" in habit_lower or "screen" in habit_lower:
        if habit_type == "Bad":
            suggestions["goalValue"] = 2
            suggestions["goalUnit"] = "times"
            suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning", "Evening"]
        suggestions["area"] = "Personal"
    elif "work" in habit_lower or "task" in habit_lower:
        suggestions["goalValue"] = 3
        suggestions["goalUnit"] = "times"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning", "Afternoon"]
        suggestions["reminders"] = ["09:00"]
        suggestions["area"] = "Work"
    elif "study" in habit_lower or "learn" in habit_lower:
        suggestions["goalValue"] = 30
        suggestions["goalUnit"] = "minutes"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning", "Evening"]
        suggestions["reminders"] = ["19:00"]
        suggestions["area"] = "Personal"
    elif "yoga" in habit_lower:
        suggestions["goalValue"] = 20
        suggestions["goalUnit"] = "minutes"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning"]
        suggestions["reminders"] = ["07:00"]
        suggestions["area"] = "Health"
    elif "prayer" in habit_lower or "pray" in habit_lower:
        suggestions["goalValue"] = 1
        suggestions["goalUnit"] = "times"
        suggestions["goalFrequency"] = "per day"
        suggestions["timeOfDay"] = ["Morning", "Evening"]
        suggestions["reminders"] = ["08:00", "20:00"]
        suggestions["area"] = "Personal"
    
    # For bad habits, adjust suggestions
    if habit_type == "Bad":
        if suggestions["goalValue"] > 0:
            # For limiting bad habits, suggest a reasonable limit
            pass
        else:
            # For quitting, goal value is 0
            suggestions["goalValue"] = 0
    
    return suggestions

@router.post("/magic-fill", response_model=MagicFillResponse)
async def magic_fill(request: MagicFillRequest):
    """Generate AI-powered suggestions for habit details based on habit name"""
    try:
        # Try to use OpenAI if available
        openai_api_key = os.getenv("OPENAI_API_KEY")
        
        if openai_api_key:
            try:
                # Try importing OpenAI - works with both old and new SDK
                try:
                    from openai import OpenAI
                    client = OpenAI(api_key=openai_api_key)
                    use_new_sdk = True
                except ImportError:
                    # Fallback to old SDK if new one not available
                    import openai
                    openai.api_key = openai_api_key
                    use_new_sdk = False
                
                prompt = f"""Based on the habit name "{request.habitName}" (type: {request.type}), suggest appropriate values for:
- Goal value, unit, and frequency
- Repeat pattern (Daily/Weekly/Monthly and Every Day/Weekdays/Weekends)
- Time of day (Morning, Afternoon, Evening)
- Reminder times (format: HH:MM)
- Area/category (Health, Work, Personal, or other)
- Checklist items (2-3 specific actionable items)

Return a JSON object with these fields:
{{
  "goalValue": number,
  "goalUnit": "times" | "ml" | "minutes" | "pages",
  "goalFrequency": "per day" | "per week" | "per month",
  "repeat": "Daily" | "Weekly" | "Monthly",
  "repeatSub": "Every Day" | "Weekdays" | "Weekends",
  "timeOfDay": ["Morning", "Afternoon", "Evening"],
  "reminders": ["HH:MM"],
  "area": "Health" | "Work" | "Personal" | "other",
  "checklist": ["item1", "item2", "item3"]
}}

Only return valid JSON, no other text."""
                
                if use_new_sdk:
                    response = client.chat.completions.create(
                        model="gpt-3.5-turbo",
                        messages=[
                            {"role": "system", "content": "You are a helpful assistant that suggests habit tracking details. Always return valid JSON only."},
                            {"role": "user", "content": prompt}
                        ],
                        temperature=0.7,
                        max_tokens=300
                    )
                    ai_content = response.choices[0].message.content.strip()
                else:
                    response = openai.ChatCompletion.create(
                        model="gpt-3.5-turbo",
                        messages=[
                            {"role": "system", "content": "You are a helpful assistant that suggests habit tracking details. Always return valid JSON only."},
                            {"role": "user", "content": prompt}
                        ],
                        temperature=0.7,
                        max_tokens=300
                    )
                    ai_content = response.choices[0].message.content.strip()
                
                ai_suggestion = json.loads(ai_content)
                
                return MagicFillResponse(
                    goalValue=ai_suggestion.get("goalValue", 1),
                    goalUnit=ai_suggestion.get("goalUnit", "times"),
                    goalFrequency=ai_suggestion.get("goalFrequency", "per day"),
                    repeat=ai_suggestion.get("repeat", "Daily"),
                    repeatSub=ai_suggestion.get("repeatSub", "Every Day"),
                    timeOfDay=ai_suggestion.get("timeOfDay", ["Morning", "Afternoon", "Evening"]),
                    reminders=ai_suggestion.get("reminders", ["09:00"]),
                    area=ai_suggestion.get("area"),
                    checklist=ai_suggestion.get("checklist", [])
                )
            except Exception as e:
                # Fall back to rule-based if OpenAI fails
                print(f"OpenAI API error, using fallback: {e}")
                pass
        
        # Fallback to intelligent rule-based suggestions
        suggestions = suggest_habit_details(request.habitName, request.type)
        
        return MagicFillResponse(
            goalValue=suggestions["goalValue"],
            goalUnit=suggestions["goalUnit"],
            goalFrequency=suggestions["goalFrequency"],
            repeat=suggestions["repeat"],
            repeatSub=suggestions["repeatSub"],
            timeOfDay=suggestions["timeOfDay"],
            reminders=suggestions["reminders"],
            area=suggestions["area"],
            checklist=suggestions["checklist"]
        )
    except Exception as e:
        print(f"Error in magic-fill: {e}")
        import traceback
        traceback.print_exc()
        # Return safe defaults
        return MagicFillResponse(
            goalValue=1,
            goalUnit="times",
            goalFrequency="per day",
            repeat="Daily",
            repeatSub="Every Day",
            timeOfDay=["Morning", "Afternoon", "Evening"],
            reminders=["09:00"],
            area=None,
            checklist=[]
        )

