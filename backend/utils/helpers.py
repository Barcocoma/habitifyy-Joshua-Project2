import json
from database import HabitModel

def habit_model_to_dict(habit: HabitModel) -> dict:
    """Convert HabitModel to dictionary format expected by frontend"""
    return {
        "id": habit.id,
        "name": habit.name,
        "type": habit.type,
        "repeat": habit.repeat,
        "goal": {
            "value": habit.goal_value,
            "unit": habit.goal_unit,
            "frequency": habit.goal_frequency
        },
        "timeOfDay": habit.time_of_day if isinstance(habit.time_of_day, list) else json.loads(habit.time_of_day) if isinstance(habit.time_of_day, str) else [],
        "startDate": habit.start_date,
        "endCondition": habit.end_condition,
        "reminders": habit.reminders if isinstance(habit.reminders, list) else json.loads(habit.reminders) if isinstance(habit.reminders, str) else [],
        "area": habit.area,
        "checklist": habit.checklist if isinstance(habit.checklist, list) else json.loads(habit.checklist) if isinstance(habit.checklist, str) else [],
        "integration": habit.integration,
        "description": habit.description,
        "actionList": habit.action_list if isinstance(habit.action_list, list) else json.loads(habit.action_list) if isinstance(habit.action_list, str) else (habit.action_list if habit.action_list else [])
    }

