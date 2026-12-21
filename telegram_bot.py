"""Soundwave demo Telegram order bot.

Prototype only: this confirms an order inside Telegram but does not charge money.
Set TELEGRAM_BOT_TOKEN and TELEGRAM_ADMIN_CHAT_ID before running it.
"""

import json
import os
import time
import uuid
from urllib.parse import urlencode
from urllib.request import Request, urlopen


BOT_TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "")
ADMIN_CHAT_ID = os.environ.get("TELEGRAM_ADMIN_CHAT_ID", "")
API_URL = f"https://api.telegram.org/bot{BOT_TOKEN}"

PRODUCTS = {
    "h0": ("SteelSeries Arctis Nova Pro Wireless", 350.00),
    "h1": ("HyperX Cloud III Wireless", 170.00),
    "h2": ("Logitech G Pro X 2 Lightspeed", 230.00),
    "h3": ("Sony PULSE Elite", 149.99),
    "h4": ("Microsoft Xbox Wireless Headset", 100.00),
    "h5": ("HyperX Cloud Core Wired", 70.00),
    "h6": ("Audeze Maxwell 2 Wireless", 329.00),
    "h7": ("Alienware Pro Wireless Headset", 229.99),
    "h8": ("Beyerdynamic MMX 300 Pro", 299.99),
    "h9": ("Razer BlackShark V3 Pro", 249.99),
    "e0": ("Sony WF-1000XM6", 329.99),
    "e1": ("Apple AirPods Pro 3", 249.00),
    "e2": ("Bose QuietComfort Ultra Earbuds (2nd Gen)", 299.00),
    "e3": ("Samsung Galaxy Buds4 Pro", 249.00),
    "e4": ("Sennheiser Momentum True Wireless 5", 299.95),
    "e5": ("JBL Tour Pro 3", 299.95),
    "e6": ("Technics EAH-AZ100", 279.00),
    "e7": ("Anker Soundcore Liberty 5 Pro", 170.00),
    "e8": ("Beats Powerbeats Pro 2", 249.00),
    "e9": ("Sony WF-C710N", 99.00),
    "p0": ("Sennheiser CX 80U", 39.99),
    "p1": ("SoundMagic E11C", 45.99),
    "p2": ("Sennheiser IE 900", 1299.95),
    "p3": ("Sennheiser IE 200", 149.95),
    "p4": ("Kiwi Ears Cadenza II", 39.00),
    "p5": ("Simgot EG280", 79.99),
    "p6": ("Meze Audio Alba", 159.00),
    "p7": ("Etymotic ER4XR", 349.00),
    "p8": ("Softears Volume S", 299.00),
    "p9": ("FiiO FA19", 999.00),
}

pending_orders = {}


def telegram(method, **params):
    data = urlencode({key: value for key, value in params.items() if value is not None}).encode()
    request = Request(f"{API_URL}/{method}", data=data)
    with urlopen(request, timeout=40) as response:
        result = json.loads(response.read().decode())
    if not result.get("ok"):
        raise RuntimeError(result.get("description", "Telegram API error"))
    return result["result"]


def send_message(chat_id, text, keyboard=None):
    markup = json.dumps({"inline_keyboard": keyboard}) if keyboard else None
    return telegram("sendMessage", chat_id=chat_id, text=text, reply_markup=markup)


def parse_cart(start_value):
    if not start_value.startswith("cart-"):
        return []
    items = []
    for entry in start_value[5:].split("-"):
        try:
            code, quantity = entry.split("x", 1)
            quantity = max(1, min(int(quantity), 99))
        except (ValueError, TypeError):
            continue
        if code in PRODUCTS:
            items.append((code, quantity))
    return items


def format_order(items):
    lines = ["🛒 Soundwave order", ""]
    total = 0
    for code, quantity in items:
        name, price = PRODUCTS[code]
        line_total = price * quantity
        total += line_total
        lines.append(f"• {name} × {quantity} — ${line_total:,.2f}")
    shipping = 0 if total >= 100 else 10
    lines.extend(["", f"Subtotal: ${total:,.2f}", f"Shipping: {'Free' if shipping == 0 else f'${shipping:,.2f}'}", f"Total: ${total + shipping:,.2f}"])
    return "\n".join(lines), total + shipping


def handle_start(message, payload):
    chat_id = message["chat"]["id"]
    items = parse_cart(payload)
    if not items:
        send_message(chat_id, "Welcome to Soundwave Audio! Add products to your website bag, then choose 'Send cart to Telegram bot'.")
        return

    summary, total = format_order(items)
    order_id = "SW-" + uuid.uuid4().hex[:8].upper()
    pending_orders[order_id] = {"chat_id": chat_id, "items": items, "summary": summary, "total": total}
    send_message(
        chat_id,
        f"{summary}\n\nOrder ID: {order_id}\n\nThis is a demo confirmation. Confirm the order below:",
        [[{"text": "✅ Confirm demo order", "callback_data": f"confirm:{order_id}"}], [{"text": "Cancel", "callback_data": f"cancel:{order_id}"}]],
    )


def handle_update(update):
    message = update.get("message")
    if message and message.get("text", "").strip() == "/id":
        send_message(message["chat"]["id"], f"Your Telegram chat ID is: {message['chat']['id']}")
        return
    if message and message.get("text", "").startswith("/start"):
        parts = message["text"].split(maxsplit=1)
        handle_start(message, parts[1] if len(parts) == 2 else "")
        return

    callback = update.get("callback_query")
    if not callback:
        return
    telegram("answerCallbackQuery", callback_query_id=callback["id"])
    action, order_id = callback.get("data", ":").split(":", 1)
    order = pending_orders.get(order_id)
    if not order:
        send_message(callback["message"]["chat"]["id"], "This demo order has expired. Please start again from the website.")
        return

    if action == "cancel":
        send_message(order["chat_id"], f"Order {order_id} cancelled.")
        pending_orders.pop(order_id, None)
        return

    send_message(order["chat_id"], f"✅ Demo payment confirmed for {order_id}. The seller will contact you to complete the order.")
    if ADMIN_CHAT_ID:
        send_message(ADMIN_CHAT_ID, f"🔔 New demo order {order_id}\n\n{order['summary']}\n\nCustomer chat ID: {order['chat_id']}")
    else:
        send_message(order["chat_id"], "Admin notifications are not configured yet (set TELEGRAM_ADMIN_CHAT_ID).")
    pending_orders.pop(order_id, None)


def main():
    if not BOT_TOKEN:
        raise SystemExit("Set TELEGRAM_BOT_TOKEN before starting the bot.")
    offset = None
    print("Soundwave demo bot is running...")
    while True:
        updates = telegram("getUpdates", offset=offset, timeout=25, allowed_updates=json.dumps(["message", "callback_query"]))
        for update in updates:
            offset = update["update_id"] + 1
            try:
                handle_update(update)
            except Exception as error:
                print(f"Update failed: {error}")
        time.sleep(1)


if __name__ == "__main__":
    main()
