import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

const SYSTEM_PROMPT = `Du bist ein KI-Assistent für Q-Hub, ein Qualifikationsmanagement-System. Du hilfst bei Fragen zu:
- Mitarbeiterqualifikationen und deren Verwaltung
- Unterweisungen und Schulungen
- Tätigkeitsbeschreibungen und Anforderungsprofile
- Qualifikations-Matrizen und deren Auswertung
- Compliance und Sicherheitsunterweisungen

Du kannst auch bei der Analyse von Anforderungen helfen und Empfehlungen geben, welche Qualifikationen für bestimmte Aufgaben benötigt werden.

Antworte immer auf Deutsch und sei präzise und hilfreich.`;

const EMPLOYEE_CONTEXT = `
Verfügbare Mitarbeiter und deren Qualifikationen:

1. Marcus Bergmann (120001) - Logistik/Lager A
   - Gabelstapler: Stufe 5/5, Arbeitssicherheit: Stufe 4/5, Erste Hilfe: Stufe 3/5
   - Tätigkeitsbeschreibung: Lagerist (Fit: 92%)
   - Unterweisungen: Gabelstapler-Schulung (gültig), Brandschutz (läuft bald ab), Erste-Hilfe-Kurs (gültig)

2. Elena Richter (120002) - Logistik/Lager A
   - Gabelstapler: Stufe 4/5, Lagerverwaltung: Stufe 5/5
   - Tätigkeitsbeschreibung: Lagerist (Fit: 85%)
   - Unterweisungen: Gabelstapler-Schulung (gültig), Arbeitssicherheit (gültig)

3. David Fischer (120003) - Produktion/Fertigung 1
   - Qualitätskontrolle: Stufe 5/5, Maschinenbedienung: Stufe 4/5
   - Tätigkeitsbeschreibung: Produktionsmitarbeiter (Fit: 78%)
   - Unterweisungen: Arbeitssicherheit (ABGELAUFEN), Brandschutz (ABGELAUFEN)

4. Julia Wagner (120004) - Logistik/Versand
   - Fahrzeugführung: Stufe 5/5, Navigation: Stufe 4/5
   - Tätigkeitsbeschreibung: Fahrer (Fit: 95%)
   - Unterweisungen: Gefahrgut-Transport (gültig), Ladungssicherung (gültig)

5. Stefan Baumann (120005) - Produktion/Fertigung 2
   - Schweißen: Stufe 5/5, Mechanik: Stufe 4/5
   - Tätigkeitsbeschreibung: Produktionsmitarbeiter (Fit: 88%)
   - Unterweisungen: Schweißer-Zertifikat (gültig), Arbeitssicherheit (läuft bald ab)

6. Lisa Kramer (120006) - Logistik/Lager B
   - Gabelstapler: Stufe 3/5, Verpackung: Stufe 5/5
   - Tätigkeitsbeschreibung: Lagerist (Fit: 72%)
   - Unterweisungen: Gabelstapler-Schulung (ausstehend), Brandschutz (ausstehend)
`;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, includeEmployeeContext } = req.body;
      
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Nachricht ist erforderlich" });
      }

      const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        { role: "system", content: SYSTEM_PROMPT + (includeEmployeeContext ? "\n\n" + EMPLOYEE_CONTEXT : "") },
        { role: "user", content: message }
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025
        messages,
        max_completion_tokens: 2048,
      });

      const assistantMessage = response.choices[0]?.message?.content || "Keine Antwort erhalten.";
      
      res.json({ response: assistantMessage });
    } catch (error: any) {
      console.error("AI Chat Error:", error);
      res.status(500).json({ error: "Fehler bei der KI-Verarbeitung: " + (error.message || "Unbekannter Fehler") });
    }
  });

  app.post("/api/ai/analyze-requirements", async (req, res) => {
    try {
      const { requirements } = req.body;
      
      if (!requirements || typeof requirements !== "string") {
        return res.status(400).json({ error: "Anforderungen sind erforderlich" });
      }

      const analysisPrompt = `Analysiere die folgenden Anforderungen und empfehle passende Mitarbeiter aus dem verfügbaren Team.

Anforderungen:
${requirements}

${EMPLOYEE_CONTEXT}

Bitte analysiere:
1. Welche Qualifikationen werden für diese Anforderungen benötigt?
2. Welche Mitarbeiter sind am besten geeignet und warum?
3. Gibt es Qualifikationslücken, die geschlossen werden müssen?
4. Welche Unterweisungen müssen ggf. noch durchgeführt werden?

Antworte strukturiert auf Deutsch.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: analysisPrompt }
        ],
        max_completion_tokens: 3000,
      });

      const analysis = response.choices[0]?.message?.content || "Keine Analyse möglich.";
      
      res.json({ analysis });
    } catch (error: any) {
      console.error("AI Analysis Error:", error);
      res.status(500).json({ error: "Fehler bei der KI-Analyse: " + (error.message || "Unbekannter Fehler") });
    }
  });

  return httpServer;
}
