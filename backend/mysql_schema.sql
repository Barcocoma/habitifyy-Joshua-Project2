-- MySQL Database Schema for Habitify
-- This file is automatically executed when MySQL container starts
-- Database 'habitify' is created by Docker MYSQL_DATABASE environment variable

-- Areas table
CREATE TABLE IF NOT EXISTS areas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(255) NULL,
    INDEX idx_areas_id (id),
    INDEX idx_areas_name (name),
    INDEX idx_areas_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Habits table
CREATE TABLE IF NOT EXISTS habits (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    `repeat` VARCHAR(255) NOT NULL,
    goal_value FLOAT NOT NULL,
    goal_unit VARCHAR(100) NOT NULL,
    goal_frequency VARCHAR(100) NOT NULL,
    time_of_day JSON NOT NULL,
    start_date VARCHAR(255) NOT NULL,
    end_condition VARCHAR(255) NOT NULL,
    reminders JSON NOT NULL,
    area VARCHAR(255) NOT NULL,
    checklist JSON NOT NULL,
    integration VARCHAR(255) NULL,
    description TEXT NULL,
    action_list JSON NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_habits_id (id),
    INDEX idx_habits_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Habit logs table
CREATE TABLE IF NOT EXISTS habit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    habit_id VARCHAR(255) NOT NULL,
    date VARCHAR(10) NOT NULL,
    status VARCHAR(50) NOT NULL,
    value FLOAT DEFAULT 0.0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_habit_logs_id (id),
    INDEX idx_habit_logs_habit_id (habit_id),
    INDEX idx_habit_logs_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Mood logs table
CREATE TABLE IF NOT EXISTS mood_logs (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NULL,
    date VARCHAR(10) NOT NULL,
    mood VARCHAR(50) NOT NULL,
    note TEXT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_mood_logs_id (id),
    INDEX idx_mood_logs_date (date),
    INDEX idx_mood_logs_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    `key` VARCHAR(255) NOT NULL,
    value JSON NOT NULL,
    user_id VARCHAR(255) NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_settings_id (id),
    INDEX idx_settings_key (`key`),
    INDEX idx_settings_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Habit notes table
CREATE TABLE IF NOT EXISTS habit_notes (
    id VARCHAR(255) PRIMARY KEY,
    habit_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NULL,
    text TEXT NOT NULL,
    image_url TEXT NULL,
    mood VARCHAR(50) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_habit_notes_id (id),
    INDEX idx_habit_notes_habit_id (habit_id),
    INDEX idx_habit_notes_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(255) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NULL,
    first_name VARCHAR(255) NULL,
    last_name VARCHAR(255) NULL,
    user_type VARCHAR(50) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_id (id),
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

