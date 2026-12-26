> **Simplest setup (recommended):** use `backend/Code.gs`, which handles the main site AND these extras in one script.
> Paste it into your existing project's Code.gs, run `setup` once, then deploy a New version. The website already points
> the extras at the same URL, so nothing else is needed. The separate-script steps below are only an alternative.

# Wedding Extras: Bulk Links, "Opened" tracking and Chadivimpulu (UPI gifts)

These three features use a **second** Google Apps Script, `backend/WeddingExtras.gs`.
Your existing script (RSVP, blessings wall, admin password) stays exactly as it is.

Guest mobile numbers, emails and gift amounts are stored in a **separate private Google Sheet**
that the script creates in your Drive. They never go into the RSVP sheet, which is shared by link.

Setup takes about 10 minutes and only needs to be done once.

## 1. Create the script
1. Go to <https://script.google.com> and sign in with the family Google account.
2. Click **New project** and rename it to `Wedding Extras`.
3. Delete everything in `Code.gs`. Paste in the full contents of `backend/WeddingExtras.gs`, then click **Save**.
4. In the function dropdown at the top, choose **setup** and click **Run**.
   - Google asks for permission. Click **Review permissions**, choose your account, then **Advanced → Go to Wedding Extras (unsafe) → Allow**.
     The "unsafe" warning appears for every personal script.
   - The permissions it needs:
     - Spreadsheets: to create and use the private sheet.
     - External requests: to check the admin password with your existing script.
     - Send email: for the optional thank-you and alert emails.
   - Open **Execution log**. It shows the link to the new private sheet,
     **"Pavan & Shalini · Wedding Extras (private)"**. Do not share this sheet.

## 2. Publish it as a web app
1. Click **Deploy → New deployment**. Under the gear icon, choose **Web app**.
2. Set **Execute as** to **Me**, and **Who has access** to **Anyone**.
3. Click **Deploy** and copy the **Web app URL**, which ends in `/exec`.

## 3. Connect the website
Do **one** of these:
- **Vercel (no code change):** go to Project → Settings → Environment Variables. Add
  `VITE_EXTRAS_ENDPOINT` with the `/exec` URL as its value, then **Redeploy**.
- **Or** paste the URL into `src/data/weddingConfig.js`, at `extrasEndpoint: '…'`, then commit and push.

## 4. Turn on Chadivimpulu
1. Open the site with `?admin=1` and unlock it with the admin password.
2. Go to **Gifts → UPI settings**.
3. Fill in the **Groom side** and **Bride side** UPI IDs and account-holder names. You can leave one side empty to show only the other.
4. Optional: add an email to get an alert each time a guest marks a gift as paid.
5. Tick **Show the Chadivimpulu section on the website** and click **Save**.

You can change the UPI IDs here at any time, without touching code.

## How gift tracking works
A UPI payment happens inside the guest's own app, so no website can see it directly. Each gift is tracked like this:
1. The guest enters their **name and mobile number or email**, and optionally an amount and a blessing.
2. They get a reference such as **`PS-G-7K2Q`** (G for the Groom side, B for the Bride side).
   The QR code puts **"Chadivimpulu PS-G-7K2Q"** into the UPI payment note.
3. After paying, the guest taps **I have paid**. They can also add the 12-digit UPI transaction ID (UTR).
4. In **Family Admin → Gifts**, check your UPI app or bank history for that reference or UTR.
   Then mark it **Received**, or **Not found** if it isn't there.
5. Send a thank-you by **WhatsApp, SMS or email** with one tap. If the guest gave an email, they also get an
   automatic thank-you when they mark paid. You can switch that off in the settings.

Statuses: **Started** (QR shown) → **To verify** (guest says paid) → **Received** (family confirmed).
You can download everything as a CSV file for Excel.

Automatic confirmation, where the site knows a payment arrived without anyone checking, needs a payment
gateway such as Razorpay. That requires business KYC and charges about 2% per payment, so it isn't used here.

## Bulk Links and "Opened"
- **Bulk Links:** paste one family per line as `Name, mobile` (two columns copied from Excel work).
  Choose the side and language, then click **Create links**. **Send next** opens WhatsApp for one family at a time.
  The links are saved so they can be tracked.
- **Opened:** shows who opened the invitation, how many times, when they last opened it, and whether they also
  lit the deepam and opened the temple doors. **Not opened** families have a **Remind** button.
  Opens from the family admin's own phone are not counted. WhatsApp's link preview doesn't count as an open either.
- Links made with the single **Send Invites** tab are tracked too.

## Changing the script later
To update the script, go to **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**.
This keeps the same `/exec` URL.
