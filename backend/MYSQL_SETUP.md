# MySQL Setup Guide for Habitify

## Prerequisites
- MySQL Server installed (XAMPP includes MySQL)
- Python 3.8+ installed

## Step 1: Create Database

Open MySQL (phpMyAdmin or MySQL command line) and run:

```sql
CREATE DATABASE habitify CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Or use the provided schema file:
```bash
mysql -u root -p < mysql_schema.sql
```

## Step 2: Install Dependencies

```bash
pip install -r requirements.txt
```

## Step 3: Configure Database Connection

Create a `.env` file in the backend directory:

```env
DATABASE_URL=mysql+pymysql://root:@localhost:3306/habitify
```

**For XAMPP (default):**
- Username: `root`
- Password: (empty/blank)
- Host: `localhost`
- Port: `3306`
- Database: `habitify`

**If you have a password:**
```env
DATABASE_URL=mysql+pymysql://root:yourpassword@localhost:3306/habitify
```

## Step 4: Run the Application

```bash
python main.py
```

Or with uvicorn:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Database Tables

The application will automatically create tables if they don't exist, or you can use the `mysql_schema.sql` file.

### Tables:
- `habits` - Stores habit information
- `habit_logs` - Stores daily habit completions
- `habit_notes` - Stores notes for habits
- `mood_logs` - Stores mood entries
- `areas` - Stores habit areas/categories
- `settings` - Stores app settings

## Troubleshooting

**Connection Error:**
- Make sure MySQL is running (check XAMPP Control Panel)
- Verify database name, username, and password in `.env`
- Check if port 3306 is correct

**Table Creation Error:**
- Make sure database exists: `CREATE DATABASE habitify;`
- Check MySQL user has CREATE TABLE permissions
- Use the provided `mysql_schema.sql` file

**JSON Column Error:**
- MySQL 5.7+ supports JSON natively
- For older versions, the code uses TEXT with JSON encoding

