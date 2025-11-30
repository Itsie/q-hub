import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import {
  insertSkillSchema,
  insertTrainingSchema,
  insertTrainingSessionSchema,
  insertSessionParticipantSchema,
  insertEmployeeSchema,
  insertJobProfileSchema,
  insertCostCenterSchema,
  insertSkillLevelSchema,
  insertRestrictionSchema,
  insertEmployeeRestrictionSchema,
  insertProjectSchema,
  insertNotificationSchema,
} from "@shared/schema";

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

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/skills", async (_req, res) => {
    const skills = await storage.getSkills();
    res.json(skills);
  });

  app.get("/api/skills/:id", async (req, res) => {
    const skill = await storage.getSkill(req.params.id);
    if (!skill) return res.status(404).json({ error: "Skill nicht gefunden" });
    res.json(skill);
  });

  app.post("/api/skills", async (req, res) => {
    const parsed = insertSkillSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    const skill = await storage.createSkill(parsed.data);
    res.status(201).json(skill);
  });

  app.patch("/api/skills/:id", async (req, res) => {
    const skill = await storage.updateSkill(req.params.id, req.body);
    if (!skill) return res.status(404).json({ error: "Skill nicht gefunden" });
    res.json(skill);
  });

  app.delete("/api/skills/:id", async (req, res) => {
    const deleted = await storage.deleteSkill(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Skill nicht gefunden" });
    res.status(204).send();
  });

  app.get("/api/skill-levels", async (_req, res) => {
    const levels = await storage.getAllSkillLevels();
    res.json(levels);
  });

  app.get("/api/skills/:skillId/levels", async (req, res) => {
    const levels = await storage.getSkillLevels(req.params.skillId);
    res.json(levels);
  });

  app.post("/api/skills/:skillId/levels", async (req, res) => {
    const parsed = insertSkillLevelSchema.safeParse({
      ...req.body,
      skillId: req.params.skillId,
    });
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    const level = await storage.createSkillLevel(parsed.data);
    res.status(201).json(level);
  });

  app.patch("/api/skill-levels/:id", async (req, res) => {
    const level = await storage.updateSkillLevel(req.params.id, req.body);
    if (!level) return res.status(404).json({ error: "Level nicht gefunden" });
    res.json(level);
  });

  app.delete("/api/skill-levels/:id", async (req, res) => {
    const deleted = await storage.deleteSkillLevel(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Level nicht gefunden" });
    res.status(204).send();
  });

  app.put("/api/skills/:skillId/levels", async (req, res) => {
    const skillId = req.params.skillId;
    const levels = req.body.levels;
    
    if (!Array.isArray(levels)) {
      return res.status(400).json({ error: "levels muss ein Array sein" });
    }
    
    for (const levelData of levels) {
      if (typeof levelData.level !== "number" || levelData.level < 1 || levelData.level > 5) {
        return res.status(400).json({ error: "Level muss eine Zahl zwischen 1 und 5 sein" });
      }
      if (typeof levelData.name !== "string" || !levelData.name.trim()) {
        return res.status(400).json({ error: "Name muss angegeben werden" });
      }
    }
    
    await storage.deleteSkillLevelsForSkill(skillId);
    
    const createdLevels = [];
    for (const levelData of levels) {
      const created = await storage.createSkillLevel({
        skillId,
        level: levelData.level,
        name: levelData.name.trim(),
        description: levelData.description?.trim() || null,
      });
      createdLevels.push(created);
    }
    
    res.json(createdLevels);
  });

  app.get("/api/employees/:employeeId/skill-history", async (req, res) => {
    const history = await storage.getSkillHistory(req.params.employeeId);
    const skills = await storage.getSkills();
    
    const enrichedHistory = history.map(h => ({
      ...h,
      skillName: skills.find(s => s.id === h.skillId)?.name || "Unbekannt",
    }));
    
    res.json(enrichedHistory);
  });

  app.get("/api/trainings", async (_req, res) => {
    const trainings = await storage.getTrainings();
    res.json(trainings);
  });

  app.get("/api/trainings/:id", async (req, res) => {
    const training = await storage.getTraining(req.params.id);
    if (!training) return res.status(404).json({ error: "Unterweisung nicht gefunden" });
    res.json(training);
  });

  app.post("/api/trainings", async (req, res) => {
    const parsed = insertTrainingSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    const training = await storage.createTraining(parsed.data);
    res.status(201).json(training);
  });

  app.patch("/api/trainings/:id", async (req, res) => {
    const training = await storage.updateTraining(req.params.id, req.body);
    if (!training) return res.status(404).json({ error: "Unterweisung nicht gefunden" });
    res.json(training);
  });

  app.delete("/api/trainings/:id", async (req, res) => {
    const deleted = await storage.deleteTraining(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Unterweisung nicht gefunden" });
    res.status(204).send();
  });

  app.get("/api/employees", async (_req, res) => {
    const employees = await storage.getEmployees();
    const costCenters = await storage.getCostCenters();
    const employeesWithDetails = await Promise.all(employees.map(async emp => {
      const costCenter = costCenters.find(cc => cc.id === emp.costCenterId);
      const skills = await storage.getEmployeeSkills(emp.id);
      const trainings = await storage.getEmployeeTrainings(emp.id);
      const jobProfiles = await storage.getEmployeeJobProfiles(emp.id);
      
      const allSkills = await storage.getSkills();
      const allTrainings = await storage.getTrainings();
      const allJobProfiles = await storage.getJobProfiles();
      
      return {
        ...emp,
        costCenter: costCenter?.name || null,
        skills: skills.map(es => {
          const skill = allSkills.find(s => s.id === es.skillId);
          return {
            ...es,
            name: skill?.name || "",
            maxLevel: skill?.maxLevel || 5
          };
        }),
        trainings: trainings.map(et => {
          const training = allTrainings.find(t => t.id === et.trainingId);
          return {
            ...et,
            name: training?.name || ""
          };
        }),
        jobProfiles: jobProfiles.map(ejp => {
          const jp = allJobProfiles.find(j => j.id === ejp.jobProfileId);
          return {
            ...ejp,
            name: jp?.name || ""
          };
        })
      };
    }));
    res.json(employeesWithDetails);
  });

  app.get("/api/employees/:id", async (req, res) => {
    const employee = await storage.getEmployee(req.params.id);
    if (!employee) return res.status(404).json({ error: "Mitarbeiter nicht gefunden" });
    
    const costCenters = await storage.getCostCenters();
    const costCenter = costCenters.find(cc => cc.id === employee.costCenterId);
    const skills = await storage.getEmployeeSkills(employee.id);
    const trainings = await storage.getEmployeeTrainings(employee.id);
    const jobProfiles = await storage.getEmployeeJobProfiles(employee.id);
    
    const allSkills = await storage.getSkills();
    const allTrainings = await storage.getTrainings();
    const allJobProfiles = await storage.getJobProfiles();
    
    res.json({
      ...employee,
      costCenter: costCenter?.name || null,
      skills: skills.map(es => {
        const skill = allSkills.find(s => s.id === es.skillId);
        return {
          ...es,
          name: skill?.name || "",
          maxLevel: skill?.maxLevel || 5
        };
      }),
      trainings: trainings.map(et => {
        const training = allTrainings.find(t => t.id === et.trainingId);
        return {
          ...et,
          name: training?.name || ""
        };
      }),
      jobProfiles: jobProfiles.map(ejp => {
        const jp = allJobProfiles.find(j => j.id === ejp.jobProfileId);
        return {
          ...ejp,
          name: jp?.name || ""
        };
      })
    });
  });

  app.post("/api/employees", async (req, res) => {
    const parsed = insertEmployeeSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    const employee = await storage.createEmployee(parsed.data);
    res.status(201).json(employee);
  });

  app.patch("/api/employees/:id", async (req, res) => {
    const employee = await storage.updateEmployee(req.params.id, req.body);
    if (!employee) return res.status(404).json({ error: "Mitarbeiter nicht gefunden" });
    res.json(employee);
  });

  app.delete("/api/employees/:id", async (req, res) => {
    const deleted = await storage.deleteEmployee(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Mitarbeiter nicht gefunden" });
    res.status(204).send();
  });

  app.post("/api/employees/:id/skills", async (req, res) => {
    const employeeId = req.params.id;
    const employeeSkill = await storage.createEmployeeSkill({
      employeeId,
      ...req.body
    });
    
    const skill = await storage.getSkill(req.body.skillId);
    await storage.createAuditLog({
      userId: req.body.changedBy || null,
      targetId: employeeId,
      targetType: "employee_skill",
      action: "create",
      changes: JSON.stringify({
        skillId: req.body.skillId,
        skillName: skill?.name || "Unbekannt",
        level: req.body.level
      })
    });
    
    res.status(201).json(employeeSkill);
  });

  app.delete("/api/employees/:employeeId/skills/:employeeSkillId", async (req, res) => {
    const employeeId = req.params.employeeId;
    const skills = await storage.getEmployeeSkills(employeeId);
    const skill = skills.find(s => s.id === req.params.employeeSkillId);
    if (!skill) {
      return res.status(404).json({ error: "Skill-Zuweisung nicht gefunden" });
    }
    
    const skillInfo = await storage.getSkill(skill.skillId);
    await storage.deleteEmployeeSkill(skill.id);
    
    await storage.createAuditLog({
      userId: null,
      targetId: employeeId,
      targetType: "employee_skill",
      action: "delete",
      changes: JSON.stringify({
        skillId: skill.skillId,
        skillName: skillInfo?.name || "Unbekannt",
        level: skill.level
      })
    });
    
    res.status(204).send();
  });

  app.patch("/api/employees/:employeeId/skills/:employeeSkillId", async (req, res) => {
    const employeeId = req.params.employeeId;
    const employeeSkillId = req.params.employeeSkillId;
    const skills = await storage.getEmployeeSkills(employeeId);
    const skill = skills.find(s => s.id === employeeSkillId);
    if (!skill) {
      return res.status(404).json({ error: "Skill-Zuweisung nicht gefunden" });
    }
    
    const previousLevel = skill.level;
    const previousVerified = skill.isVerified;
    const newLevel = req.body.level;
    const newVerified = req.body.isVerified;
    
    const updated = await storage.updateEmployeeSkill(skill.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Skill-Zuweisung nicht gefunden" });
    }
    
    if (newLevel !== undefined && newLevel !== previousLevel) {
      await storage.createSkillHistory({
        employeeId,
        skillId: skill.skillId,
        previousLevel,
        newLevel,
        changedBy: req.body.changedBy || null,
        reason: req.body.reason || null,
        source: "manual",
      });
    }
    
    const skillInfo = await storage.getSkill(skill.skillId);
    const changes: Record<string, unknown> = {
      skillId: skill.skillId,
      skillName: skillInfo?.name || "Unbekannt",
    };
    
    if (newLevel !== undefined && newLevel !== previousLevel) {
      changes.previousLevel = previousLevel;
      changes.newLevel = newLevel;
    }
    if (newVerified !== undefined && newVerified !== previousVerified) {
      changes.previousVerified = previousVerified;
      changes.newVerified = newVerified;
    }
    
    await storage.createAuditLog({
      userId: req.body.changedBy || null,
      targetId: employeeId,
      targetType: "employee_skill",
      action: "update",
      changes: JSON.stringify(changes)
    });
    
    res.json(updated);
  });

  app.post("/api/employees/:id/trainings", async (req, res) => {
    const employeeId = req.params.id;
    const { trainingId, completedAt, documentUrl } = req.body;
    
    if (!trainingId) {
      return res.status(400).json({ error: "trainingId ist erforderlich" });
    }
    
    const training = await storage.getTraining(trainingId);
    if (!training) {
      return res.status(404).json({ error: "Unterweisung nicht gefunden" });
    }
    
    let expiresAt: string | null = null;
    let status: "valid" | "expiring" | "expired" | "pending" = "pending";
    
    if (completedAt) {
      const completedDate = new Date(completedAt);
      if (isNaN(completedDate.getTime())) {
        return res.status(400).json({ error: "Ungültiges Abschlussdatum" });
      }
      
      const validityMonths = training.validityMonths || 12;
      const expiryDate = new Date(completedDate);
      expiryDate.setMonth(expiryDate.getMonth() + validityMonths);
      expiresAt = expiryDate.toISOString().split('T')[0];
      
      const now = new Date();
      const daysUntilExpiry = Math.floor((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry < 0) {
        status = "expired";
      } else if (daysUntilExpiry <= 30) {
        status = "expiring";
      } else {
        status = "valid";
      }
    }
    
    const employeeTraining = await storage.createEmployeeTraining({
      employeeId,
      trainingId,
      completedAt: completedAt || null,
      expiresAt,
      status,
      documentUrl: documentUrl || null
    });
    
    await storage.createAuditLog({
      userId: null,
      targetId: employeeId,
      targetType: "employee_training",
      action: "create",
      changes: JSON.stringify({
        trainingId,
        trainingName: training.name,
        completedAt,
        expiresAt,
        status,
        documentUrl: documentUrl || null
      })
    });
    
    res.status(201).json(employeeTraining);
  });

  app.patch("/api/employee-trainings/:id", async (req, res) => {
    const training = await storage.updateEmployeeTraining(req.params.id, req.body);
    if (!training) return res.status(404).json({ error: "Mitarbeiter-Unterweisung nicht gefunden" });
    res.json(training);
  });

  app.post("/api/employees/:id/job-profiles", async (req, res) => {
    const employeeId = req.params.id;
    const jobProfileId = req.body.jobProfileId;
    
    const assignment = await storage.assignJobProfileToEmployee({
      employeeId,
      jobProfileId
    });
    
    const skillRequirements = await storage.getJobProfileSkillRequirements(jobProfileId);
    const existingSkills = await storage.getEmployeeSkills(employeeId);
    
    for (const req of skillRequirements) {
      const existingSkill = existingSkills.find(s => s.skillId === req.skillId);
      
      if (!existingSkill) {
        const newSkill = await storage.createEmployeeSkill({
          employeeId,
          skillId: req.skillId,
          level: 1,
          isVerified: false,
          verifiedAt: null,
        });
        
        await storage.createSkillHistory({
          employeeId,
          skillId: req.skillId,
          previousLevel: null,
          newLevel: 1,
          changedBy: null,
          reason: `Automatisch hinzugefügt durch Tätigkeitsprofil-Zuweisung`,
          source: "job_profile",
        });
      }
    }
    
    res.status(201).json(assignment);
  });

  app.delete("/api/employees/:employeeId/job-profiles/:jobProfileId", async (req, res) => {
    const deleted = await storage.removeJobProfileFromEmployee(req.params.employeeId, req.params.jobProfileId);
    if (!deleted) {
      return res.status(404).json({ error: "Tätigkeitszuweisung nicht gefunden" });
    }
    res.status(204).send();
  });

  app.get("/api/job-profiles", async (_req, res) => {
    const jobProfiles = await storage.getJobProfiles();
    const skills = await storage.getSkills();
    const trainings = await storage.getTrainings();
    
    const jobProfilesWithRequirements = await Promise.all(jobProfiles.map(async jp => {
      const skillReqs = await storage.getJobProfileSkillRequirements(jp.id);
      const trainingReqs = await storage.getJobProfileTrainingRequirements(jp.id);
      
      return {
        ...jp,
        skillRequirements: skillReqs.map(sr => ({
          ...sr,
          skillName: skills.find(s => s.id === sr.skillId)?.name || "",
          maxLevel: skills.find(s => s.id === sr.skillId)?.maxLevel || 5
        })),
        trainingRequirements: trainingReqs.map(tr => ({
          ...tr,
          trainingName: trainings.find(t => t.id === tr.trainingId)?.name || ""
        }))
      };
    }));
    res.json(jobProfilesWithRequirements);
  });

  app.get("/api/job-profiles/:id", async (req, res) => {
    const jobProfile = await storage.getJobProfile(req.params.id);
    if (!jobProfile) return res.status(404).json({ error: "Tätigkeitsbeschreibung nicht gefunden" });
    
    const skills = await storage.getSkills();
    const trainings = await storage.getTrainings();
    const skillReqs = await storage.getJobProfileSkillRequirements(jobProfile.id);
    const trainingReqs = await storage.getJobProfileTrainingRequirements(jobProfile.id);
    
    res.json({
      ...jobProfile,
      skillRequirements: skillReqs.map(sr => ({
        ...sr,
        skillName: skills.find(s => s.id === sr.skillId)?.name || "",
        maxLevel: skills.find(s => s.id === sr.skillId)?.maxLevel || 5
      })),
      trainingRequirements: trainingReqs.map(tr => ({
        ...tr,
        trainingName: trainings.find(t => t.id === tr.trainingId)?.name || ""
      }))
    });
  });

  app.post("/api/job-profiles", async (req, res) => {
    const { skillRequirements, trainingRequirements, ...jobProfileData } = req.body;
    const parsed = insertJobProfileSchema.safeParse(jobProfileData);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    
    const jobProfile = await storage.createJobProfile(parsed.data);
    
    if (skillRequirements && Array.isArray(skillRequirements)) {
      for (const sr of skillRequirements) {
        await storage.createJobProfileSkillRequirement({
          jobProfileId: jobProfile.id,
          skillId: sr.skillId,
          requiredLevel: sr.requiredLevel,
          isMandatory: sr.isMandatory
        });
      }
    }
    
    if (trainingRequirements && Array.isArray(trainingRequirements)) {
      for (const tr of trainingRequirements) {
        await storage.createJobProfileTrainingRequirement({
          jobProfileId: jobProfile.id,
          trainingId: tr.trainingId,
          isMandatory: tr.isMandatory
        });
      }
    }
    
    res.status(201).json(jobProfile);
  });

  app.patch("/api/job-profiles/:id", async (req, res) => {
    const { skillRequirements, trainingRequirements, ...jobProfileData } = req.body;
    
    const jobProfile = await storage.updateJobProfile(req.params.id, jobProfileData);
    if (!jobProfile) return res.status(404).json({ error: "Tätigkeitsbeschreibung nicht gefunden" });
    
    if (skillRequirements !== undefined) {
      await storage.deleteJobProfileSkillRequirements(req.params.id);
      for (const sr of skillRequirements) {
        await storage.createJobProfileSkillRequirement({
          jobProfileId: req.params.id,
          skillId: sr.skillId,
          requiredLevel: sr.requiredLevel,
          isMandatory: sr.isMandatory
        });
      }
    }
    
    if (trainingRequirements !== undefined) {
      await storage.deleteJobProfileTrainingRequirements(req.params.id);
      for (const tr of trainingRequirements) {
        await storage.createJobProfileTrainingRequirement({
          jobProfileId: req.params.id,
          trainingId: tr.trainingId,
          isMandatory: tr.isMandatory
        });
      }
    }
    
    res.json(jobProfile);
  });

  app.delete("/api/job-profiles/:id", async (req, res) => {
    await storage.deleteJobProfileSkillRequirements(req.params.id);
    await storage.deleteJobProfileTrainingRequirements(req.params.id);
    const deleted = await storage.deleteJobProfile(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Tätigkeitsbeschreibung nicht gefunden" });
    res.status(204).send();
  });

  app.get("/api/cost-centers", async (_req, res) => {
    const costCenters = await storage.getCostCenters();
    res.json(costCenters);
  });

  app.post("/api/cost-centers", async (req, res) => {
    const parsed = insertCostCenterSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    const costCenter = await storage.createCostCenter(parsed.data);
    res.status(201).json(costCenter);
  });

  app.delete("/api/cost-centers/:id", async (req, res) => {
    const deleted = await storage.deleteCostCenter(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Kostenstelle nicht gefunden" });
    res.status(204).send();
  });

  app.get("/api/employees/:id/audit-logs", async (req, res) => {
    const employeeId = req.params.id;
    const auditLogs = await storage.getAuditLogsForEmployee(employeeId);
    res.json(auditLogs);
  });

  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, includeEmployeeContext } = req.body;
      
      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Nachricht ist erforderlich" });
      }

      let contextData = "";
      if (includeEmployeeContext) {
        const employees = await storage.getEmployees();
        const skills = await storage.getSkills();
        const trainings = await storage.getTrainings();
        const jobProfiles = await storage.getJobProfiles();
        
        contextData = "\n\nVerfügbare Daten:\n";
        contextData += `\nMitarbeiter (${employees.length}): ${employees.map(e => `${e.firstName} ${e.lastName}`).join(", ")}`;
        contextData += `\nSkills (${skills.length}): ${skills.map(s => s.name).join(", ")}`;
        contextData += `\nUnterweisungen (${trainings.length}): ${trainings.map(t => t.name).join(", ")}`;
        contextData += `\nTätigkeitsbeschreibungen (${jobProfiles.length}): ${jobProfiles.map(jp => jp.name).join(", ")}`;
      }

      const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
        { role: "system", content: SYSTEM_PROMPT + contextData },
        { role: "user", content: message }
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-5",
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

      const employees = await storage.getEmployees();
      const employeeData = await Promise.all(employees.map(async emp => {
        const skills = await storage.getEmployeeSkills(emp.id);
        const trainings = await storage.getEmployeeTrainings(emp.id);
        const allSkills = await storage.getSkills();
        const allTrainings = await storage.getTrainings();
        
        return {
          name: `${emp.firstName} ${emp.lastName}`,
          personnelNumber: emp.personnelNumber,
          department: emp.department,
          skills: skills.map(es => ({
            name: allSkills.find(s => s.id === es.skillId)?.name,
            level: es.level
          })),
          trainings: trainings.map(et => ({
            name: allTrainings.find(t => t.id === et.trainingId)?.name,
            status: et.status
          }))
        };
      }));

      const analysisPrompt = `Analysiere die folgenden Anforderungen und empfehle passende Mitarbeiter.

Anforderungen:
${requirements}

Verfügbare Mitarbeiter:
${JSON.stringify(employeeData, null, 2)}

Bitte analysiere:
1. Welche Qualifikationen werden für diese Anforderungen benötigt?
2. Welche Mitarbeiter sind am besten geeignet und warum?
3. Gibt es Qualifikationslücken, die geschlossen werden müssen?
4. Welche Unterweisungen müssen ggf. noch durchgeführt werden?

Antworte strukturiert auf Deutsch.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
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

  app.post("/api/ai/match-candidates", async (req, res) => {
    try {
      const { projectId, description } = req.body;
      
      if (!projectId && !description) {
        return res.status(400).json({ error: "projectId oder description ist erforderlich" });
      }

      let projectDescription = description || "";
      let projectTitle = "Projekt";

      if (projectId) {
        const projects = await storage.getOpenProjects();
        const project = projects.find(p => p.id === projectId);
        if (!project) {
          return res.status(404).json({ error: "Projekt nicht gefunden" });
        }
        projectTitle = project.title;
        projectDescription = `${project.title}: ${project.description}${project.requiredSkills ? `\n\nGesuchte Skills: ${project.requiredSkills}` : ""}`;
      }

      if (!projectDescription.trim()) {
        return res.status(400).json({ error: "Projektbeschreibung ist leer" });
      }

      const [employees, allSkills, allTrainings, skillLevels] = await Promise.all([
        storage.getEmployees(),
        storage.getSkills(),
        storage.getTrainings(),
        storage.getAllSkillLevels()
      ]);

      const employeeData = await Promise.all(employees.map(async emp => {
        const [skills, trainings] = await Promise.all([
          storage.getEmployeeSkills(emp.id),
          storage.getEmployeeTrainings(emp.id)
        ]);
        
        return {
          id: emp.id,
          name: `${emp.firstName} ${emp.lastName}`,
          personnelNumber: emp.personnelNumber,
          department: emp.department,
          position: emp.position,
          skills: skills.map(es => {
            const skill = allSkills.find(s => s.id === es.skillId);
            const levelName = skillLevels.find(sl => sl.skillId === es.skillId && sl.level === es.level)?.name;
            return {
              name: skill?.name,
              category: skill?.category,
              level: es.level,
              levelName: levelName || `Level ${es.level}`,
              isVerified: es.isVerified
            };
          }),
          trainings: trainings.filter(et => et.status === "completed").map(et => ({
            name: allTrainings.find(t => t.id === et.trainingId)?.name,
            completedAt: et.completedAt
          }))
        };
      }));

      const matchPrompt = `Du bist ein HR-Experte für Talent-Matching. Analysiere die folgende Projektbeschreibung und finde die 3 besten Kandidaten aus der Mitarbeiterliste.

PROJEKTBESCHREIBUNG:
${projectDescription}

VERFÜGBARE MITARBEITER:
${JSON.stringify(employeeData, null, 2)}

Bitte antworte im folgenden JSON-Format:
{
  "candidates": [
    {
      "employeeId": "id des Mitarbeiters",
      "employeeName": "Name des Mitarbeiters",
      "matchScore": 85,
      "matchingSkills": ["Skill 1", "Skill 2"],
      "missingSkills": ["Fehlender Skill"],
      "reasoning": "Ausführliche Begründung warum dieser Kandidat gut passt"
    }
  ],
  "summary": "Zusammenfassung der Matching-Ergebnisse"
}

Bewerte jeden Kandidaten mit einem Match-Score von 0-100 basierend auf:
- Übereinstimmung der vorhandenen Skills mit den Projektanforderungen
- Skill-Level (höhere Level = bessere Bewertung)
- Verifizierte vs. selbst-eingetragene Skills
- Relevante Unterweisungen
- Fehlende aber wichtige Qualifikationen

Sortiere die Kandidaten nach Match-Score absteigend. Antworte NUR mit dem JSON, keine zusätzlichen Erklärungen.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: "Du bist ein präziser HR-Matching-Algorithmus. Antworte ausschließlich mit validem JSON." },
          { role: "user", content: matchPrompt }
        ],
        max_completion_tokens: 2000,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        return res.status(500).json({ error: "Keine Antwort von der KI erhalten" });
      }

      let matchResult;
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        matchResult = JSON.parse(jsonMatch ? jsonMatch[0] : content);
      } catch (parseError) {
        console.error("JSON Parse Error:", parseError, "Content:", content);
        return res.status(500).json({ error: "KI-Antwort konnte nicht verarbeitet werden" });
      }

      res.json({ 
        projectTitle,
        projectDescription,
        ...matchResult 
      });
    } catch (error: any) {
      console.error("AI Match Candidates Error:", error);
      res.status(500).json({ error: "Fehler beim Kandidaten-Matching: " + (error.message || "Unbekannter Fehler") });
    }
  });

  app.post("/api/ai/match-projects-for-employee", async (req, res) => {
    try {
      const { employeeId } = req.body;
      
      if (!employeeId) {
        return res.status(400).json({ error: "employeeId ist erforderlich" });
      }

      const employee = await storage.getEmployee(employeeId);
      if (!employee) {
        return res.status(404).json({ error: "Mitarbeiter nicht gefunden" });
      }

      const [employeeSkills, employeeTrainings, allSkills, allTrainings, skillLevels, openProjects] = await Promise.all([
        storage.getEmployeeSkills(employeeId),
        storage.getEmployeeTrainings(employeeId),
        storage.getSkills(),
        storage.getTrainings(),
        storage.getAllSkillLevels(),
        storage.getOpenProjects()
      ]);

      const employeeProfile = {
        id: employee.id,
        name: `${employee.firstName} ${employee.lastName}`,
        personnelNumber: employee.personnelNumber,
        department: employee.department,
        position: employee.position,
        skills: employeeSkills.map(es => {
          const skill = allSkills.find(s => s.id === es.skillId);
          const levelName = skillLevels.find(sl => sl.skillId === es.skillId && sl.level === es.level)?.name;
          return {
            name: skill?.name,
            category: skill?.category,
            level: es.level,
            levelName: levelName || `Level ${es.level}`,
            isVerified: es.isVerified
          };
        }),
        trainings: employeeTrainings.filter(et => et.status === "completed").map(et => ({
          name: allTrainings.find(t => t.id === et.trainingId)?.name
        }))
      };
      
      if (openProjects.length === 0) {
        return res.json({
          employeeName: `${employee.firstName} ${employee.lastName}`,
          employeeId: employee.id,
          projects: [],
          summary: "Aktuell sind keine offenen Projekte im Talent-Marktplatz verfügbar."
        });
      }

      const projectsData = openProjects.map(p => ({
        id: p.id,
        title: p.title,
        description: p.description,
        requiredSkills: p.requiredSkills
      }));

      const matchPrompt = `Du bist ein Karriereberater. Analysiere das Profil des Mitarbeiters und finde die am besten passenden Projekte.

MITARBEITER-PROFIL:
${JSON.stringify(employeeProfile, null, 2)}

OFFENE PROJEKTE:
${JSON.stringify(projectsData, null, 2)}

Bitte antworte im folgenden JSON-Format:
{
  "projects": [
    {
      "projectId": "id des Projekts",
      "projectTitle": "Titel des Projekts",
      "matchScore": 85,
      "matchingSkills": ["Skill 1", "Skill 2"],
      "developmentOpportunities": ["Mögliche Lernchance"],
      "reasoning": "Begründung warum dieses Projekt zum Mitarbeiter passt"
    }
  ],
  "summary": "Karriere-Empfehlung für den Mitarbeiter"
}

Bewerte jedes Projekt mit einem Match-Score von 0-100 basierend auf:
- Wie gut die Skills des Mitarbeiters zu den Projektanforderungen passen
- Entwicklungsmöglichkeiten für den Mitarbeiter
- Ob das Projekt zu seiner aktuellen Position/Abteilung passt

Sortiere die Projekte nach Match-Score absteigend. Antworte NUR mit dem JSON, keine zusätzlichen Erklärungen.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: "Du bist ein präziser Karriere-Matching-Algorithmus. Antworte ausschließlich mit validem JSON." },
          { role: "user", content: matchPrompt }
        ],
        max_completion_tokens: 2000,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        return res.status(500).json({ error: "Keine Antwort von der KI erhalten" });
      }

      let matchResult;
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        matchResult = JSON.parse(jsonMatch ? jsonMatch[0] : content);
      } catch (parseError) {
        console.error("JSON Parse Error:", parseError, "Content:", content);
        return res.status(500).json({ error: "KI-Antwort konnte nicht verarbeitet werden" });
      }

      res.json({ 
        employeeName: `${employee.firstName} ${employee.lastName}`,
        employeeId: employee.id,
        ...matchResult 
      });
    } catch (error: any) {
      console.error("AI Match Projects Error:", error);
      res.status(500).json({ error: "Fehler beim Projekt-Matching: " + (error.message || "Unbekannter Fehler") });
    }
  });

  // Einschränkungen (Restrictions) - nur für HR/Manager
  app.get("/api/restrictions", async (_req, res) => {
    const restrictionList = await storage.getRestrictions();
    res.json(restrictionList);
  });

  app.get("/api/restrictions/:id", async (req, res) => {
    const restriction = await storage.getRestriction(req.params.id);
    if (!restriction) return res.status(404).json({ error: "Einschränkung nicht gefunden" });
    res.json(restriction);
  });

  app.post("/api/restrictions", async (req, res) => {
    const parsed = insertRestrictionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    const restriction = await storage.createRestriction(parsed.data);
    res.status(201).json(restriction);
  });

  app.patch("/api/restrictions/:id", async (req, res) => {
    const restriction = await storage.updateRestriction(req.params.id, req.body);
    if (!restriction) return res.status(404).json({ error: "Einschränkung nicht gefunden" });
    res.json(restriction);
  });

  app.delete("/api/restrictions/:id", async (req, res) => {
    const deleted = await storage.deleteRestriction(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Einschränkung nicht gefunden" });
    res.status(204).send();
  });

  // Mitarbeiter-Einschränkungen
  app.get("/api/employees/:employeeId/restrictions", async (req, res) => {
    const restrictions = await storage.getEmployeeRestrictions(req.params.employeeId);
    const allRestrictions = await storage.getRestrictions();
    const enriched = restrictions.map(er => ({
      ...er,
      restrictionName: allRestrictions.find(r => r.id === er.restrictionId)?.name,
      restrictionDescription: allRestrictions.find(r => r.id === er.restrictionId)?.description,
      isCritical: allRestrictions.find(r => r.id === er.restrictionId)?.isCritical,
    }));
    res.json(enriched);
  });

  app.post("/api/employees/:employeeId/restrictions", async (req, res) => {
    const parsed = insertEmployeeRestrictionSchema.safeParse({
      ...req.body,
      employeeId: req.params.employeeId,
    });
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    const restriction = await storage.createEmployeeRestriction(parsed.data);
    res.status(201).json(restriction);
  });

  app.patch("/api/employee-restrictions/:id", async (req, res) => {
    const restriction = await storage.updateEmployeeRestriction(req.params.id, req.body);
    if (!restriction) return res.status(404).json({ error: "Mitarbeiter-Einschränkung nicht gefunden" });
    res.json(restriction);
  });

  app.delete("/api/employee-restrictions/:id", async (req, res) => {
    const deleted = await storage.deleteEmployeeRestriction(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Mitarbeiter-Einschränkung nicht gefunden" });
    res.status(204).send();
  });

  // Risiko-Analyse für Klumpenrisiko bei Schlüsselqualifikationen
  app.get("/api/risk-analysis", async (req, res) => {
    const costCenterId = req.query.costCenterId as string | undefined;
    const analysis = await storage.getRiskAnalysis(costCenterId);
    res.json(analysis);
  });

  // Projekte (Talent-Marktplatz)
  app.get("/api/projects", async (_req, res) => {
    const projects = await storage.getOpenProjects();
    res.json(projects);
  });

  app.post("/api/projects", async (req, res) => {
    const parsed = insertProjectSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    const project = await storage.createProject(parsed.data);
    res.status(201).json(project);
  });

  app.patch("/api/projects/:id", async (req, res) => {
    const project = await storage.updateProject(req.params.id, req.body);
    if (!project) return res.status(404).json({ error: "Projekt nicht gefunden" });
    res.json(project);
  });

  // Benachrichtigungen (Notification Center)
  const CURRENT_USER_ID = "e1"; // Placeholder until auth is implemented

  app.get("/api/notifications", async (_req, res) => {
    const notifications = await storage.getNotifications(CURRENT_USER_ID);
    res.json(notifications);
  });

  app.get("/api/notifications/unread-count", async (_req, res) => {
    const count = await storage.getUnreadNotificationCount(CURRENT_USER_ID);
    res.json(count);
  });

  app.post("/api/notifications", async (req, res) => {
    const parsed = insertNotificationSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    const notification = await storage.createNotification(parsed.data);
    res.status(201).json(notification);
  });

  app.patch("/api/notifications/:id/read", async (req, res) => {
    const notification = await storage.markNotificationAsRead(req.params.id);
    if (!notification) return res.status(404).json({ error: "Benachrichtigung nicht gefunden" });
    res.json(notification);
  });

  app.post("/api/notifications/mark-all-read", async (_req, res) => {
    await storage.markAllNotificationsAsRead(CURRENT_USER_ID);
    res.json({ success: true });
  });

  // Generate expiry notifications (called on "login" or periodically)
  app.post("/api/notifications/generate-warnings", async (_req, res) => {
    const count = await storage.generateExpiryNotifications();
    res.json({ notificationsCreated: count });
  });

  // Seed some sample notifications for demo
  app.post("/api/notifications/seed-demo", async (_req, res) => {
    const demoNotifications = [
      {
        userId: CURRENT_USER_ID,
        type: "warning",
        message: "Ihr Gabelstaplerschein läuft in 7 Tagen ab.",
        link: `/employees/${CURRENT_USER_ID}`,
      },
      {
        userId: CURRENT_USER_ID,
        type: "assignment",
        message: "Neue Unterweisung 'Datenschutz' zugewiesen.",
        link: "/trainings",
      },
      {
        userId: CURRENT_USER_ID,
        type: "success",
        message: "Ihr Skill-Level 'Excel' wurde von HR bestätigt.",
        link: `/employees/${CURRENT_USER_ID}`,
      },
    ];

    for (const notification of demoNotifications) {
      await storage.createNotification(notification);
    }

    res.json({ created: demoNotifications.length });
  });

  // Training Sessions (Schulungstermine)
  app.get("/api/training-sessions", async (_req, res) => {
    const sessions = await storage.getTrainingSessions();
    res.json(sessions);
  });

  app.get("/api/training-sessions/:id", async (req, res) => {
    const session = await storage.getTrainingSession(req.params.id);
    if (!session) return res.status(404).json({ error: "Schulungstermin nicht gefunden" });
    res.json(session);
  });

  app.get("/api/trainings/:trainingId/sessions", async (req, res) => {
    const sessions = await storage.getTrainingSessionsForTraining(req.params.trainingId);
    res.json(sessions);
  });

  app.post("/api/training-sessions", async (req, res) => {
    const parsed = insertTrainingSessionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    const session = await storage.createTrainingSession(parsed.data);
    res.status(201).json(session);
  });

  app.patch("/api/training-sessions/:id", async (req, res) => {
    const session = await storage.updateTrainingSession(req.params.id, req.body);
    if (!session) return res.status(404).json({ error: "Schulungstermin nicht gefunden" });
    res.json(session);
  });

  app.delete("/api/training-sessions/:id", async (req, res) => {
    const deleted = await storage.deleteTrainingSession(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Schulungstermin nicht gefunden" });
    res.status(204).send();
  });

  // Session Participants (Teilnehmer)
  app.get("/api/training-sessions/:sessionId/participants", async (req, res) => {
    const participants = await storage.getSessionParticipants(req.params.sessionId);
    res.json(participants);
  });

  app.get("/api/employees/:employeeId/training-sessions", async (req, res) => {
    const sessions = await storage.getEmployeeSessions(req.params.employeeId);
    res.json(sessions);
  });

  app.post("/api/training-sessions/:sessionId/participants", async (req, res) => {
    const sessionId = req.params.sessionId;
    const parsed = insertSessionParticipantSchema.safeParse({
      ...req.body,
      sessionId,
    });
    if (!parsed.success) return res.status(400).json({ error: parsed.error });
    
    const session = await storage.getTrainingSession(sessionId);
    if (!session) return res.status(404).json({ error: "Schulungstermin nicht gefunden" });
    
    const participants = await storage.getSessionParticipants(sessionId);
    
    const alreadyRegistered = participants.some(p => p.employeeId === parsed.data.employeeId);
    if (alreadyRegistered) {
      return res.status(409).json({ error: "Mitarbeiter ist bereits für diesen Termin angemeldet" });
    }
    
    if (session.maxParticipants && participants.length >= session.maxParticipants) {
      return res.status(422).json({ error: "Maximale Teilnehmerzahl erreicht" });
    }
    
    try {
      const participant = await storage.createSessionParticipant(parsed.data);
      res.status(201).json(participant);
    } catch (error: any) {
      if (error?.isDuplicate) {
        return res.status(409).json({ error: error.message });
      }
      throw error;
    }
  });

  app.patch("/api/session-participants/:id", async (req, res) => {
    const participant = await storage.updateSessionParticipant(req.params.id, req.body);
    if (!participant) return res.status(404).json({ error: "Teilnehmer nicht gefunden" });
    res.json(participant);
  });

  app.delete("/api/session-participants/:id", async (req, res) => {
    const deleted = await storage.deleteSessionParticipant(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Teilnehmer nicht gefunden" });
    res.status(204).send();
  });

  return httpServer;
}
