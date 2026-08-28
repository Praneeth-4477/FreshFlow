try:
    import resend
except ImportError:
    resend = None

from app.core.config import settings

def send_alert_email(subject: str, message_body: str) -> None:
    """
    Sends an email alert using the Resend API if configurations are provided.
    """
    if not settings.RESEND_API_KEY or not settings.ALERT_EMAIL_ID:
        print(f"Skipping email alert (no config): {subject}")
        return
    if not resend:
        print(f"Skipping email alert because resend is not installed: {subject}")
        return

    resend.api_key = settings.RESEND_API_KEY

    params = {
        "from": settings.ALERT_EMAIL_SENDER,
        "to": [settings.ALERT_EMAIL_ID],
        "subject": subject,
        "html": f"<p>{message_body}</p>",
    }

    try:
        email = resend.Emails.send(params)
        print(f"Alert email sent successfully. ID: {email.get('id')}")
    except Exception as e:
        print(f"Failed to send alert email: {e}")
