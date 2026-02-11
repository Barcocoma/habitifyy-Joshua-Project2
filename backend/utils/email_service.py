import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
import os
from dotenv import load_dotenv

load_dotenv()

class EmailService:
    def __init__(self):
        # Gmail SMTP Configuration
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_username = os.getenv("SMTP_USERNAME", "")  # Gmail address
        self.smtp_password = os.getenv("SMTP_PASSWORD", "")  # App password (not regular password)
        self.from_email = os.getenv("FROM_EMAIL", self.smtp_username)
        
    def send_reminder_email(
        self, 
        to_email: str, 
        habit_name: str, 
        reminder_time: str,
        user_name: Optional[str] = None
    ) -> bool:
        """
        Send a reminder email for a habit.
        
        Args:
            to_email: Recipient email address
            habit_name: Name of the habit
            reminder_time: Time of the reminder (e.g., "09:00")
            user_name: Optional user name for personalization
            
        Returns:
            True if email sent successfully, False otherwise
        """
        if not self.smtp_username or not self.smtp_password:
            print("Email service not configured. Please set SMTP_USERNAME and SMTP_PASSWORD in .env")
            return False
            
        if not to_email:
            print(f"No email address provided for habit: {habit_name}")
            return False
        
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['From'] = self.from_email
            msg['To'] = to_email
            msg['Subject'] = f"⏰ Reminder: {habit_name}"
            
            # Format reminder time nicely
            try:
                hour, minute = reminder_time.split(':')
                hour_int = int(hour)
                period = "AM" if hour_int < 12 else "PM"
                if hour_int == 0:
                    display_hour = 12
                elif hour_int > 12:
                    display_hour = hour_int - 12
                else:
                    display_hour = hour_int
                formatted_time = f"{display_hour}:{minute} {period}"
            except:
                formatted_time = reminder_time
            
            # Create email body
            greeting = f"Hi {user_name}!" if user_name else "Hi!"
            
            text_content = f"""
{greeting}

This is a reminder for your habit: {habit_name}

Time: {formatted_time}

Don't forget to complete your habit today! 💪

---
Habitify Reminder System
            """.strip()
            
            html_content = f"""
<!DOCTYPE html>
<html>
<head>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background-color: #3b66d4; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }}
        .content {{ background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }}
        .habit-name {{ font-size: 24px; font-weight: bold; color: #3b66d4; margin: 20px 0; }}
        .time {{ font-size: 18px; color: #666; margin: 10px 0; }}
        .footer {{ text-align: center; margin-top: 30px; color: #999; font-size: 12px; }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>⏰ Habit Reminder</h1>
        </div>
        <div class="content">
            <p>{greeting}</p>
            <p>This is a reminder for your habit:</p>
            <div class="habit-name">{habit_name}</div>
            <div class="time">⏰ Time: {formatted_time}</div>
            <p>Don't forget to complete your habit today! 💪</p>
        </div>
        <div class="footer">
            Habitify Reminder System
        </div>
    </div>
</body>
</html>
            """.strip()
            
            # Attach both plain text and HTML versions
            msg.attach(MIMEText(text_content, 'plain'))
            msg.attach(MIMEText(html_content, 'html'))
            
            # Send email
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()  # Enable TLS encryption
                server.login(self.smtp_username, self.smtp_password)
                server.send_message(msg)
            
            print(f"Reminder email sent successfully to {to_email} for habit: {habit_name}")
            return True
            
        except smtplib.SMTPAuthenticationError:
            print(f"SMTP Authentication failed. Please check your Gmail credentials.")
            return False
        except smtplib.SMTPException as e:
            print(f"SMTP error occurred: {str(e)}")
            return False
        except Exception as e:
            print(f"Error sending reminder email: {str(e)}")
            return False
    
    def is_configured(self) -> bool:
        """Check if email service is properly configured."""
        return bool(self.smtp_username and self.smtp_password)

