import { 
  type User, type InsertUser,
  type CostCenter, type InsertCostCenter,
  type Restriction, type InsertRestriction,
  type EmployeeRestriction, type InsertEmployeeRestriction,
  type Skill, type InsertSkill,
  type Training, type InsertTraining,
  type TrainingSession, type InsertTrainingSession,
  type SessionParticipant, type InsertSessionParticipant,
  type Employee, type InsertEmployee,
  type JobProfile, type InsertJobProfile,
  type JobProfileSkillRequirement, type InsertJobProfileSkillRequirement,
  type JobProfileTrainingRequirement, type InsertJobProfileTrainingRequirement,
  type EmployeeJobProfile, type InsertEmployeeJobProfile,
  type EmployeeSkill, type InsertEmployeeSkill,
  type EmployeeTraining, type InsertEmployeeTraining,
  type SkillLevel, type InsertSkillLevel,
  type SkillHistory, type InsertSkillHistory,
  type AuditLog, type InsertAuditLog,
  type Project, type InsertProject,
  type Notification, type InsertNotification,
  type RiskAnalysisResult, type SkillRisk, type SkillRiskEmployee, type SuccessorCandidate,
  users,
  costCenters,
  restrictions,
  employeeRestrictions,
  skills,
  trainings,
  trainingSessions,
  sessionParticipants,
  employees,
  jobProfiles,
  jobProfileSkillRequirements,
  jobProfileTrainingRequirements,
  employeeJobProfiles,
  employeeSkills,
  employeeTrainings,
  skillLevels,
  skillHistory,
  auditLogs,
  projects,
  notifications,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getCostCenters(): Promise<CostCenter[]>;
  getCostCenter(id: string): Promise<CostCenter | undefined>;
  createCostCenter(costCenter: InsertCostCenter): Promise<CostCenter>;
  updateCostCenter(id: string, costCenter: Partial<InsertCostCenter>): Promise<CostCenter | undefined>;
  deleteCostCenter(id: string): Promise<boolean>;

  getSkills(): Promise<Skill[]>;
  getSkill(id: string): Promise<Skill | undefined>;
  createSkill(skill: InsertSkill): Promise<Skill>;
  updateSkill(id: string, skill: Partial<InsertSkill>): Promise<Skill | undefined>;
  deleteSkill(id: string): Promise<boolean>;

  getTrainings(): Promise<Training[]>;
  getTraining(id: string): Promise<Training | undefined>;
  createTraining(training: InsertTraining): Promise<Training>;
  updateTraining(id: string, training: Partial<InsertTraining>): Promise<Training | undefined>;
  deleteTraining(id: string): Promise<boolean>;

  getEmployees(): Promise<Employee[]>;
  getEmployee(id: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee | undefined>;
  deleteEmployee(id: string): Promise<boolean>;

  getJobProfiles(): Promise<JobProfile[]>;
  getJobProfile(id: string): Promise<JobProfile | undefined>;
  createJobProfile(jobProfile: InsertJobProfile): Promise<JobProfile>;
  updateJobProfile(id: string, jobProfile: Partial<InsertJobProfile>): Promise<JobProfile | undefined>;
  deleteJobProfile(id: string): Promise<boolean>;

  getJobProfileSkillRequirements(jobProfileId: string): Promise<JobProfileSkillRequirement[]>;
  createJobProfileSkillRequirement(requirement: InsertJobProfileSkillRequirement): Promise<JobProfileSkillRequirement>;
  deleteJobProfileSkillRequirements(jobProfileId: string): Promise<boolean>;

  getJobProfileTrainingRequirements(jobProfileId: string): Promise<JobProfileTrainingRequirement[]>;
  createJobProfileTrainingRequirement(requirement: InsertJobProfileTrainingRequirement): Promise<JobProfileTrainingRequirement>;
  deleteJobProfileTrainingRequirements(jobProfileId: string): Promise<boolean>;

  getEmployeeJobProfiles(employeeId: string): Promise<EmployeeJobProfile[]>;
  assignJobProfileToEmployee(assignment: InsertEmployeeJobProfile): Promise<EmployeeJobProfile>;
  removeJobProfileFromEmployee(employeeId: string, jobProfileId: string): Promise<boolean>;

  getEmployeeSkills(employeeId: string): Promise<EmployeeSkill[]>;
  createEmployeeSkill(employeeSkill: InsertEmployeeSkill): Promise<EmployeeSkill>;
  updateEmployeeSkill(id: string, employeeSkill: Partial<InsertEmployeeSkill>): Promise<EmployeeSkill | undefined>;
  deleteEmployeeSkill(id: string): Promise<boolean>;

  getEmployeeTrainings(employeeId: string): Promise<EmployeeTraining[]>;
  createEmployeeTraining(employeeTraining: InsertEmployeeTraining): Promise<EmployeeTraining>;
  updateEmployeeTraining(id: string, employeeTraining: Partial<InsertEmployeeTraining>): Promise<EmployeeTraining | undefined>;
  deleteEmployeeTraining(id: string): Promise<boolean>;

  getSkillLevels(skillId: string): Promise<SkillLevel[]>;
  getAllSkillLevels(): Promise<SkillLevel[]>;
  createSkillLevel(skillLevel: InsertSkillLevel): Promise<SkillLevel>;
  updateSkillLevel(id: string, skillLevel: Partial<InsertSkillLevel>): Promise<SkillLevel | undefined>;
  deleteSkillLevel(id: string): Promise<boolean>;
  deleteSkillLevelsForSkill(skillId: string): Promise<boolean>;

  getSkillHistory(employeeId: string): Promise<SkillHistory[]>;
  getSkillHistoryForSkill(employeeId: string, skillId: string): Promise<SkillHistory[]>;
  createSkillHistory(history: InsertSkillHistory): Promise<SkillHistory>;

  getAuditLogs(targetId: string, targetType?: string): Promise<AuditLog[]>;
  getAuditLogsForEmployee(employeeId: string): Promise<AuditLog[]>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;

  getRestrictions(): Promise<Restriction[]>;
  getRestriction(id: string): Promise<Restriction | undefined>;
  createRestriction(restriction: InsertRestriction): Promise<Restriction>;
  updateRestriction(id: string, restriction: Partial<InsertRestriction>): Promise<Restriction | undefined>;
  deleteRestriction(id: string): Promise<boolean>;

  getEmployeeRestrictions(employeeId: string): Promise<EmployeeRestriction[]>;
  createEmployeeRestriction(employeeRestriction: InsertEmployeeRestriction): Promise<EmployeeRestriction>;
  updateEmployeeRestriction(id: string, employeeRestriction: Partial<InsertEmployeeRestriction>): Promise<EmployeeRestriction | undefined>;
  deleteEmployeeRestriction(id: string): Promise<boolean>;

  getRiskAnalysis(costCenterId?: string): Promise<RiskAnalysisResult>;

  createProject(project: InsertProject): Promise<Project>;
  getOpenProjects(): Promise<Project[]>;
  updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined>;

  getNotifications(userId: string): Promise<Notification[]>;
  getUnreadNotificationCount(userId: string): Promise<number>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<Notification | undefined>;
  markAllNotificationsAsRead(userId: string): Promise<boolean>;
  generateExpiryNotifications(): Promise<number>;

  getTrainingSessions(): Promise<TrainingSession[]>;
  getTrainingSession(id: string): Promise<TrainingSession | undefined>;
  getTrainingSessionsForTraining(trainingId: string): Promise<TrainingSession[]>;
  createTrainingSession(session: InsertTrainingSession): Promise<TrainingSession>;
  updateTrainingSession(id: string, session: Partial<InsertTrainingSession>): Promise<TrainingSession | undefined>;
  deleteTrainingSession(id: string): Promise<boolean>;

  getSessionParticipants(sessionId: string): Promise<SessionParticipant[]>;
  getSessionParticipant(id: string): Promise<SessionParticipant | undefined>;
  getEmployeeSessions(employeeId: string): Promise<SessionParticipant[]>;
  createSessionParticipant(participant: InsertSessionParticipant): Promise<SessionParticipant>;
  updateSessionParticipant(id: string, participant: Partial<InsertSessionParticipant>): Promise<SessionParticipant | undefined>;
  deleteSessionParticipant(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async getCostCenters(): Promise<CostCenter[]> {
    return db.select().from(costCenters);
  }

  async getCostCenter(id: string): Promise<CostCenter | undefined> {
    const result = await db.select().from(costCenters).where(eq(costCenters.id, id));
    return result[0];
  }

  async createCostCenter(costCenter: InsertCostCenter): Promise<CostCenter> {
    const result = await db.insert(costCenters).values(costCenter).returning();
    return result[0];
  }

  async updateCostCenter(id: string, costCenter: Partial<InsertCostCenter>): Promise<CostCenter | undefined> {
    const result = await db.update(costCenters).set(costCenter).where(eq(costCenters.id, id)).returning();
    return result[0];
  }

  async deleteCostCenter(id: string): Promise<boolean> {
    const result = await db.delete(costCenters).where(eq(costCenters.id, id)).returning();
    return result.length > 0;
  }

  async getSkills(): Promise<Skill[]> {
    return db.select().from(skills);
  }

  async getSkill(id: string): Promise<Skill | undefined> {
    const result = await db.select().from(skills).where(eq(skills.id, id));
    return result[0];
  }

  async createSkill(skill: InsertSkill): Promise<Skill> {
    const result = await db.insert(skills).values(skill).returning();
    return result[0];
  }

  async updateSkill(id: string, skill: Partial<InsertSkill>): Promise<Skill | undefined> {
    const result = await db.update(skills).set(skill).where(eq(skills.id, id)).returning();
    return result[0];
  }

  async deleteSkill(id: string): Promise<boolean> {
    const result = await db.delete(skills).where(eq(skills.id, id)).returning();
    return result.length > 0;
  }

  async getTrainings(): Promise<Training[]> {
    return db.select().from(trainings);
  }

  async getTraining(id: string): Promise<Training | undefined> {
    const result = await db.select().from(trainings).where(eq(trainings.id, id));
    return result[0];
  }

  async createTraining(training: InsertTraining): Promise<Training> {
    const result = await db.insert(trainings).values(training).returning();
    return result[0];
  }

  async updateTraining(id: string, training: Partial<InsertTraining>): Promise<Training | undefined> {
    const result = await db.update(trainings).set(training).where(eq(trainings.id, id)).returning();
    return result[0];
  }

  async deleteTraining(id: string): Promise<boolean> {
    const result = await db.delete(trainings).where(eq(trainings.id, id)).returning();
    return result.length > 0;
  }

  async getEmployees(): Promise<Employee[]> {
    return db.select().from(employees);
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    const result = await db.select().from(employees).where(eq(employees.id, id));
    return result[0];
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const result = await db.insert(employees).values(employee).returning();
    return result[0];
  }

  async updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee | undefined> {
    const result = await db.update(employees).set(employee).where(eq(employees.id, id)).returning();
    return result[0];
  }

  async deleteEmployee(id: string): Promise<boolean> {
    const result = await db.delete(employees).where(eq(employees.id, id)).returning();
    return result.length > 0;
  }

  async getJobProfiles(): Promise<JobProfile[]> {
    return db.select().from(jobProfiles);
  }

  async getJobProfile(id: string): Promise<JobProfile | undefined> {
    const result = await db.select().from(jobProfiles).where(eq(jobProfiles.id, id));
    return result[0];
  }

  async createJobProfile(jobProfile: InsertJobProfile): Promise<JobProfile> {
    const result = await db.insert(jobProfiles).values(jobProfile).returning();
    return result[0];
  }

  async updateJobProfile(id: string, jobProfile: Partial<InsertJobProfile>): Promise<JobProfile | undefined> {
    const result = await db.update(jobProfiles).set(jobProfile).where(eq(jobProfiles.id, id)).returning();
    return result[0];
  }

  async deleteJobProfile(id: string): Promise<boolean> {
    const result = await db.delete(jobProfiles).where(eq(jobProfiles.id, id)).returning();
    return result.length > 0;
  }

  async getJobProfileSkillRequirements(jobProfileId: string): Promise<JobProfileSkillRequirement[]> {
    return db.select().from(jobProfileSkillRequirements).where(eq(jobProfileSkillRequirements.jobProfileId, jobProfileId));
  }

  async createJobProfileSkillRequirement(requirement: InsertJobProfileSkillRequirement): Promise<JobProfileSkillRequirement> {
    const result = await db.insert(jobProfileSkillRequirements).values(requirement).returning();
    return result[0];
  }

  async deleteJobProfileSkillRequirements(jobProfileId: string): Promise<boolean> {
    const result = await db.delete(jobProfileSkillRequirements).where(eq(jobProfileSkillRequirements.jobProfileId, jobProfileId)).returning();
    return result.length > 0;
  }

  async getJobProfileTrainingRequirements(jobProfileId: string): Promise<JobProfileTrainingRequirement[]> {
    return db.select().from(jobProfileTrainingRequirements).where(eq(jobProfileTrainingRequirements.jobProfileId, jobProfileId));
  }

  async createJobProfileTrainingRequirement(requirement: InsertJobProfileTrainingRequirement): Promise<JobProfileTrainingRequirement> {
    const result = await db.insert(jobProfileTrainingRequirements).values(requirement).returning();
    return result[0];
  }

  async deleteJobProfileTrainingRequirements(jobProfileId: string): Promise<boolean> {
    const result = await db.delete(jobProfileTrainingRequirements).where(eq(jobProfileTrainingRequirements.jobProfileId, jobProfileId)).returning();
    return result.length > 0;
  }

  async getEmployeeJobProfiles(employeeId: string): Promise<EmployeeJobProfile[]> {
    return db.select().from(employeeJobProfiles).where(eq(employeeJobProfiles.employeeId, employeeId));
  }

  async assignJobProfileToEmployee(assignment: InsertEmployeeJobProfile): Promise<EmployeeJobProfile> {
    const result = await db.insert(employeeJobProfiles).values(assignment).returning();
    return result[0];
  }

  async removeJobProfileFromEmployee(employeeId: string, jobProfileId: string): Promise<boolean> {
    const result = await db.delete(employeeJobProfiles)
      .where(and(eq(employeeJobProfiles.employeeId, employeeId), eq(employeeJobProfiles.jobProfileId, jobProfileId)))
      .returning();
    return result.length > 0;
  }

  async getEmployeeSkills(employeeId: string): Promise<EmployeeSkill[]> {
    return db.select().from(employeeSkills).where(eq(employeeSkills.employeeId, employeeId));
  }

  async createEmployeeSkill(employeeSkill: InsertEmployeeSkill): Promise<EmployeeSkill> {
    const result = await db.insert(employeeSkills).values(employeeSkill).returning();
    return result[0];
  }

  async updateEmployeeSkill(id: string, employeeSkill: Partial<InsertEmployeeSkill>): Promise<EmployeeSkill | undefined> {
    const result = await db.update(employeeSkills).set(employeeSkill).where(eq(employeeSkills.id, id)).returning();
    return result[0];
  }

  async deleteEmployeeSkill(id: string): Promise<boolean> {
    const result = await db.delete(employeeSkills).where(eq(employeeSkills.id, id)).returning();
    return result.length > 0;
  }

  async getEmployeeTrainings(employeeId: string): Promise<EmployeeTraining[]> {
    return db.select().from(employeeTrainings).where(eq(employeeTrainings.employeeId, employeeId));
  }

  async createEmployeeTraining(employeeTraining: InsertEmployeeTraining): Promise<EmployeeTraining> {
    const result = await db.insert(employeeTrainings).values(employeeTraining).returning();
    return result[0];
  }

  async updateEmployeeTraining(id: string, employeeTraining: Partial<InsertEmployeeTraining>): Promise<EmployeeTraining | undefined> {
    const result = await db.update(employeeTrainings).set(employeeTraining).where(eq(employeeTrainings.id, id)).returning();
    return result[0];
  }

  async deleteEmployeeTraining(id: string): Promise<boolean> {
    const result = await db.delete(employeeTrainings).where(eq(employeeTrainings.id, id)).returning();
    return result.length > 0;
  }

  async getSkillLevels(skillId: string): Promise<SkillLevel[]> {
    return db.select().from(skillLevels).where(eq(skillLevels.skillId, skillId));
  }

  async getAllSkillLevels(): Promise<SkillLevel[]> {
    return db.select().from(skillLevels);
  }

  async createSkillLevel(skillLevel: InsertSkillLevel): Promise<SkillLevel> {
    const result = await db.insert(skillLevels).values(skillLevel).returning();
    return result[0];
  }

  async updateSkillLevel(id: string, skillLevel: Partial<InsertSkillLevel>): Promise<SkillLevel | undefined> {
    const result = await db.update(skillLevels).set(skillLevel).where(eq(skillLevels.id, id)).returning();
    return result[0];
  }

  async deleteSkillLevel(id: string): Promise<boolean> {
    const result = await db.delete(skillLevels).where(eq(skillLevels.id, id)).returning();
    return result.length > 0;
  }

  async deleteSkillLevelsForSkill(skillId: string): Promise<boolean> {
    const result = await db.delete(skillLevels).where(eq(skillLevels.skillId, skillId)).returning();
    return result.length > 0;
  }

  async getSkillHistory(employeeId: string): Promise<SkillHistory[]> {
    return db.select().from(skillHistory)
      .where(eq(skillHistory.employeeId, employeeId))
      .orderBy(desc(skillHistory.changedAt));
  }

  async getSkillHistoryForSkill(employeeId: string, skillId: string): Promise<SkillHistory[]> {
    return db.select().from(skillHistory)
      .where(and(eq(skillHistory.employeeId, employeeId), eq(skillHistory.skillId, skillId)))
      .orderBy(desc(skillHistory.changedAt));
  }

  async createSkillHistory(history: InsertSkillHistory): Promise<SkillHistory> {
    const result = await db.insert(skillHistory).values(history).returning();
    return result[0];
  }

  async getAuditLogs(targetId: string, targetType?: string): Promise<AuditLog[]> {
    if (targetType) {
      return db.select().from(auditLogs)
        .where(and(eq(auditLogs.targetId, targetId), eq(auditLogs.targetType, targetType)))
        .orderBy(desc(auditLogs.timestamp));
    }
    return db.select().from(auditLogs)
      .where(eq(auditLogs.targetId, targetId))
      .orderBy(desc(auditLogs.timestamp));
  }

  async getAuditLogsForEmployee(employeeId: string): Promise<AuditLog[]> {
    return db.select().from(auditLogs)
      .where(eq(auditLogs.targetId, employeeId))
      .orderBy(desc(auditLogs.timestamp));
  }

  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const result = await db.insert(auditLogs).values(log).returning();
    return result[0];
  }

  async getRestrictions(): Promise<Restriction[]> {
    return db.select().from(restrictions);
  }

  async getRestriction(id: string): Promise<Restriction | undefined> {
    const result = await db.select().from(restrictions).where(eq(restrictions.id, id));
    return result[0];
  }

  async createRestriction(restriction: InsertRestriction): Promise<Restriction> {
    const result = await db.insert(restrictions).values(restriction).returning();
    return result[0];
  }

  async updateRestriction(id: string, restriction: Partial<InsertRestriction>): Promise<Restriction | undefined> {
    const result = await db.update(restrictions).set(restriction).where(eq(restrictions.id, id)).returning();
    return result[0];
  }

  async deleteRestriction(id: string): Promise<boolean> {
    const result = await db.delete(restrictions).where(eq(restrictions.id, id)).returning();
    return result.length > 0;
  }

  async getEmployeeRestrictions(employeeId: string): Promise<EmployeeRestriction[]> {
    return db.select().from(employeeRestrictions).where(eq(employeeRestrictions.employeeId, employeeId));
  }

  async createEmployeeRestriction(employeeRestriction: InsertEmployeeRestriction): Promise<EmployeeRestriction> {
    const result = await db.insert(employeeRestrictions).values(employeeRestriction).returning();
    return result[0];
  }

  async updateEmployeeRestriction(id: string, employeeRestriction: Partial<InsertEmployeeRestriction>): Promise<EmployeeRestriction | undefined> {
    const result = await db.update(employeeRestrictions).set(employeeRestriction).where(eq(employeeRestrictions.id, id)).returning();
    return result[0];
  }

  async deleteEmployeeRestriction(id: string): Promise<boolean> {
    const result = await db.delete(employeeRestrictions).where(eq(employeeRestrictions.id, id)).returning();
    return result.length > 0;
  }

  async getRiskAnalysis(costCenterId?: string): Promise<RiskAnalysisResult> {
    const allEmployees = await db.select().from(employees).where(eq(employees.isActive, true));
    const allSkills = await db.select().from(skills).where(eq(skills.isActive, true));
    const allCostCenters = await db.select().from(costCenters);
    const allEmployeeSkills = await db.select().from(employeeSkills);

    const filteredEmployees = costCenterId 
      ? allEmployees.filter(e => e.costCenterId === costCenterId)
      : allEmployees;

    const relevantCostCenterIds = costCenterId 
      ? [costCenterId]
      : [...new Set(allEmployees.filter(e => e.costCenterId).map(e => e.costCenterId!))];

    const risks: SkillRisk[] = [];
    const MASTERY_THRESHOLD = 3;

    for (const ccId of relevantCostCenterIds) {
      const costCenter = allCostCenters.find(cc => cc.id === ccId);
      if (!costCenter) continue;

      const employeesInCC = filteredEmployees.filter(e => e.costCenterId === ccId);
      const employeeIdsInCC = new Set(employeesInCC.map(e => e.id));

      for (const skill of allSkills) {
        const skillHolders = allEmployeeSkills.filter(es => 
          employeeIdsInCC.has(es.employeeId) && 
          es.skillId === skill.id && 
          es.level >= MASTERY_THRESHOLD
        );

        if (skillHolders.length < 2) {
          const currentHolders: SkillRiskEmployee[] = skillHolders.map(sh => {
            const emp = employeesInCC.find(e => e.id === sh.employeeId)!;
            return {
              id: emp.id,
              firstName: emp.firstName,
              lastName: emp.lastName,
              personnelNumber: emp.personnelNumber,
              level: sh.level,
              isVerified: sh.isVerified
            };
          });

          const successorCandidates: SuccessorCandidate[] = allEmployeeSkills
            .filter(es => 
              employeeIdsInCC.has(es.employeeId) && 
              es.skillId === skill.id && 
              es.level >= 2 && 
              es.level < MASTERY_THRESHOLD &&
              !skillHolders.some(sh => sh.employeeId === es.employeeId)
            )
            .map(es => {
              const emp = employeesInCC.find(e => e.id === es.employeeId)!;
              return {
                id: emp.id,
                firstName: emp.firstName,
                lastName: emp.lastName,
                personnelNumber: emp.personnelNumber,
                currentLevel: es.level,
                gapToMastery: MASTERY_THRESHOLD - es.level
              };
            });

          const riskLevel = skillHolders.length === 0 ? "critical" : skillHolders.length === 1 ? "warning" : "safe";
          
          let recommendation = "";
          if (skillHolders.length === 0) {
            recommendation = `Kritisch: Kein Mitarbeiter in ${costCenter.name} beherrscht "${skill.name}" auf Expertenniveau.`;
          } else if (skillHolders.length === 1) {
            recommendation = `Achtung: In ${costCenter.name} hängt der Skill "${skill.name}" nur an ${currentHolders[0].firstName} ${currentHolders[0].lastName}!`;
          }

          if (successorCandidates.length > 0) {
            recommendation += ` ${successorCandidates.length} potenzielle Nachfolger gefunden.`;
          } else if (skillHolders.length < 2) {
            recommendation += " Keine Nachfolger mit Grundkenntnissen vorhanden.";
          }

          if (riskLevel !== "safe") {
            risks.push({
              skillId: skill.id,
              skillName: skill.name,
              skillCategory: skill.category,
              costCenterId: ccId,
              costCenterName: costCenter.name,
              currentHolders,
              holderCount: skillHolders.length,
              riskLevel,
              successorCandidates,
              recommendation
            });
          }
        }
      }
    }

    risks.sort((a, b) => {
      if (a.riskLevel === "critical" && b.riskLevel !== "critical") return -1;
      if (b.riskLevel === "critical" && a.riskLevel !== "critical") return 1;
      return a.costCenterName.localeCompare(b.costCenterName);
    });

    return {
      totalRisks: risks.length,
      criticalRisks: risks.filter(r => r.riskLevel === "critical").length,
      warningRisks: risks.filter(r => r.riskLevel === "warning").length,
      risks
    };
  }

  async createProject(project: InsertProject): Promise<Project> {
    const result = await db.insert(projects).values(project).returning();
    return result[0];
  }

  async getOpenProjects(): Promise<Project[]> {
    return db.select().from(projects).where(eq(projects.status, "open"));
  }

  async updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined> {
    const result = await db.update(projects).set(project).where(eq(projects.id, id)).returning();
    return result[0];
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db.select().from(notifications).where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return result.length;
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(notification).returning();
    return result[0];
  }

  async markNotificationAsRead(id: string): Promise<Notification | undefined> {
    const result = await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id)).returning();
    return result[0];
  }

  async markAllNotificationsAsRead(userId: string): Promise<boolean> {
    await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
    return true;
  }

  async generateExpiryNotifications(): Promise<number> {
    const allEmployees = await this.getEmployees();
    const allTrainings = await this.getTrainings();
    const allEmployeeTrainings = await Promise.all(allEmployees.map(e => this.getEmployeeTrainings(e.id)));
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    let notificationsCreated = 0;

    for (let i = 0; i < allEmployees.length; i++) {
      const employee = allEmployees[i];
      const employeeTrainings = allEmployeeTrainings[i];

      for (const et of employeeTrainings) {
        if (et.expiryDate) {
          const expiryDate = new Date(et.expiryDate);
          if (expiryDate > now && expiryDate <= sevenDaysFromNow) {
            const training = allTrainings.find(t => t.id === et.trainingId);
            if (training) {
              const daysLeft = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              await this.createNotification({
                userId: employee.id,
                type: "warning",
                message: `Ihre Unterweisung "${training.name}" läuft in ${daysLeft} Tagen ab.`,
                link: `/employees/${employee.id}`,
              });
              notificationsCreated++;
            }
          }
        }
      }
    }

    return notificationsCreated;
  }

  async getTrainingSessions(): Promise<TrainingSession[]> {
    return db.select().from(trainingSessions).orderBy(desc(trainingSessions.scheduledDate));
  }

  async getTrainingSession(id: string): Promise<TrainingSession | undefined> {
    const result = await db.select().from(trainingSessions).where(eq(trainingSessions.id, id));
    return result[0];
  }

  async getTrainingSessionsForTraining(trainingId: string): Promise<TrainingSession[]> {
    return db.select().from(trainingSessions).where(eq(trainingSessions.trainingId, trainingId)).orderBy(desc(trainingSessions.scheduledDate));
  }

  async createTrainingSession(session: InsertTrainingSession): Promise<TrainingSession> {
    const result = await db.insert(trainingSessions).values(session).returning();
    return result[0];
  }

  async updateTrainingSession(id: string, session: Partial<InsertTrainingSession>): Promise<TrainingSession | undefined> {
    const result = await db.update(trainingSessions).set(session).where(eq(trainingSessions.id, id)).returning();
    return result[0];
  }

  async deleteTrainingSession(id: string): Promise<boolean> {
    await db.delete(sessionParticipants).where(eq(sessionParticipants.sessionId, id));
    const result = await db.delete(trainingSessions).where(eq(trainingSessions.id, id)).returning();
    return result.length > 0;
  }

  async getSessionParticipants(sessionId: string): Promise<SessionParticipant[]> {
    return db.select().from(sessionParticipants).where(eq(sessionParticipants.sessionId, sessionId));
  }

  async getSessionParticipant(id: string): Promise<SessionParticipant | undefined> {
    const result = await db.select().from(sessionParticipants).where(eq(sessionParticipants.id, id));
    return result[0];
  }

  async getEmployeeSessions(employeeId: string): Promise<SessionParticipant[]> {
    return db.select().from(sessionParticipants).where(eq(sessionParticipants.employeeId, employeeId));
  }

  async createSessionParticipant(participant: InsertSessionParticipant): Promise<SessionParticipant> {
    try {
      const result = await db.insert(sessionParticipants).values(participant).returning();
      return result[0];
    } catch (error: any) {
      if (error?.code === '23505' || error?.message?.includes('duplicate key') || error?.message?.includes('unique constraint')) {
        const duplicateError = new Error("Mitarbeiter ist bereits für diesen Termin angemeldet");
        (duplicateError as any).isDuplicate = true;
        throw duplicateError;
      }
      throw error;
    }
  }

  async updateSessionParticipant(id: string, participant: Partial<InsertSessionParticipant>): Promise<SessionParticipant | undefined> {
    const result = await db.update(sessionParticipants).set(participant).where(eq(sessionParticipants.id, id)).returning();
    return result[0];
  }

  async deleteSessionParticipant(id: string): Promise<boolean> {
    const result = await db.delete(sessionParticipants).where(eq(sessionParticipants.id, id)).returning();
    return result.length > 0;
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private costCenters: Map<string, CostCenter>;
  private restrictionRecords: Map<string, Restriction>;
  private employeeRestrictionRecords: Map<string, EmployeeRestriction>;
  private skills: Map<string, Skill>;
  private trainings: Map<string, Training>;
  private employees: Map<string, Employee>;
  private jobProfiles: Map<string, JobProfile>;
  private jobProfileSkillRequirements: Map<string, JobProfileSkillRequirement>;
  private jobProfileTrainingRequirements: Map<string, JobProfileTrainingRequirement>;
  private employeeJobProfiles: Map<string, EmployeeJobProfile>;
  private employeeSkills: Map<string, EmployeeSkill>;
  private employeeTrainings: Map<string, EmployeeTraining>;
  private skillLevels: Map<string, SkillLevel>;
  private skillHistoryRecords: Map<string, SkillHistory>;
  private auditLogRecords: Map<string, AuditLog>;
  private projectRecords: Map<string, Project>;
  private notificationRecords: Map<string, Notification>;

  constructor() {
    this.users = new Map();
    this.costCenters = new Map();
    this.restrictionRecords = new Map();
    this.employeeRestrictionRecords = new Map();
    this.skills = new Map();
    this.trainings = new Map();
    this.employees = new Map();
    this.jobProfiles = new Map();
    this.jobProfileSkillRequirements = new Map();
    this.jobProfileTrainingRequirements = new Map();
    this.employeeJobProfiles = new Map();
    this.employeeSkills = new Map();
    this.employeeTrainings = new Map();
    this.skillLevels = new Map();
    this.skillHistoryRecords = new Map();
    this.auditLogRecords = new Map();
    this.projectRecords = new Map();
    this.notificationRecords = new Map();
    
    this.seedData();
  }

  private seedData() {
    // Hierarchische Kostenstellen
    const costCentersData: CostCenter[] = [
      { id: "cc1", name: "Logistik", code: "LOG", parentId: null },
      { id: "cc2", name: "Produktion", code: "PROD", parentId: null },
      { id: "cc3", name: "Verwaltung", code: "VW", parentId: null },
      { id: "cc4", name: "Qualitätssicherung", code: "QS", parentId: null },
      { id: "cc1a", name: "Lager Nord", code: "LOG-N", parentId: "cc1" },
      { id: "cc1b", name: "Lager Süd", code: "LOG-S", parentId: "cc1" },
      { id: "cc1c", name: "Versand", code: "LOG-V", parentId: "cc1" },
      { id: "cc2a", name: "Fertigung Halle 1", code: "PROD-H1", parentId: "cc2" },
      { id: "cc2b", name: "Fertigung Halle 2", code: "PROD-H2", parentId: "cc2" },
      { id: "cc2c", name: "Schweißerei", code: "PROD-SW", parentId: "cc2" },
      { id: "cc2d", name: "Montage", code: "PROD-MO", parentId: "cc2" },
    ];
    costCentersData.forEach(cc => this.costCenters.set(cc.id, cc));

    // Einschränkungen (HR/Arbeitssicherheit)
    const restrictionsData: Restriction[] = [
      { id: "r1", name: "Höhenangst", description: "Keine Arbeiten in Höhen über 2m zulässig", isCritical: true, isActive: true },
      { id: "r2", name: "Schwerhörigkeit", description: "Eingeschränkte Kommunikation in lauter Umgebung", isCritical: false, isActive: true },
      { id: "r3", name: "Rückenleiden", description: "Keine schweren Lasten über 15kg", isCritical: false, isActive: true },
      { id: "r4", name: "Farbfehlsichtigkeit", description: "Kann bestimmte Farben nicht unterscheiden", isCritical: false, isActive: true },
      { id: "r5", name: "Herzschrittmacher", description: "Kein Zugang zu Bereichen mit starken Magnetfeldern", isCritical: true, isActive: true },
      { id: "r6", name: "Führerscheinentzug", description: "Temporärer Verlust der Fahrerlaubnis", isCritical: true, isActive: true },
      { id: "r7", name: "Schweißblitz-Empfindlichkeit", description: "Darf nicht in der Nähe von Schweißarbeiten sein", isCritical: false, isActive: true },
      { id: "r8", name: "Atemwegserkrankung", description: "Kein Arbeiten mit Stäuben oder Gasen", isCritical: true, isActive: true },
    ];
    restrictionsData.forEach(r => this.restrictionRecords.set(r.id, r));

    // Beispiel Mitarbeiter-Einschränkungen
    const employeeRestrictionsData: EmployeeRestriction[] = [
      { id: "er1", employeeId: "e15", restrictionId: "r1", validFrom: "2024-01-15", validUntil: null, comment: "Ärztliche Bescheinigung", addedBy: "HR-Admin", addedAt: new Date("2024-01-15") },
      { id: "er2", employeeId: "e3", restrictionId: "r3", validFrom: "2024-06-01", validUntil: "2025-06-01", comment: "Temporär nach Bandscheibenvorfall", addedBy: "Betriebsarzt", addedAt: new Date("2024-06-01") },
      { id: "er3", employeeId: "e9", restrictionId: "r6", validFrom: "2024-10-01", validUntil: "2025-04-01", comment: "Führerscheinentzug - 6 Monate", addedBy: "HR-Admin", addedAt: new Date("2024-10-01") },
    ];
    employeeRestrictionsData.forEach(er => this.employeeRestrictionRecords.set(er.id, er));

    // Erweiterte Skills (mit blockedByRestrictionId für Konflikt-Logik)
    const skillsData: Skill[] = [
      { id: "s1", name: "Gabelstapler-Bedienung", category: "Logistik", description: "Bedienung von Flurförderzeugen", maxLevel: 5, isActive: true, blockedByRestrictionId: null },
      { id: "s2", name: "Erste Hilfe", category: "Sicherheit", description: "Grundlagen der Ersten Hilfe", maxLevel: 3, isActive: true, blockedByRestrictionId: null },
      { id: "s3", name: "Gefahrstoffe", category: "Sicherheit", description: "Umgang mit Gefahrstoffen", maxLevel: 4, isActive: true, blockedByRestrictionId: "r8" },
      { id: "s4", name: "Qualitätskontrolle", category: "Produktion", description: "Durchführung von Qualitätsprüfungen", maxLevel: 5, isActive: true, blockedByRestrictionId: "r4" },
      { id: "s5", name: "Schweißen WIG", category: "Produktion", description: "WIG-Schweißverfahren", maxLevel: 5, isActive: true, blockedByRestrictionId: "r7" },
      { id: "s6", name: "Lagerverwaltung", category: "Logistik", description: "Bestandsführung und Lagermanagement", maxLevel: 5, isActive: true, blockedByRestrictionId: null },
      { id: "s7", name: "Maschinenbedienung CNC", category: "Produktion", description: "Bedienung von CNC-Maschinen", maxLevel: 5, isActive: true, blockedByRestrictionId: null },
      { id: "s8", name: "SAP-Bedienung", category: "IT", description: "Arbeit mit SAP ERP-System", maxLevel: 3, isActive: true, blockedByRestrictionId: null },
      { id: "s9", name: "Fahrzeugführung LKW", category: "Logistik", description: "Führen von LKW über 7,5t", maxLevel: 5, isActive: true, blockedByRestrictionId: "r6" },
      { id: "s10", name: "Ladungssicherung", category: "Logistik", description: "Fachgerechte Ladungssicherung", maxLevel: 4, isActive: true, blockedByRestrictionId: "r3" },
      { id: "s11", name: "Schweißen MAG", category: "Produktion", description: "MAG-Schweißverfahren", maxLevel: 5, isActive: true, blockedByRestrictionId: "r7" },
      { id: "s12", name: "Kranführung", category: "Logistik", description: "Bedienung von Hallenkränen", maxLevel: 4, isActive: true, blockedByRestrictionId: "r1" },
      { id: "s13", name: "Montage Elektrik", category: "Produktion", description: "Elektrische Montagearbeiten", maxLevel: 4, isActive: true, blockedByRestrictionId: "r5" },
      { id: "s14", name: "Montage Mechanik", category: "Produktion", description: "Mechanische Montagearbeiten", maxLevel: 4, isActive: true, blockedByRestrictionId: "r3" },
      { id: "s15", name: "Prüfmittelhandhabung", category: "Qualität", description: "Umgang mit Messmitteln", maxLevel: 3, isActive: true, blockedByRestrictionId: null },
      { id: "s16", name: "Dokumentation", category: "Verwaltung", description: "Technische Dokumentation", maxLevel: 3, isActive: true, blockedByRestrictionId: null },
      { id: "s17", name: "Teamleitung", category: "Führung", description: "Führung kleiner Teams", maxLevel: 3, isActive: true, blockedByRestrictionId: null },
      { id: "s18", name: "Schichtplanung", category: "Führung", description: "Erstellung von Schichtplänen", maxLevel: 3, isActive: true, blockedByRestrictionId: null },
    ];
    skillsData.forEach(s => this.skills.set(s.id, s));

    // Skill-Level Definitionen (benutzerdefinierte Namen pro Level)
    const defaultLevelNames5 = ["Anfänger", "Grundkenntnisse", "Fortgeschritten", "Erfahren", "Experte"];
    const defaultLevelNames4 = ["Einsteiger", "Basis", "Fortgeschritten", "Profi"];
    const defaultLevelNames3 = ["Grundlagen", "Anwendung", "Meister"];
    
    let levelId = 1;
    skillsData.forEach(skill => {
      const levelNames = skill.maxLevel === 5 ? defaultLevelNames5 : 
                         skill.maxLevel === 4 ? defaultLevelNames4 : defaultLevelNames3;
      for (let i = 1; i <= skill.maxLevel; i++) {
        const skillLevel: SkillLevel = {
          id: `sl${levelId++}`,
          skillId: skill.id,
          level: i,
          name: levelNames[i - 1],
          description: null,
        };
        this.skillLevels.set(skillLevel.id, skillLevel);
      }
    });

    // Erweiterte Unterweisungen
    const trainingsData: Training[] = [
      { id: "t1", name: "Gabelstapler-Schulung", category: "Sicherheit", description: "Jährliche Gabelstaplerschulung nach DGUV", validityMonths: 12, isActive: true },
      { id: "t2", name: "Erste-Hilfe-Kurs", category: "Sicherheit", description: "Erste-Hilfe-Grundausbildung", validityMonths: 24, isActive: true },
      { id: "t3", name: "Brandschutz-Unterweisung", category: "Sicherheit", description: "Jährliche Brandschutzunterweisung", validityMonths: 12, isActive: true },
      { id: "t4", name: "Gefahrstoff-Unterweisung", category: "Sicherheit", description: "Umgang mit Gefahrstoffen", validityMonths: 12, isActive: true },
      { id: "t5", name: "Arbeitssicherheit Allgemein", category: "Sicherheit", description: "Allgemeine Sicherheitsunterweisung", validityMonths: 12, isActive: true },
      { id: "t6", name: "DSGVO-Schulung", category: "Compliance", description: "Datenschutz-Grundverordnung", validityMonths: 24, isActive: true },
      { id: "t7", name: "Ladungssicherung", category: "Logistik", description: "VDI 2700 Ladungssicherung", validityMonths: 24, isActive: true },
      { id: "t8", name: "Gefahrgut-Transport ADR", category: "Logistik", description: "ADR-Schulung für Gefahrguttransport", validityMonths: 60, isActive: true },
      { id: "t9", name: "Kranführer-Schulung", category: "Sicherheit", description: "Ausbildung zum Kranführer", validityMonths: 12, isActive: true },
      { id: "t10", name: "Elektrofachkraft UVV", category: "Sicherheit", description: "Unterweisung Elektrofachkräfte", validityMonths: 12, isActive: true },
      { id: "t11", name: "Arbeiten in der Höhe", category: "Sicherheit", description: "PSA gegen Absturz", validityMonths: 12, isActive: true },
      { id: "t12", name: "Schweißer-Prüfung", category: "Produktion", description: "Schweißerprüfung nach DIN EN ISO 9606", validityMonths: 24, isActive: true },
      { id: "t13", name: "Qualitätsmanagement", category: "Qualität", description: "QM-Grundlagen ISO 9001", validityMonths: 36, isActive: true },
      { id: "t14", name: "5S-Schulung", category: "Produktion", description: "5S-Methodik am Arbeitsplatz", validityMonths: 24, isActive: true },
      { id: "t15", name: "Umweltschutz-Unterweisung", category: "Compliance", description: "Umweltschutz am Arbeitsplatz", validityMonths: 12, isActive: true },
    ];
    trainingsData.forEach(t => this.trainings.set(t.id, t));

    // Erweiterte Tätigkeitsbeschreibungen
    const jobProfilesData: JobProfile[] = [
      { id: "jp1", name: "Lagerist", description: "Wareneingang, Lagerung und Kommissionierung", externalSystemId: "SAP-JP001", isActive: true },
      { id: "jp2", name: "Produktionsmitarbeiter", description: "Mitarbeiter in der Fertigung", externalSystemId: "SAP-JP002", isActive: true },
      { id: "jp3", name: "LKW-Fahrer", description: "Transport und Auslieferung", externalSystemId: "SAP-JP003", isActive: true },
      { id: "jp4", name: "Schweißer", description: "Schweißarbeiten WIG/MAG", externalSystemId: "SAP-JP004", isActive: true },
      { id: "jp5", name: "Schichtführer Produktion", description: "Führung einer Produktionsschicht", externalSystemId: "SAP-JP005", isActive: true },
      { id: "jp6", name: "Qualitätsprüfer", description: "Durchführung von Qualitätsprüfungen", externalSystemId: "SAP-JP006", isActive: true },
      { id: "jp7", name: "Elektriker Produktion", description: "Elektrische Instandhaltung", externalSystemId: "SAP-JP007", isActive: true },
      { id: "jp8", name: "Monteur", description: "Montagearbeiten in der Produktion", externalSystemId: "SAP-JP008", isActive: true },
      { id: "jp9", name: "Teamleiter Lager", description: "Führung des Lagerteams", externalSystemId: "SAP-JP009", isActive: true },
      { id: "jp10", name: "Kranführer", description: "Bedienung von Hallenkränen", externalSystemId: "SAP-JP010", isActive: true },
    ];
    jobProfilesData.forEach(jp => this.jobProfiles.set(jp.id, jp));

    // Skill-Anforderungen für Tätigkeitsbeschreibungen
    const jpSkillReqs: JobProfileSkillRequirement[] = [
      // Lagerist
      { id: "jpsr1", jobProfileId: "jp1", skillId: "s1", requiredLevel: 3, isMandatory: true },
      { id: "jpsr2", jobProfileId: "jp1", skillId: "s6", requiredLevel: 2, isMandatory: true },
      { id: "jpsr3", jobProfileId: "jp1", skillId: "s8", requiredLevel: 1, isMandatory: false },
      // Produktionsmitarbeiter
      { id: "jpsr4", jobProfileId: "jp2", skillId: "s4", requiredLevel: 2, isMandatory: true },
      { id: "jpsr5", jobProfileId: "jp2", skillId: "s7", requiredLevel: 3, isMandatory: true },
      // LKW-Fahrer
      { id: "jpsr6", jobProfileId: "jp3", skillId: "s9", requiredLevel: 4, isMandatory: true },
      { id: "jpsr7", jobProfileId: "jp3", skillId: "s10", requiredLevel: 3, isMandatory: true },
      // Schweißer
      { id: "jpsr8", jobProfileId: "jp4", skillId: "s5", requiredLevel: 3, isMandatory: true },
      { id: "jpsr9", jobProfileId: "jp4", skillId: "s11", requiredLevel: 3, isMandatory: true },
      // Schichtführer
      { id: "jpsr10", jobProfileId: "jp5", skillId: "s17", requiredLevel: 2, isMandatory: true },
      { id: "jpsr11", jobProfileId: "jp5", skillId: "s18", requiredLevel: 2, isMandatory: true },
      { id: "jpsr12", jobProfileId: "jp5", skillId: "s7", requiredLevel: 3, isMandatory: true },
      // Qualitätsprüfer
      { id: "jpsr13", jobProfileId: "jp6", skillId: "s4", requiredLevel: 4, isMandatory: true },
      { id: "jpsr14", jobProfileId: "jp6", skillId: "s15", requiredLevel: 3, isMandatory: true },
      { id: "jpsr15", jobProfileId: "jp6", skillId: "s16", requiredLevel: 2, isMandatory: true },
      // Elektriker
      { id: "jpsr16", jobProfileId: "jp7", skillId: "s13", requiredLevel: 4, isMandatory: true },
      // Monteur
      { id: "jpsr17", jobProfileId: "jp8", skillId: "s14", requiredLevel: 3, isMandatory: true },
      { id: "jpsr18", jobProfileId: "jp8", skillId: "s4", requiredLevel: 2, isMandatory: false },
      // Teamleiter Lager
      { id: "jpsr19", jobProfileId: "jp9", skillId: "s17", requiredLevel: 2, isMandatory: true },
      { id: "jpsr20", jobProfileId: "jp9", skillId: "s6", requiredLevel: 4, isMandatory: true },
      { id: "jpsr21", jobProfileId: "jp9", skillId: "s1", requiredLevel: 3, isMandatory: true },
      // Kranführer
      { id: "jpsr22", jobProfileId: "jp10", skillId: "s12", requiredLevel: 3, isMandatory: true },
    ];
    jpSkillReqs.forEach(r => this.jobProfileSkillRequirements.set(r.id, r));

    // Unterweisungs-Anforderungen für Tätigkeitsbeschreibungen
    const jpTrainingReqs: JobProfileTrainingRequirement[] = [
      // Lagerist
      { id: "jptr1", jobProfileId: "jp1", trainingId: "t1", isMandatory: true },
      { id: "jptr2", jobProfileId: "jp1", trainingId: "t3", isMandatory: true },
      { id: "jptr3", jobProfileId: "jp1", trainingId: "t5", isMandatory: true },
      // Produktionsmitarbeiter
      { id: "jptr4", jobProfileId: "jp2", trainingId: "t5", isMandatory: true },
      { id: "jptr5", jobProfileId: "jp2", trainingId: "t3", isMandatory: true },
      { id: "jptr6", jobProfileId: "jp2", trainingId: "t14", isMandatory: false },
      // LKW-Fahrer
      { id: "jptr7", jobProfileId: "jp3", trainingId: "t7", isMandatory: true },
      { id: "jptr8", jobProfileId: "jp3", trainingId: "t8", isMandatory: false },
      { id: "jptr9", jobProfileId: "jp3", trainingId: "t5", isMandatory: true },
      { id: "jptr10", jobProfileId: "jp3", trainingId: "t2", isMandatory: true },
      // Schweißer
      { id: "jptr11", jobProfileId: "jp4", trainingId: "t5", isMandatory: true },
      { id: "jptr12", jobProfileId: "jp4", trainingId: "t3", isMandatory: true },
      { id: "jptr13", jobProfileId: "jp4", trainingId: "t12", isMandatory: true },
      // Schichtführer
      { id: "jptr14", jobProfileId: "jp5", trainingId: "t5", isMandatory: true },
      { id: "jptr15", jobProfileId: "jp5", trainingId: "t3", isMandatory: true },
      { id: "jptr16", jobProfileId: "jp5", trainingId: "t2", isMandatory: true },
      // Qualitätsprüfer
      { id: "jptr17", jobProfileId: "jp6", trainingId: "t5", isMandatory: true },
      { id: "jptr18", jobProfileId: "jp6", trainingId: "t13", isMandatory: true },
      // Elektriker
      { id: "jptr19", jobProfileId: "jp7", trainingId: "t5", isMandatory: true },
      { id: "jptr20", jobProfileId: "jp7", trainingId: "t10", isMandatory: true },
      { id: "jptr21", jobProfileId: "jp7", trainingId: "t3", isMandatory: true },
      // Monteur
      { id: "jptr22", jobProfileId: "jp8", trainingId: "t5", isMandatory: true },
      { id: "jptr23", jobProfileId: "jp8", trainingId: "t3", isMandatory: true },
      // Teamleiter Lager
      { id: "jptr24", jobProfileId: "jp9", trainingId: "t1", isMandatory: true },
      { id: "jptr25", jobProfileId: "jp9", trainingId: "t5", isMandatory: true },
      { id: "jptr26", jobProfileId: "jp9", trainingId: "t2", isMandatory: true },
      // Kranführer
      { id: "jptr27", jobProfileId: "jp10", trainingId: "t9", isMandatory: true },
      { id: "jptr28", jobProfileId: "jp10", trainingId: "t5", isMandatory: true },
      { id: "jptr29", jobProfileId: "jp10", trainingId: "t11", isMandatory: true },
    ];
    jpTrainingReqs.forEach(r => this.jobProfileTrainingRequirements.set(r.id, r));

    // Erweiterte Mitarbeiter (20 Mitarbeiter)
    const employeesData: Employee[] = [
      { id: "e1", firstName: "Marcus", lastName: "Bergmann", personnelNumber: "120001", costCenterId: "cc1a", department: "Lager Nord", email: "m.bergmann@firma.de", isActive: true },
      { id: "e2", firstName: "Elena", lastName: "Richter", personnelNumber: "120002", costCenterId: "cc1a", department: "Lager Nord", email: "e.richter@firma.de", isActive: true },
      { id: "e3", firstName: "David", lastName: "Fischer", personnelNumber: "120003", costCenterId: "cc2a", department: "Fertigung Halle 1", email: "d.fischer@firma.de", isActive: true },
      { id: "e4", firstName: "Julia", lastName: "Wagner", personnelNumber: "120004", costCenterId: "cc1c", department: "Versand", email: "j.wagner@firma.de", isActive: true },
      { id: "e5", firstName: "Stefan", lastName: "Baumann", personnelNumber: "120005", costCenterId: "cc2b", department: "Fertigung Halle 2", email: "s.baumann@firma.de", isActive: true },
      { id: "e6", firstName: "Lisa", lastName: "Kramer", personnelNumber: "120006", costCenterId: "cc1b", department: "Lager Süd", email: "l.kramer@firma.de", isActive: true },
      { id: "e7", firstName: "Thomas", lastName: "Schneider", personnelNumber: "120007", costCenterId: "cc2c", department: "Schweißerei", email: "t.schneider@firma.de", isActive: true },
      { id: "e8", firstName: "Anna", lastName: "Hoffmann", personnelNumber: "120008", costCenterId: "cc4", department: "Qualitätssicherung", email: "a.hoffmann@firma.de", isActive: true },
      { id: "e9", firstName: "Michael", lastName: "Weber", personnelNumber: "120009", costCenterId: "cc2a", department: "Fertigung Halle 1", email: "m.weber@firma.de", isActive: true },
      { id: "e10", firstName: "Sarah", lastName: "Müller", personnelNumber: "120010", costCenterId: "cc2d", department: "Montage", email: "s.mueller@firma.de", isActive: true },
      { id: "e11", firstName: "Christian", lastName: "Becker", personnelNumber: "120011", costCenterId: "cc1a", department: "Lager Nord", email: "c.becker@firma.de", isActive: true },
      { id: "e12", firstName: "Katharina", lastName: "Schulz", personnelNumber: "120012", costCenterId: "cc2c", department: "Schweißerei", email: "k.schulz@firma.de", isActive: true },
      { id: "e13", firstName: "Andreas", lastName: "Koch", personnelNumber: "120013", costCenterId: "cc1c", department: "Versand", email: "a.koch@firma.de", isActive: true },
      { id: "e14", firstName: "Sabine", lastName: "Braun", personnelNumber: "120014", costCenterId: "cc2b", department: "Fertigung Halle 2", email: "s.braun@firma.de", isActive: true },
      { id: "e15", firstName: "Peter", lastName: "Zimmermann", personnelNumber: "120015", costCenterId: "cc2a", department: "Fertigung Halle 1", email: "p.zimmermann@firma.de", isActive: true },
      { id: "e16", firstName: "Martina", lastName: "Klein", personnelNumber: "120016", costCenterId: "cc4", department: "Qualitätssicherung", email: "m.klein@firma.de", isActive: true },
      { id: "e17", firstName: "Frank", lastName: "Werner", personnelNumber: "120017", costCenterId: "cc2d", department: "Montage", email: "f.werner@firma.de", isActive: true },
      { id: "e18", firstName: "Claudia", lastName: "Hartmann", personnelNumber: "120018", costCenterId: "cc1b", department: "Lager Süd", email: "c.hartmann@firma.de", isActive: true },
      { id: "e19", firstName: "Jürgen", lastName: "Lange", personnelNumber: "120019", costCenterId: "cc2c", department: "Schweißerei", email: "j.lange@firma.de", isActive: true },
      { id: "e20", firstName: "Nicole", lastName: "Krause", personnelNumber: "120020", costCenterId: "cc3", department: "Verwaltung", email: "n.krause@firma.de", isActive: true },
    ];
    employeesData.forEach(e => this.employees.set(e.id, e));

    // Mitarbeiter-Tätigkeitsbeschreibungen
    const empJobProfiles: EmployeeJobProfile[] = [
      { id: "ejp1", employeeId: "e1", jobProfileId: "jp1", assignedAt: new Date("2023-01-15") },
      { id: "ejp2", employeeId: "e2", jobProfileId: "jp1", assignedAt: new Date("2023-03-01") },
      { id: "ejp3", employeeId: "e3", jobProfileId: "jp2", assignedAt: new Date("2022-08-01") },
      { id: "ejp4", employeeId: "e4", jobProfileId: "jp3", assignedAt: new Date("2023-06-15") },
      { id: "ejp5", employeeId: "e5", jobProfileId: "jp5", assignedAt: new Date("2024-01-01") },
      { id: "ejp6", employeeId: "e6", jobProfileId: "jp1", assignedAt: new Date("2024-02-15") },
      { id: "ejp7", employeeId: "e7", jobProfileId: "jp4", assignedAt: new Date("2022-04-01") },
      { id: "ejp8", employeeId: "e8", jobProfileId: "jp6", assignedAt: new Date("2023-09-01") },
      { id: "ejp9", employeeId: "e9", jobProfileId: "jp2", assignedAt: new Date("2023-11-01") },
      { id: "ejp10", employeeId: "e10", jobProfileId: "jp8", assignedAt: new Date("2024-03-01") },
      { id: "ejp11", employeeId: "e11", jobProfileId: "jp9", assignedAt: new Date("2022-01-01") },
      { id: "ejp12", employeeId: "e12", jobProfileId: "jp4", assignedAt: new Date("2023-07-01") },
      { id: "ejp13", employeeId: "e13", jobProfileId: "jp3", assignedAt: new Date("2024-01-15") },
      { id: "ejp14", employeeId: "e14", jobProfileId: "jp2", assignedAt: new Date("2023-05-01") },
      { id: "ejp15", employeeId: "e15", jobProfileId: "jp10", assignedAt: new Date("2022-06-01") },
      { id: "ejp16", employeeId: "e16", jobProfileId: "jp6", assignedAt: new Date("2024-04-01") },
      { id: "ejp17", employeeId: "e17", jobProfileId: "jp8", assignedAt: new Date("2023-02-01") },
      { id: "ejp18", employeeId: "e18", jobProfileId: "jp1", assignedAt: new Date("2024-05-01") },
      { id: "ejp19", employeeId: "e19", jobProfileId: "jp4", assignedAt: new Date("2022-11-01") },
      { id: "ejp20", employeeId: "e7", jobProfileId: "jp10", assignedAt: new Date("2023-08-01") },
    ];
    empJobProfiles.forEach(ejp => this.employeeJobProfiles.set(ejp.id, ejp));

    // Mitarbeiter-Skills (mit verschiedenen Levels und Verifikationsstatus)
    const empSkills: EmployeeSkill[] = [
      // e1 - Lagerist, gut qualifiziert
      { id: "es1", employeeId: "e1", skillId: "s1", level: 5, isVerified: true, verifiedAt: new Date("2024-03-15") },
      { id: "es2", employeeId: "e1", skillId: "s6", level: 4, isVerified: true, verifiedAt: new Date("2024-03-15") },
      { id: "es3", employeeId: "e1", skillId: "s8", level: 2, isVerified: true, verifiedAt: new Date("2024-01-10") },
      // e2 - Lageristin, fehlt s8
      { id: "es4", employeeId: "e2", skillId: "s1", level: 4, isVerified: true, verifiedAt: new Date("2024-02-20") },
      { id: "es5", employeeId: "e2", skillId: "s6", level: 3, isVerified: true, verifiedAt: new Date("2024-02-20") },
      // e3 - Produktionsmitarbeiter, voll qualifiziert
      { id: "es6", employeeId: "e3", skillId: "s4", level: 3, isVerified: true, verifiedAt: new Date("2023-09-01") },
      { id: "es7", employeeId: "e3", skillId: "s7", level: 4, isVerified: true, verifiedAt: new Date("2023-09-01") },
      // e4 - Fahrerin
      { id: "es8", employeeId: "e4", skillId: "s9", level: 5, isVerified: true, verifiedAt: new Date("2024-01-15") },
      { id: "es9", employeeId: "e4", skillId: "s10", level: 4, isVerified: true, verifiedAt: new Date("2024-01-15") },
      // e5 - Schichtführer, fehlt s18
      { id: "es10", employeeId: "e5", skillId: "s17", level: 2, isVerified: true, verifiedAt: new Date("2024-02-01") },
      { id: "es11", employeeId: "e5", skillId: "s7", level: 4, isVerified: true, verifiedAt: new Date("2023-06-01") },
      // e6 - neue Lageristin, Skills noch nicht verifiziert
      { id: "es12", employeeId: "e6", skillId: "s1", level: 2, isVerified: false, verifiedAt: null },
      { id: "es13", employeeId: "e6", skillId: "s6", level: 1, isVerified: false, verifiedAt: null },
      // e7 - Schweißer, voll qualifiziert
      { id: "es14", employeeId: "e7", skillId: "s5", level: 5, isVerified: true, verifiedAt: new Date("2023-04-01") },
      { id: "es15", employeeId: "e7", skillId: "s11", level: 4, isVerified: true, verifiedAt: new Date("2023-04-01") },
      { id: "es16", employeeId: "e7", skillId: "s12", level: 3, isVerified: true, verifiedAt: new Date("2024-06-01") },
      // e8 - Qualitätsprüferin
      { id: "es17", employeeId: "e8", skillId: "s4", level: 5, isVerified: true, verifiedAt: new Date("2023-10-01") },
      { id: "es18", employeeId: "e8", skillId: "s15", level: 3, isVerified: true, verifiedAt: new Date("2023-10-01") },
      { id: "es19", employeeId: "e8", skillId: "s16", level: 2, isVerified: true, verifiedAt: new Date("2023-10-01") },
      // e9 - Produktionsmitarbeiter, fehlt s4
      { id: "es20", employeeId: "e9", skillId: "s7", level: 3, isVerified: true, verifiedAt: new Date("2023-12-01") },
      // e10 - Monteurin
      { id: "es21", employeeId: "e10", skillId: "s14", level: 3, isVerified: true, verifiedAt: new Date("2024-04-01") },
      { id: "es22", employeeId: "e10", skillId: "s4", level: 2, isVerified: true, verifiedAt: new Date("2024-04-01") },
      // e11 - Teamleiter Lager
      { id: "es23", employeeId: "e11", skillId: "s17", level: 3, isVerified: true, verifiedAt: new Date("2022-02-01") },
      { id: "es24", employeeId: "e11", skillId: "s6", level: 5, isVerified: true, verifiedAt: new Date("2022-02-01") },
      { id: "es25", employeeId: "e11", skillId: "s1", level: 4, isVerified: true, verifiedAt: new Date("2022-02-01") },
      // e12 - Schweißerin, Level zu niedrig
      { id: "es26", employeeId: "e12", skillId: "s5", level: 2, isVerified: true, verifiedAt: new Date("2023-08-01") },
      { id: "es27", employeeId: "e12", skillId: "s11", level: 2, isVerified: true, verifiedAt: new Date("2023-08-01") },
      // e13 - LKW-Fahrer, neu
      { id: "es28", employeeId: "e13", skillId: "s9", level: 4, isVerified: true, verifiedAt: new Date("2024-02-01") },
      { id: "es29", employeeId: "e13", skillId: "s10", level: 2, isVerified: false, verifiedAt: null },
      // e14 - Produktionsmitarbeiter
      { id: "es30", employeeId: "e14", skillId: "s4", level: 3, isVerified: true, verifiedAt: new Date("2023-06-01") },
      { id: "es31", employeeId: "e14", skillId: "s7", level: 4, isVerified: true, verifiedAt: new Date("2023-06-01") },
      // e15 - Kranführer
      { id: "es32", employeeId: "e15", skillId: "s12", level: 4, isVerified: true, verifiedAt: new Date("2022-07-01") },
      // e16 - Qualitätsprüferin, neu
      { id: "es33", employeeId: "e16", skillId: "s4", level: 3, isVerified: false, verifiedAt: null },
      { id: "es34", employeeId: "e16", skillId: "s15", level: 2, isVerified: false, verifiedAt: null },
      // e17 - Monteur
      { id: "es35", employeeId: "e17", skillId: "s14", level: 4, isVerified: true, verifiedAt: new Date("2023-03-01") },
      // e18 - Lageristin, noch ohne Skills
      // e19 - Schweißer, erfahren
      { id: "es36", employeeId: "e19", skillId: "s5", level: 5, isVerified: true, verifiedAt: new Date("2022-12-01") },
      { id: "es37", employeeId: "e19", skillId: "s11", level: 5, isVerified: true, verifiedAt: new Date("2022-12-01") },
      // e20 - Verwaltung, zusätzlicher Skill
      { id: "es38", employeeId: "e20", skillId: "s8", level: 3, isVerified: true, verifiedAt: new Date("2024-01-15") },
    ];
    empSkills.forEach(es => this.employeeSkills.set(es.id, es));

    // Mitarbeiter-Unterweisungen (mit verschiedenen Status)
    const empTrainings: EmployeeTraining[] = [
      // e1 - Lagerist, einige laufen bald ab
      { id: "et1", employeeId: "e1", trainingId: "t1", completedAt: "2024-06-15", expiresAt: "2025-06-15", status: "valid" },
      { id: "et2", employeeId: "e1", trainingId: "t3", completedAt: "2023-12-20", expiresAt: "2024-12-20", status: "expiring" },
      { id: "et3", employeeId: "e1", trainingId: "t5", completedAt: "2024-03-10", expiresAt: "2025-03-10", status: "valid" },
      // e2 - Lageristin, fehlt t3
      { id: "et4", employeeId: "e2", trainingId: "t1", completedAt: "2024-08-20", expiresAt: "2025-08-20", status: "valid" },
      { id: "et5", employeeId: "e2", trainingId: "t5", completedAt: "2024-05-05", expiresAt: "2025-05-05", status: "valid" },
      // e3 - Produktionsmitarbeiter, abgelaufene Unterweisungen
      { id: "et6", employeeId: "e3", trainingId: "t5", completedAt: "2023-06-01", expiresAt: "2024-06-01", status: "expired" },
      { id: "et7", employeeId: "e3", trainingId: "t3", completedAt: "2023-05-15", expiresAt: "2024-05-15", status: "expired" },
      // e4 - Fahrerin, voll qualifiziert
      { id: "et8", employeeId: "e4", trainingId: "t7", completedAt: "2024-09-12", expiresAt: "2026-09-12", status: "valid" },
      { id: "et9", employeeId: "e4", trainingId: "t8", completedAt: "2024-07-08", expiresAt: "2029-07-08", status: "valid" },
      { id: "et10", employeeId: "e4", trainingId: "t5", completedAt: "2024-07-08", expiresAt: "2025-07-08", status: "valid" },
      { id: "et11", employeeId: "e4", trainingId: "t2", completedAt: "2024-03-15", expiresAt: "2026-03-15", status: "valid" },
      // e5 - Schichtführer, läuft bald ab
      { id: "et12", employeeId: "e5", trainingId: "t5", completedAt: "2023-12-01", expiresAt: "2024-12-01", status: "expiring" },
      { id: "et13", employeeId: "e5", trainingId: "t3", completedAt: "2024-01-15", expiresAt: "2025-01-15", status: "expiring" },
      { id: "et14", employeeId: "e5", trainingId: "t2", completedAt: "2024-06-01", expiresAt: "2026-06-01", status: "valid" },
      // e6 - neue Lageristin, pending
      { id: "et15", employeeId: "e6", trainingId: "t1", completedAt: null, expiresAt: null, status: "pending" },
      { id: "et16", employeeId: "e6", trainingId: "t3", completedAt: null, expiresAt: null, status: "pending" },
      { id: "et17", employeeId: "e6", trainingId: "t5", completedAt: null, expiresAt: null, status: "pending" },
      // e7 - Schweißer, voll qualifiziert
      { id: "et18", employeeId: "e7", trainingId: "t5", completedAt: "2024-04-01", expiresAt: "2025-04-01", status: "valid" },
      { id: "et19", employeeId: "e7", trainingId: "t3", completedAt: "2024-04-01", expiresAt: "2025-04-01", status: "valid" },
      { id: "et20", employeeId: "e7", trainingId: "t12", completedAt: "2024-02-01", expiresAt: "2026-02-01", status: "valid" },
      { id: "et21", employeeId: "e7", trainingId: "t9", completedAt: "2024-06-01", expiresAt: "2025-06-01", status: "valid" },
      // e8 - Qualitätsprüferin
      { id: "et22", employeeId: "e8", trainingId: "t5", completedAt: "2024-09-01", expiresAt: "2025-09-01", status: "valid" },
      { id: "et23", employeeId: "e8", trainingId: "t13", completedAt: "2023-09-01", expiresAt: "2026-09-01", status: "valid" },
      // e9 - Produktionsmitarbeiter, eine abgelaufen
      { id: "et24", employeeId: "e9", trainingId: "t5", completedAt: "2023-10-15", expiresAt: "2024-10-15", status: "expired" },
      { id: "et25", employeeId: "e9", trainingId: "t3", completedAt: "2024-11-01", expiresAt: "2025-11-01", status: "valid" },
      // e10 - Monteurin
      { id: "et26", employeeId: "e10", trainingId: "t5", completedAt: "2024-03-01", expiresAt: "2025-03-01", status: "valid" },
      { id: "et27", employeeId: "e10", trainingId: "t3", completedAt: "2024-03-01", expiresAt: "2025-03-01", status: "valid" },
      // e11 - Teamleiter Lager
      { id: "et28", employeeId: "e11", trainingId: "t1", completedAt: "2024-02-01", expiresAt: "2025-02-01", status: "valid" },
      { id: "et29", employeeId: "e11", trainingId: "t5", completedAt: "2024-01-15", expiresAt: "2025-01-15", status: "expiring" },
      { id: "et30", employeeId: "e11", trainingId: "t2", completedAt: "2023-01-15", expiresAt: "2025-01-15", status: "expiring" },
      // e12 - Schweißerin, fehlt t12
      { id: "et31", employeeId: "e12", trainingId: "t5", completedAt: "2024-07-01", expiresAt: "2025-07-01", status: "valid" },
      { id: "et32", employeeId: "e12", trainingId: "t3", completedAt: "2024-07-01", expiresAt: "2025-07-01", status: "valid" },
      // e13 - LKW-Fahrer, fehlt t8
      { id: "et33", employeeId: "e13", trainingId: "t7", completedAt: "2024-01-15", expiresAt: "2026-01-15", status: "valid" },
      { id: "et34", employeeId: "e13", trainingId: "t5", completedAt: "2024-01-15", expiresAt: "2025-01-15", status: "expiring" },
      { id: "et35", employeeId: "e13", trainingId: "t2", completedAt: "2024-01-15", expiresAt: "2026-01-15", status: "valid" },
      // e14 - Produktionsmitarbeiter
      { id: "et36", employeeId: "e14", trainingId: "t5", completedAt: "2024-05-01", expiresAt: "2025-05-01", status: "valid" },
      { id: "et37", employeeId: "e14", trainingId: "t3", completedAt: "2024-05-01", expiresAt: "2025-05-01", status: "valid" },
      { id: "et38", employeeId: "e14", trainingId: "t14", completedAt: "2024-05-01", expiresAt: "2026-05-01", status: "valid" },
      // e15 - Kranführer, Unterweisung läuft aus
      { id: "et39", employeeId: "e15", trainingId: "t9", completedAt: "2023-12-01", expiresAt: "2024-12-01", status: "expiring" },
      { id: "et40", employeeId: "e15", trainingId: "t5", completedAt: "2024-06-01", expiresAt: "2025-06-01", status: "valid" },
      { id: "et41", employeeId: "e15", trainingId: "t11", completedAt: "2024-06-01", expiresAt: "2025-06-01", status: "valid" },
      // e16 - Qualitätsprüferin neu, pending
      { id: "et42", employeeId: "e16", trainingId: "t5", completedAt: null, expiresAt: null, status: "pending" },
      { id: "et43", employeeId: "e16", trainingId: "t13", completedAt: null, expiresAt: null, status: "pending" },
      // e17 - Monteur
      { id: "et44", employeeId: "e17", trainingId: "t5", completedAt: "2024-02-01", expiresAt: "2025-02-01", status: "valid" },
      { id: "et45", employeeId: "e17", trainingId: "t3", completedAt: "2024-02-01", expiresAt: "2025-02-01", status: "valid" },
      // e18 - Lageristin neu, keine Unterweisungen
      // e19 - Schweißer erfahren
      { id: "et46", employeeId: "e19", trainingId: "t5", completedAt: "2024-11-01", expiresAt: "2025-11-01", status: "valid" },
      { id: "et47", employeeId: "e19", trainingId: "t3", completedAt: "2024-11-01", expiresAt: "2025-11-01", status: "valid" },
      { id: "et48", employeeId: "e19", trainingId: "t12", completedAt: "2023-11-01", expiresAt: "2025-11-01", status: "valid" },
      // e20 - Verwaltung, allgemeine Unterweisungen
      { id: "et49", employeeId: "e20", trainingId: "t5", completedAt: "2024-01-15", expiresAt: "2025-01-15", status: "expiring" },
      { id: "et50", employeeId: "e20", trainingId: "t6", completedAt: "2024-01-15", expiresAt: "2026-01-15", status: "valid" },
    ];
    empTrainings.forEach(et => this.employeeTrainings.set(et.id, et));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getCostCenters(): Promise<CostCenter[]> {
    return Array.from(this.costCenters.values());
  }

  async getCostCenter(id: string): Promise<CostCenter | undefined> {
    return this.costCenters.get(id);
  }

  async createCostCenter(costCenter: InsertCostCenter): Promise<CostCenter> {
    const id = randomUUID();
    const cc: CostCenter = { 
      id, 
      name: costCenter.name,
      code: costCenter.code,
      parentId: costCenter.parentId ?? null 
    };
    this.costCenters.set(id, cc);
    return cc;
  }

  async updateCostCenter(id: string, costCenter: Partial<InsertCostCenter>): Promise<CostCenter | undefined> {
    const existing = this.costCenters.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...costCenter };
    this.costCenters.set(id, updated);
    return updated;
  }

  async deleteCostCenter(id: string): Promise<boolean> {
    return this.costCenters.delete(id);
  }

  async getSkills(): Promise<Skill[]> {
    return Array.from(this.skills.values());
  }

  async getSkill(id: string): Promise<Skill | undefined> {
    return this.skills.get(id);
  }

  async createSkill(skill: InsertSkill): Promise<Skill> {
    const id = randomUUID();
    const s: Skill = { 
      id, 
      name: skill.name,
      category: skill.category,
      description: skill.description ?? null,
      maxLevel: skill.maxLevel ?? 5,
      isActive: skill.isActive ?? true
    };
    this.skills.set(id, s);
    return s;
  }

  async updateSkill(id: string, skill: Partial<InsertSkill>): Promise<Skill | undefined> {
    const existing = this.skills.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...skill };
    this.skills.set(id, updated);
    return updated;
  }

  async deleteSkill(id: string): Promise<boolean> {
    return this.skills.delete(id);
  }

  async getTrainings(): Promise<Training[]> {
    return Array.from(this.trainings.values());
  }

  async getTraining(id: string): Promise<Training | undefined> {
    return this.trainings.get(id);
  }

  async createTraining(training: InsertTraining): Promise<Training> {
    const id = randomUUID();
    const t: Training = { 
      id,
      name: training.name,
      category: training.category,
      description: training.description ?? null,
      validityMonths: training.validityMonths ?? null,
      isActive: training.isActive ?? true
    };
    this.trainings.set(id, t);
    return t;
  }

  async updateTraining(id: string, training: Partial<InsertTraining>): Promise<Training | undefined> {
    const existing = this.trainings.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...training };
    this.trainings.set(id, updated);
    return updated;
  }

  async deleteTraining(id: string): Promise<boolean> {
    return this.trainings.delete(id);
  }

  async getEmployees(): Promise<Employee[]> {
    return Array.from(this.employees.values());
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    return this.employees.get(id);
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const id = randomUUID();
    const e: Employee = { 
      id,
      firstName: employee.firstName,
      lastName: employee.lastName,
      personnelNumber: employee.personnelNumber,
      costCenterId: employee.costCenterId ?? null,
      department: employee.department ?? null,
      email: employee.email ?? null,
      isActive: employee.isActive ?? true
    };
    this.employees.set(id, e);
    return e;
  }

  async updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee | undefined> {
    const existing = this.employees.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...employee };
    this.employees.set(id, updated);
    return updated;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    return this.employees.delete(id);
  }

  async getJobProfiles(): Promise<JobProfile[]> {
    return Array.from(this.jobProfiles.values());
  }

  async getJobProfile(id: string): Promise<JobProfile | undefined> {
    return this.jobProfiles.get(id);
  }

  async createJobProfile(jobProfile: InsertJobProfile): Promise<JobProfile> {
    const id = randomUUID();
    const jp: JobProfile = { 
      id,
      name: jobProfile.name,
      description: jobProfile.description ?? null,
      externalSystemId: jobProfile.externalSystemId ?? null,
      isActive: jobProfile.isActive ?? true
    };
    this.jobProfiles.set(id, jp);
    return jp;
  }

  async updateJobProfile(id: string, jobProfile: Partial<InsertJobProfile>): Promise<JobProfile | undefined> {
    const existing = this.jobProfiles.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...jobProfile };
    this.jobProfiles.set(id, updated);
    return updated;
  }

  async deleteJobProfile(id: string): Promise<boolean> {
    return this.jobProfiles.delete(id);
  }

  async getJobProfileSkillRequirements(jobProfileId: string): Promise<JobProfileSkillRequirement[]> {
    return Array.from(this.jobProfileSkillRequirements.values()).filter(
      r => r.jobProfileId === jobProfileId
    );
  }

  async createJobProfileSkillRequirement(requirement: InsertJobProfileSkillRequirement): Promise<JobProfileSkillRequirement> {
    const id = randomUUID();
    const r: JobProfileSkillRequirement = { 
      id,
      jobProfileId: requirement.jobProfileId,
      skillId: requirement.skillId,
      requiredLevel: requirement.requiredLevel,
      isMandatory: requirement.isMandatory ?? true
    };
    this.jobProfileSkillRequirements.set(id, r);
    return r;
  }

  async deleteJobProfileSkillRequirements(jobProfileId: string): Promise<boolean> {
    const toDelete = Array.from(this.jobProfileSkillRequirements.entries())
      .filter(([_, r]) => r.jobProfileId === jobProfileId);
    toDelete.forEach(([id]) => this.jobProfileSkillRequirements.delete(id));
    return true;
  }

  async getJobProfileTrainingRequirements(jobProfileId: string): Promise<JobProfileTrainingRequirement[]> {
    return Array.from(this.jobProfileTrainingRequirements.values()).filter(
      r => r.jobProfileId === jobProfileId
    );
  }

  async createJobProfileTrainingRequirement(requirement: InsertJobProfileTrainingRequirement): Promise<JobProfileTrainingRequirement> {
    const id = randomUUID();
    const r: JobProfileTrainingRequirement = { 
      id,
      jobProfileId: requirement.jobProfileId,
      trainingId: requirement.trainingId,
      isMandatory: requirement.isMandatory ?? true
    };
    this.jobProfileTrainingRequirements.set(id, r);
    return r;
  }

  async deleteJobProfileTrainingRequirements(jobProfileId: string): Promise<boolean> {
    const toDelete = Array.from(this.jobProfileTrainingRequirements.entries())
      .filter(([_, r]) => r.jobProfileId === jobProfileId);
    toDelete.forEach(([id]) => this.jobProfileTrainingRequirements.delete(id));
    return true;
  }

  async getEmployeeJobProfiles(employeeId: string): Promise<EmployeeJobProfile[]> {
    return Array.from(this.employeeJobProfiles.values()).filter(
      ejp => ejp.employeeId === employeeId
    );
  }

  async assignJobProfileToEmployee(assignment: InsertEmployeeJobProfile): Promise<EmployeeJobProfile> {
    const id = randomUUID();
    const ejp: EmployeeJobProfile = { ...assignment, id, assignedAt: new Date() };
    this.employeeJobProfiles.set(id, ejp);
    return ejp;
  }

  async removeJobProfileFromEmployee(employeeId: string, jobProfileId: string): Promise<boolean> {
    const toDelete = Array.from(this.employeeJobProfiles.entries())
      .find(([_, ejp]) => ejp.employeeId === employeeId && ejp.jobProfileId === jobProfileId);
    if (toDelete) {
      this.employeeJobProfiles.delete(toDelete[0]);
      return true;
    }
    return false;
  }

  async getEmployeeSkills(employeeId: string): Promise<EmployeeSkill[]> {
    return Array.from(this.employeeSkills.values()).filter(
      es => es.employeeId === employeeId
    );
  }

  async createEmployeeSkill(employeeSkill: InsertEmployeeSkill): Promise<EmployeeSkill> {
    const id = randomUUID();
    const es: EmployeeSkill = { 
      id,
      employeeId: employeeSkill.employeeId,
      skillId: employeeSkill.skillId,
      level: employeeSkill.level,
      isVerified: employeeSkill.isVerified ?? false,
      verifiedAt: employeeSkill.verifiedAt ?? null,
      documentUrl: employeeSkill.documentUrl ?? null
    };
    this.employeeSkills.set(id, es);
    return es;
  }

  async updateEmployeeSkill(id: string, employeeSkill: Partial<InsertEmployeeSkill>): Promise<EmployeeSkill | undefined> {
    const existing = this.employeeSkills.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...employeeSkill };
    this.employeeSkills.set(id, updated);
    return updated;
  }

  async deleteEmployeeSkill(id: string): Promise<boolean> {
    return this.employeeSkills.delete(id);
  }

  async getEmployeeTrainings(employeeId: string): Promise<EmployeeTraining[]> {
    return Array.from(this.employeeTrainings.values()).filter(
      et => et.employeeId === employeeId
    );
  }

  async createEmployeeTraining(employeeTraining: InsertEmployeeTraining): Promise<EmployeeTraining> {
    const id = randomUUID();
    const et: EmployeeTraining = { 
      id,
      employeeId: employeeTraining.employeeId,
      trainingId: employeeTraining.trainingId,
      completedAt: employeeTraining.completedAt ?? null,
      expiresAt: employeeTraining.expiresAt ?? null,
      status: employeeTraining.status ?? "pending",
      documentUrl: employeeTraining.documentUrl ?? null
    };
    this.employeeTrainings.set(id, et);
    return et;
  }

  async updateEmployeeTraining(id: string, employeeTraining: Partial<InsertEmployeeTraining>): Promise<EmployeeTraining | undefined> {
    const existing = this.employeeTrainings.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...employeeTraining };
    this.employeeTrainings.set(id, updated);
    return updated;
  }

  async deleteEmployeeTraining(id: string): Promise<boolean> {
    return this.employeeTrainings.delete(id);
  }

  async getSkillLevels(skillId: string): Promise<SkillLevel[]> {
    return Array.from(this.skillLevels.values())
      .filter(sl => sl.skillId === skillId)
      .sort((a, b) => a.level - b.level);
  }

  async getAllSkillLevels(): Promise<SkillLevel[]> {
    return Array.from(this.skillLevels.values())
      .sort((a, b) => a.level - b.level);
  }

  async createSkillLevel(skillLevel: InsertSkillLevel): Promise<SkillLevel> {
    const id = randomUUID();
    const sl: SkillLevel = {
      id,
      skillId: skillLevel.skillId,
      level: skillLevel.level,
      name: skillLevel.name,
      description: skillLevel.description ?? null,
    };
    this.skillLevels.set(id, sl);
    return sl;
  }

  async updateSkillLevel(id: string, skillLevel: Partial<InsertSkillLevel>): Promise<SkillLevel | undefined> {
    const existing = this.skillLevels.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...skillLevel };
    this.skillLevels.set(id, updated);
    return updated;
  }

  async deleteSkillLevel(id: string): Promise<boolean> {
    return this.skillLevels.delete(id);
  }

  async deleteSkillLevelsForSkill(skillId: string): Promise<boolean> {
    const toDelete = Array.from(this.skillLevels.entries())
      .filter(([_, sl]) => sl.skillId === skillId);
    toDelete.forEach(([id]) => this.skillLevels.delete(id));
    return toDelete.length > 0;
  }

  async getSkillHistory(employeeId: string): Promise<SkillHistory[]> {
    return Array.from(this.skillHistoryRecords.values())
      .filter(h => h.employeeId === employeeId)
      .sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime());
  }

  async getSkillHistoryForSkill(employeeId: string, skillId: string): Promise<SkillHistory[]> {
    return Array.from(this.skillHistoryRecords.values())
      .filter(h => h.employeeId === employeeId && h.skillId === skillId)
      .sort((a, b) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime());
  }

  async createSkillHistory(history: InsertSkillHistory): Promise<SkillHistory> {
    const id = randomUUID();
    const h: SkillHistory = {
      id,
      employeeId: history.employeeId,
      skillId: history.skillId,
      previousLevel: history.previousLevel ?? null,
      newLevel: history.newLevel,
      changedAt: new Date(),
      changedBy: history.changedBy ?? null,
      reason: history.reason ?? null,
      source: history.source ?? "manual",
    };
    this.skillHistoryRecords.set(id, h);
    return h;
  }

  async getAuditLogs(targetId: string, targetType?: string): Promise<AuditLog[]> {
    return Array.from(this.auditLogRecords.values())
      .filter(log => log.targetId === targetId && (!targetType || log.targetType === targetType))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async getAuditLogsForEmployee(employeeId: string): Promise<AuditLog[]> {
    return Array.from(this.auditLogRecords.values())
      .filter(log => log.targetId === employeeId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const id = randomUUID();
    const auditLog: AuditLog = {
      id,
      userId: log.userId ?? null,
      targetId: log.targetId,
      targetType: log.targetType,
      action: log.action,
      changes: log.changes ?? null,
      timestamp: new Date(),
    };
    this.auditLogRecords.set(id, auditLog);
    return auditLog;
  }

  async getRestrictions(): Promise<Restriction[]> {
    return Array.from(this.restrictionRecords.values());
  }

  async getRestriction(id: string): Promise<Restriction | undefined> {
    return this.restrictionRecords.get(id);
  }

  async createRestriction(restriction: InsertRestriction): Promise<Restriction> {
    const id = randomUUID();
    const r: Restriction = {
      id,
      name: restriction.name,
      description: restriction.description ?? null,
      isCritical: restriction.isCritical ?? false,
      isActive: restriction.isActive ?? true,
    };
    this.restrictionRecords.set(id, r);
    return r;
  }

  async updateRestriction(id: string, restriction: Partial<InsertRestriction>): Promise<Restriction | undefined> {
    const existing = this.restrictionRecords.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...restriction };
    this.restrictionRecords.set(id, updated);
    return updated;
  }

  async deleteRestriction(id: string): Promise<boolean> {
    return this.restrictionRecords.delete(id);
  }

  async getEmployeeRestrictions(employeeId: string): Promise<EmployeeRestriction[]> {
    return Array.from(this.employeeRestrictionRecords.values())
      .filter(er => er.employeeId === employeeId);
  }

  async createEmployeeRestriction(employeeRestriction: InsertEmployeeRestriction): Promise<EmployeeRestriction> {
    const id = randomUUID();
    const er: EmployeeRestriction = {
      id,
      employeeId: employeeRestriction.employeeId,
      restrictionId: employeeRestriction.restrictionId,
      validFrom: employeeRestriction.validFrom,
      validUntil: employeeRestriction.validUntil ?? null,
      comment: employeeRestriction.comment ?? null,
      addedBy: employeeRestriction.addedBy ?? null,
      addedAt: new Date(),
    };
    this.employeeRestrictionRecords.set(id, er);
    return er;
  }

  async updateEmployeeRestriction(id: string, employeeRestriction: Partial<InsertEmployeeRestriction>): Promise<EmployeeRestriction | undefined> {
    const existing = this.employeeRestrictionRecords.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...employeeRestriction };
    this.employeeRestrictionRecords.set(id, updated);
    return updated;
  }

  async deleteEmployeeRestriction(id: string): Promise<boolean> {
    return this.employeeRestrictionRecords.delete(id);
  }

  async getRiskAnalysis(costCenterId?: string): Promise<RiskAnalysisResult> {
    const allEmployees = Array.from(this.employees.values()).filter(e => e.isActive);
    const allSkills = Array.from(this.skills.values()).filter(s => s.isActive);
    const allCostCenters = Array.from(this.costCenters.values());
    const allEmployeeSkills = Array.from(this.employeeSkills.values());

    const filteredEmployees = costCenterId 
      ? allEmployees.filter(e => e.costCenterId === costCenterId)
      : allEmployees;

    const relevantCostCenterIds = costCenterId 
      ? [costCenterId]
      : [...new Set(allEmployees.filter(e => e.costCenterId).map(e => e.costCenterId!))];

    const risks: SkillRisk[] = [];
    const MASTERY_THRESHOLD = 3;

    for (const ccId of relevantCostCenterIds) {
      const costCenter = allCostCenters.find(cc => cc.id === ccId);
      if (!costCenter) continue;

      const employeesInCC = filteredEmployees.filter(e => e.costCenterId === ccId);
      const employeeIdsInCC = new Set(employeesInCC.map(e => e.id));

      for (const skill of allSkills) {
        const skillHolders = allEmployeeSkills.filter(es => 
          employeeIdsInCC.has(es.employeeId) && 
          es.skillId === skill.id && 
          es.level >= MASTERY_THRESHOLD
        );

        if (skillHolders.length < 2) {
          const currentHolders: SkillRiskEmployee[] = skillHolders.map(sh => {
            const emp = employeesInCC.find(e => e.id === sh.employeeId)!;
            return {
              id: emp.id,
              firstName: emp.firstName,
              lastName: emp.lastName,
              personnelNumber: emp.personnelNumber,
              level: sh.level,
              isVerified: sh.isVerified
            };
          });

          const successorCandidates: SuccessorCandidate[] = allEmployeeSkills
            .filter(es => 
              employeeIdsInCC.has(es.employeeId) && 
              es.skillId === skill.id && 
              es.level >= 2 && 
              es.level < MASTERY_THRESHOLD &&
              !skillHolders.some(sh => sh.employeeId === es.employeeId)
            )
            .map(es => {
              const emp = employeesInCC.find(e => e.id === es.employeeId)!;
              return {
                id: emp.id,
                firstName: emp.firstName,
                lastName: emp.lastName,
                personnelNumber: emp.personnelNumber,
                currentLevel: es.level,
                gapToMastery: MASTERY_THRESHOLD - es.level
              };
            });

          const riskLevel = skillHolders.length === 0 ? "critical" : skillHolders.length === 1 ? "warning" : "safe";
          
          let recommendation = "";
          if (skillHolders.length === 0) {
            recommendation = `Kritisch: Kein Mitarbeiter in ${costCenter.name} beherrscht "${skill.name}" auf Expertenniveau.`;
          } else if (skillHolders.length === 1) {
            recommendation = `Achtung: In ${costCenter.name} hängt der Skill "${skill.name}" nur an ${currentHolders[0].firstName} ${currentHolders[0].lastName}!`;
          }

          if (successorCandidates.length > 0) {
            recommendation += ` ${successorCandidates.length} potenzielle Nachfolger gefunden.`;
          } else if (skillHolders.length < 2) {
            recommendation += " Keine Nachfolger mit Grundkenntnissen vorhanden.";
          }

          if (riskLevel !== "safe") {
            risks.push({
              skillId: skill.id,
              skillName: skill.name,
              skillCategory: skill.category,
              costCenterId: ccId,
              costCenterName: costCenter.name,
              currentHolders,
              holderCount: skillHolders.length,
              riskLevel,
              successorCandidates,
              recommendation
            });
          }
        }
      }
    }

    risks.sort((a, b) => {
      if (a.riskLevel === "critical" && b.riskLevel !== "critical") return -1;
      if (b.riskLevel === "critical" && a.riskLevel !== "critical") return 1;
      return a.costCenterName.localeCompare(b.costCenterName);
    });

    return {
      totalRisks: risks.length,
      criticalRisks: risks.filter(r => r.riskLevel === "critical").length,
      warningRisks: risks.filter(r => r.riskLevel === "warning").length,
      risks
    };
  }

  async createProject(project: InsertProject): Promise<Project> {
    const id = randomUUID();
    const newProject: Project = {
      id,
      title: project.title,
      description: project.description,
      ownerId: project.ownerId,
      status: project.status || "open",
      requiredSkills: project.requiredSkills || null,
      createdAt: new Date(),
    };
    this.projectRecords.set(id, newProject);
    return newProject;
  }

  async getOpenProjects(): Promise<Project[]> {
    return Array.from(this.projectRecords.values()).filter(p => p.status === "open");
  }

  async updateProject(id: string, project: Partial<InsertProject>): Promise<Project | undefined> {
    const existing = this.projectRecords.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...project };
    this.projectRecords.set(id, updated);
    return updated;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notificationRecords.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    return Array.from(this.notificationRecords.values())
      .filter(n => n.userId === userId && !n.isRead).length;
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const newNotification: Notification = {
      id,
      userId: notification.userId,
      type: notification.type || "info",
      message: notification.message,
      link: notification.link || null,
      isRead: notification.isRead ?? false,
      createdAt: new Date(),
    };
    this.notificationRecords.set(id, newNotification);
    return newNotification;
  }

  async markNotificationAsRead(id: string): Promise<Notification | undefined> {
    const existing = this.notificationRecords.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, isRead: true };
    this.notificationRecords.set(id, updated);
    return updated;
  }

  async markAllNotificationsAsRead(userId: string): Promise<boolean> {
    for (const [id, notification] of this.notificationRecords.entries()) {
      if (notification.userId === userId) {
        this.notificationRecords.set(id, { ...notification, isRead: true });
      }
    }
    return true;
  }

  async generateExpiryNotifications(): Promise<number> {
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    let notificationsCreated = 0;

    for (const employee of this.employees.values()) {
      const employeeTrainings = Array.from(this.employeeTrainings.values()).filter(et => et.employeeId === employee.id);

      for (const et of employeeTrainings) {
        if (et.expiryDate) {
          const expiryDate = new Date(et.expiryDate);
          if (expiryDate > now && expiryDate <= sevenDaysFromNow) {
            const training = this.trainings.get(et.trainingId);
            if (training) {
              const daysLeft = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              await this.createNotification({
                userId: employee.id,
                type: "warning",
                message: `Ihre Unterweisung "${training.name}" läuft in ${daysLeft} Tagen ab.`,
                link: `/employees/${employee.id}`,
              });
              notificationsCreated++;
            }
          }
        }
      }
    }

    return notificationsCreated;
  }

  async getTrainingSessions(): Promise<TrainingSession[]> {
    return [];
  }

  async getTrainingSession(id: string): Promise<TrainingSession | undefined> {
    return undefined;
  }

  async getTrainingSessionsForTraining(trainingId: string): Promise<TrainingSession[]> {
    return [];
  }

  async createTrainingSession(session: InsertTrainingSession): Promise<TrainingSession> {
    throw new Error("Not implemented in MemStorage");
  }

  async updateTrainingSession(id: string, session: Partial<InsertTrainingSession>): Promise<TrainingSession | undefined> {
    return undefined;
  }

  async deleteTrainingSession(id: string): Promise<boolean> {
    return false;
  }

  async getSessionParticipants(sessionId: string): Promise<SessionParticipant[]> {
    return [];
  }

  async getSessionParticipant(id: string): Promise<SessionParticipant | undefined> {
    return undefined;
  }

  async getEmployeeSessions(employeeId: string): Promise<SessionParticipant[]> {
    return [];
  }

  async createSessionParticipant(participant: InsertSessionParticipant): Promise<SessionParticipant> {
    throw new Error("Not implemented in MemStorage");
  }

  async updateSessionParticipant(id: string, participant: Partial<InsertSessionParticipant>): Promise<SessionParticipant | undefined> {
    return undefined;
  }

  async deleteSessionParticipant(id: string): Promise<boolean> {
    return false;
  }
}

export const storage = new DatabaseStorage();
