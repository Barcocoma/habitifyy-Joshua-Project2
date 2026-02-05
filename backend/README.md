# HabitFlow Backend API

FastAPI backend with MySQL database for the HabitFlow habit tracking application.

## Prerequisites

- Python 3.8+
- MySQL 5.7+ or MariaDB 10.2+ installed and running (XAMPP includes MySQL)
- MySQL database created (see setup below)

## Setup

1. **Create MySQL Database**

Open MySQL (phpMyAdmin or MySQL command line) and run:
```sql
CREATE DATABASE habitify CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or use the provided schema file:
```bash
mysql -u root -p < mysql_schema.sql
```

2. **Configure Database Connection**

Create a `.env` file in the backend directory (copy from `env.example`):
```bash
cp env.example .env
```

Edit `.env` and update the `DATABASE_URL` with your MySQL credentials:

**For XAMPP (default - no password):**
```
DATABASE_URL=mysql+pymysql://root:@localhost:3306/habitify
```

**If you have a password:**
```
DATABASE_URL=mysql+pymysql://root:yourpassword@localhost:3306/habitify
```

**Format:** `mysql+pymysql://username:password@host:port/database`

3. **Install Dependencies**

```bash
pip install -r requirements.txt
```

4. **Initialize Database**

Run the initialization script to create tables and default data:
```bash
python init_db.py
```

5. **Run the Server**

```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

## Database

The application uses MySQL database. Make sure MySQL is running (check XAMPP Control Panel) and the database is created before starting the server.

### Database Schema

- **habits**: Stores all user habits (includes description and action_list)
- **habit_logs**: Tracks daily habit completions (completed, skipped, failed)
- **habit_notes**: Stores notes for habits (with images and mood)
- **mood_logs**: Stores daily mood entries
- **areas**: Habit categories/areas
- **settings**: Application settings

### Tables will be created automatically

The application will automatically create all tables when you first run it, or you can use the `mysql_schema.sql` file to create them manually.

## API Endpoints

### Habits
- `GET /api/habits` - Get all habits
- `POST /api/habits` - Create or update a habit
- `DELETE /api/habits/{habit_id}` - Delete a habit

### Habit Logs
- `GET /api/habit-logs` - Get habit logs (optional query params: `habit_id`, `date`)
- `POST /api/habit-logs` - Create or update a habit log

### Habit Notes
- `GET /api/habits/{habit_id}/notes` - Get all notes for a habit
- `POST /api/habits/{habit_id}/notes` - Create a new note
- `DELETE /api/habits/{habit_id}/notes/{note_id}` - Delete a note

### Habit About (Description & Action List)
- `PUT /api/habits/{habit_id}/about` - Update habit description and action list

### Habit Statistics
- `GET /api/habits/{habit_id}/statistics` - Get comprehensive statistics (completed, failed, skipped, streak, daily averages)

### Mood Logs
- `GET /api/mood-logs` - Get all mood logs
- `GET /api/mood-logs/{date}` - Get mood log for specific date
- `POST /api/mood-logs` - Create a mood log

### Settings
- `GET /api/settings` - Get application settings
- `PUT /api/settings` - Update application settings

### Areas
- `GET /api/areas` - Get all areas
- `POST /api/areas` - Add a new area
- `DELETE /api/areas/{area_name}` - Delete an area

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

