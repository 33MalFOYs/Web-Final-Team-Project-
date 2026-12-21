"""Vercel webhook entry point for the Soundwave demo Telegram bot."""

import json
import os
from http.server import BaseHTTPRequestHandler

from telegram_bot import handle_update


class handler(BaseHTTPRequestHandler):
    def _reply(self, status, body):
        payload = body.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        self._reply(200, "Soundwave Telegram webhook is online.")

    def do_POST(self):
        expected_secret = os.environ.get("TELEGRAM_WEBHOOK_SECRET", "")
        received_secret = self.headers.get("X-Telegram-Bot-Api-Secret-Token", "")
        if expected_secret and received_secret != expected_secret:
            self._reply(403, "Forbidden")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            update = json.loads(self.rfile.read(length).decode("utf-8"))
            handle_update(update)
            self._reply(200, "OK")
        except Exception as error:
            print(f"Telegram webhook error: {error}")
            self._reply(500, "Webhook error")
