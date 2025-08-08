import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

const {
  AFAS_ENV,          // bv "12345.afas.online"
  AFAS_TOKEN,        // Base64 token van App Connector
  AFAS_TASK_CONNECTOR // bv "KnTask"
} = process.env;

const afasHeaders = () => ({
  "Authorization": `AfasToken ${AFAS_TOKEN}`,
  "Accept": "application/json",
  "Content-Type": "application/json"
});

app.post("/webflow-to-afas-task", async (req, res) => {
  try {
    const formData = req.body;
    const name = formData?.data?.name || "Onbekend";
    const email = formData?.data?.email || "Geen e-mail";
    const message = formData?.data?.message || "Geen bericht";

    const taskBody = {
      rows: [{
        fields: {
          Subject: `Nieuw Webflow formulier van ${name}`,
          Description: `Naam: ${name}\nE-mail: ${email}\nBericht: ${message}`,
          TaskType: "LEAD",      // aanpassen aan jouw AFAS inrichting
          ResponsibleUser: "XX", // gebruiker of groep in AFAS
          Status: "Open"
        }
      }]
    };

    const afasResp = await fetch(
      `https://${AFAS_ENV}/profitrestservices/connectors/${AFAS_TASK_CONNECTOR}`,
      {
        method: "POST",
        headers: afasHeaders(),
        body: JSON.stringify(taskBody)
      }
    );

    if (!afasResp.ok) throw new Error(`AFAS error ${afasResp.status}`);
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: String(e) });
  }
});

app.listen(3000, () => console.log("Running on 3000"));
