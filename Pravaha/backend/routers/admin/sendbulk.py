import os
from typing import List

from utils.bulkEmailSend import BulkEmailSender


DEFAULT_EMAIL_TEMPLATE = """Hi {name},

We hope this message finds you well.

You can continue the conversation here:
{app_url}/chat

Best regards,
Pravaha Team
"""


def _build_email_sender() -> BulkEmailSender:
    return BulkEmailSender(
        smtp_server=os.getenv("SMTP_SERVER", "smtp.gmail.com"),
        smtp_port=int(os.getenv("SMTP_PORT", "587")),
        smtp_user=os.getenv("SMTP_USERNAME") or os.getenv("SMTP_USER"),
        smtp_password=os.getenv("SMTP_PASSWORD") or os.getenv("SMTP_PASS"),
        from_email=os.getenv("SMTP_FROM_EMAIL") or os.getenv("FROM_EMAIL") or os.getenv("SMTP_USERNAME"),
    )


def send_mails(subject: str, body: str | None, mail_list: List[str]):
    app_url = os.getenv("FRONTEND_URL", "http://localhost:3000").rstrip("/")
    template = (body or DEFAULT_EMAIL_TEMPLATE).replace("{app_url}", app_url)

    sender = _build_email_sender()
    results = sender.send_bulk_emails(mail_list, subject, template, delay=0)

    successful = sum(1 for result in results if result["status"] == "sent")
    failed = len(results) - successful

    return {
        "total_sent": len(results),
        "successful": successful,
        "failed": failed,
        "results": results,
    }
