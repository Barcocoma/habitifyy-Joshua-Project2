from datetime import datetime, timedelta
from collections import defaultdict
from database import HabitModel, HabitLogModel

def parse_start_date(start_date_str: str) -> datetime:
    """Parse start date from 'M / D / YYYY' format"""
    try:
        parts = start_date_str.split('/')
        if len(parts) == 3:
            month = int(parts[0].strip())
            day = int(parts[1].strip())
            year = int(parts[2].strip())
            return datetime(year, month, day)
    except:
        pass
    return datetime.utcnow()

def is_date_scheduled(habit: HabitModel, check_date: datetime) -> bool:
    """Check if a date is scheduled for a habit based on repeat pattern"""
    start_date = parse_start_date(habit.start_date)
    if check_date.date() < start_date.date():
        return False
    
    repeat = habit.repeat
    day_of_week = check_date.weekday()  # 0 = Monday, 6 = Sunday
    
    if 'Daily' in repeat:
        if 'Every Day' in repeat:
            return True
        elif 'Weekdays' in repeat:
            return day_of_week < 5  # Monday to Friday
        elif 'Weekends' in repeat:
            return day_of_week >= 5  # Saturday, Sunday
    elif 'Weekly' in repeat:
        return day_of_week == start_date.weekday()
    elif 'Monthly' in repeat:
        return check_date.day == start_date.day
    
    return True

def calculate_streak(habit: HabitModel, logs: list) -> int:
    """Calculate consecutive completed days on scheduled days"""
    today = datetime.utcnow().date()
    streak = 0
    
    # Create a set of completed dates for quick lookup
    completed_dates = {log.date for log in logs if log.status == 'completed'}
    
    for i in range(365):
        check_date = datetime.combine(today, datetime.min.time()) - timedelta(days=i)
        
        if not is_date_scheduled(habit, check_date):
            continue
        
        date_str = check_date.strftime('%Y-%m-%d')
        if date_str in completed_dates:
            streak += 1
        else:
            if i == 0:
                return 0
            break
    
    return streak

def is_date_in_off_mode(check_date: datetime.date, off_mode_entries: list) -> bool:
    """Check if a date falls within any off-mode period"""
    for entry in off_mode_entries:
        try:
            start_date = parse_start_date(entry.get('startDate', '')).date()
            end_date = parse_start_date(entry.get('endDate', '')).date()
            if start_date <= check_date <= end_date:
                return True
        except:
            continue
    return False

def calculate_daily_average(logs: list, habit: HabitModel, end_date: datetime.date, period: str, off_mode_entries: list = None) -> float:
    """Calculate average value for a period using proper grouping
    
    Follows Habitify's calculation method:
    - Only counts scheduled days (excludes non-scheduled days)
    - Excludes off-mode days
    - Groups by appropriate time unit and averages
    
    Time Range Considerations:
    - Day: Only daily habits
    - Week: Daily and weekly habits
    - Month/Year: All habit types (daily, weekly, monthly)
    
    Args:
        logs: List of habit logs
        habit: Habit model to check schedule
        end_date: End date for calculation
        period: 'day', 'week', 'month', or 'year'
        off_mode_entries: List of off-mode entries to exclude
    """
    if off_mode_entries is None:
        off_mode_entries = []
    
    # Filter completed logs only
    completed_logs = [log for log in logs if log.status == 'completed']
    
    # Get habit repeat pattern to determine if it should be included
    repeat = habit.repeat
    is_daily = 'Daily' in repeat
    is_weekly = 'Weekly' in repeat
    is_monthly = 'Monthly' in repeat
    
    # Filter by habit type based on period
    if period == 'day' and not is_daily:
        return 0.0
    elif period == 'week' and not (is_daily or is_weekly):
        return 0.0
    # Month and Year include all types
    
    if period == 'day':
        # Daily Average: Average value per scheduled day
        # Count events per scheduled day, then average those daily counts
        # Only count days that are scheduled and not in off-mode
        daily_counts = defaultdict(float)
        
        # Sum values per day from logs, only for scheduled days not in off-mode
        for log in completed_logs:
            try:
                log_date = datetime.strptime(log.date, '%Y-%m-%d').date()
                check_datetime = datetime.combine(log_date, datetime.min.time())
                
                # Only count if scheduled and not in off-mode
                if is_date_scheduled(habit, check_datetime) and not is_date_in_off_mode(log_date, off_mode_entries):
                    daily_counts[log_date] += log.value
            except:
                continue
        
        if not daily_counts:
            return 0.0
        
        # Calculate average of daily counts (mean of all daily values)
        daily_values = list(daily_counts.values())
        return sum(daily_values) / len(daily_values) if daily_values else 0.0
    
    elif period == 'week':
        # Weekly Average: Sum events per week, divide by number of weeks
        weekly_sums = defaultdict(float)
        weeks_with_data = set()
        
        for log in completed_logs:
            try:
                log_date = datetime.strptime(log.date, '%Y-%m-%d').date()
                check_datetime = datetime.combine(log_date, datetime.min.time())
                
                # Only count if scheduled and not in off-mode
                if is_date_scheduled(habit, check_datetime) and not is_date_in_off_mode(log_date, off_mode_entries):
                    iso_year, iso_week, _ = log_date.isocalendar()
                    week_key = f"{iso_year}-W{iso_week:02d}"
                    weekly_sums[week_key] += log.value
                    weeks_with_data.add(week_key)
            except:
                continue
        
        if not weekly_sums:
            return 0.0
        
        # Calculate average of weekly sums
        weekly_values = list(weekly_sums.values())
        return sum(weekly_values) / len(weekly_values) if weekly_values else 0.0
    
    elif period == 'month':
        # Monthly Average: Sum events per month, divide by number of months
        monthly_sums = defaultdict(float)
        
        for log in completed_logs:
            try:
                log_date = datetime.strptime(log.date, '%Y-%m-%d').date()
                check_datetime = datetime.combine(log_date, datetime.min.time())
                
                # Only count if scheduled and not in off-mode
                if is_date_scheduled(habit, check_datetime) and not is_date_in_off_mode(log_date, off_mode_entries):
                    month_key = f"{log_date.year}-{log_date.month:02d}"
                    monthly_sums[month_key] += log.value
            except:
                continue
        
        if not monthly_sums:
            return 0.0
        
        # Calculate average of monthly sums
        monthly_values = list(monthly_sums.values())
        return sum(monthly_values) / len(monthly_values) if monthly_values else 0.0
    
    elif period == 'year':
        # Yearly Average: Sum events per year, divide by number of years
        yearly_sums = defaultdict(float)
        
        for log in completed_logs:
            try:
                log_date = datetime.strptime(log.date, '%Y-%m-%d').date()
                check_datetime = datetime.combine(log_date, datetime.min.time())
                
                # Only count if scheduled and not in off-mode
                if is_date_scheduled(habit, check_datetime) and not is_date_in_off_mode(log_date, off_mode_entries):
                    year_key = str(log_date.year)
                    yearly_sums[year_key] += log.value
            except:
                continue
        
        if not yearly_sums:
            return 0.0
        
        # Calculate average of yearly sums
        yearly_values = list(yearly_sums.values())
        return sum(yearly_values) / len(yearly_values) if yearly_values else 0.0
    
    return 0.0

