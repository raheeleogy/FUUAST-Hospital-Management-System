# FUUAST HMS — Brevo Email Setup for Render Free

This project version switches appointment and payment notification emails from Gmail SMTP/Nodemailer to the Brevo transactional email API over HTTPS. This is intended to avoid Render Free's outbound SMTP port restriction.

## 1. Create and verify a Brevo sender

1. Create/sign in to a Brevo account: https://www.brevo.com/
2. Verify the sender email address you intend to send from.
3. Open the Brevo API keys area and create a v3 API key.
4. Keep the API key private. Do not commit it to GitHub or share it in screenshots.

A sender address must be verified in Brevo. For a production hospital sender identity, use a domain you own and authenticate it in Brevo where possible.

## 2. Add Render environment variables

Open the Render backend service `fuuast-hms-backend` → Environment and add:

- `BREVO_API_KEY` = your Brevo API key
- `BREVO_SENDER_EMAIL` = the verified sender email address
- `BREVO_SENDER_NAME` = `Fuuast Medical Inventry`

Save changes and wait for Render to redeploy/restart the service.

The backend no longer uses `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`, or `EMAIL_FROM` for sending.

## 3. Deploy the code

Commit and push the updated project to the existing GitHub repository. Render should deploy the new backend automatically.

## 4. Verify

Open:

`https://fuuast-hms-backend.onrender.com/api/health`

The JSON response should contain `"emailConfigured": true` after the three Brevo variables are set.

Then test with an email address you control:
- appointment confirmed/rejected/rescheduled
- payment verified/rejected

Check Render Logs for messages beginning `[EmailService]`, and check Brevo's transactional email logs for delivery status.

Important: An API-accepted message means Brevo accepted the request; it does not guarantee delivery to the inbox. Check Brevo logs for delivered, deferred, blocked, or bounced status.

## 5. Important reliability note

The existing application schedules emails with `setImmediate()` after returning the appointment/payment response. This keeps the user action from waiting on the email provider, but it is not a persistent queue. A Render restart can interrupt a pending send. A future improvement would be a MongoDB-backed email job queue with retries and stored delivery states.

## Security

Do not upload `.env` files containing real passwords, tokens, database URIs, or API keys to GitHub. Rotate any credentials that were previously exposed.
