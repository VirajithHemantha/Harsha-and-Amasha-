# Google Sheets setup (RSVP + Wishes)

1. Open the spreadsheet: https://docs.google.com/spreadsheets/d/1mzwIKtc24J9V_wPF60awBdPHIkA-y67qIOajTO986ow/edit
2. Extensions > Apps Script. Replace everything in `Code.gs` with `google-apps-script/code.gs`. Save.
3. (Optional) Select the `setup` function and click Run once — this creates the **RSVP** and **Wishes**
   sheets with headers immediately and asks you to authorize. Otherwise they are created on the first submission.
4. Deploy > New deployment > type **Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy.
5. Copy the Web app URL (ends in `/exec`) and put it in a `.env` file in the project root:

   VITE_GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/XXXX/exec

6. Restart `npm run dev` (and add the same env var in your hosting provider, then redeploy).

Notes
- After editing the script, use Deploy > Manage deployments > Edit > Version: New version, so the same URL keeps working.
- Wishes are saved only to the sheet; they are not shown on the invitation.
