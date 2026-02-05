# PostgreSQL Setup Guide

## Quick Start

### Option 1: Using Docker (Recommended)

The easiest way to get started is using Docker Compose:

```bash
docker-compose up -d
```

This will:
- Start a PostgreSQL container
- Start the API container
- Automatically set up the database connection

The API will be available at `http://localhost:8000`

### Option 2: Local PostgreSQL Installation

1. **Install PostgreSQL**

   - **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/windows/)
   - **macOS**: `brew install postgresql@15`
   - **Linux**: `sudo apt-get install postgresql postgresql-contrib`

2. **Start PostgreSQL Service**

   - **Windows**: Start from Services or use `pg_ctl start`
   - **macOS**: `brew services start postgresql@15`
   - **Linux**: `sudo systemctl start postgresql`

3. **Create Database**

   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE habitify;
   
   # Exit
   \q
   ```

   Or using command line:
   ```bash
   createdb -U postgres habitify
   ```

4. **Configure Connection**

   Create `.env` file in the backend directory:
   ```bash
   cp env.example .env
   ```

   Edit `.env`:
   ```
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/habitify
   ```

   Replace `your_password` with your PostgreSQL password.

5. **Install Dependencies and Initialize**

   ```bash
   pip install -r requirements.txt
   python init_db.py
   ```

6. **Run the Server**

   ```bash
   python main.py
   ```

## Connection String Format

The `DATABASE_URL` follows this format:
```
postgresql://username:password@host:port/database_name
```

Examples:
- Local: `postgresql://postgres:postgres@localhost:5432/habitify`
- Remote: `postgresql://user:pass@db.example.com:5432/habitify`
- Docker: `postgresql://postgres:postgres@db:5432/habitify`

## Troubleshooting

### Connection Refused

- Check if PostgreSQL is running: `pg_isready` or `sudo systemctl status postgresql`
- Verify the port (default is 5432): `netstat -an | grep 5432`
- Check firewall settings

### Authentication Failed

- Verify username and password in `.env` file
- Check PostgreSQL authentication settings in `pg_hba.conf`
- Try connecting manually: `psql -U postgres -d habitify`

### Database Does Not Exist

- Create the database: `createdb -U postgres habitify`
- Or using SQL: `CREATE DATABASE habitify;`

### Permission Denied

- Ensure the PostgreSQL user has CREATE privileges
- Grant permissions: `GRANT ALL PRIVILEGES ON DATABASE habitify TO postgres;`

## Verifying Setup

After setup, you can verify the connection:

```python
from database import engine
from sqlalchemy import text

with engine.connect() as conn:
    result = conn.execute(text("SELECT version()"))
    print(result.fetchone())
```

Or check via psql:
```bash
psql -U postgres -d habitify -c "\dt"
```

This should show all the tables created by the application.

