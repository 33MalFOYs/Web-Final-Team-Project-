# Deploy Soundwave on Vercel

## 1. Deploy the GitHub repository

Import the GitHub repository into Vercel. The project can use the default settings because the website is static and the bot endpoint is inside `api/`.

## 2. Add Vercel environment variables

In **Project Settings → Environment Variables**, add:

```text
TELEGRAM_BOT_TOKEN=your_new_token_from_BotFather
TELEGRAM_ADMIN_CHAT_ID=your_numeric_chat_id
TELEGRAM_WEBHOOK_SECRET=any_random_secret_with_letters_numbers_or_dashes
```

Do not commit the real bot token.

## 3. Register the Telegram webhook

After deployment, replace the placeholders and open this URL once in a browser:

```text
https://api.telegram.org/botYOUR_TOKEN/setWebhook?url=https://YOUR-PROJECT.vercel.app/api/telegram&secret_token=YOUR_SECRET
```

The endpoint should then respond at:

```text
https://YOUR-PROJECT.vercel.app/api/telegram
```

## 4. Test

Open `@soundwave_orders_bot`, send `/id`, and then send a cart from the website. The bot should show the order summary and demo confirmation buttons.

The project uses an in-memory order store for the term-project prototype. A production version should use a database.
