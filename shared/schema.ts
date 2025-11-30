import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, date, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const costCenters = pgTable("cost_centers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  parentId: varchar("parent_id"),
});

export const insertCostCenterSchema = createInsertSchema(costCenters).omit({ id: true });
export type InsertCostCenter = z.infer<typeof insertCostCenterSchema>;
export type CostCenter = typeof costCenters.$inferSelect;

export const restrictions = pgTable("restrictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  isCritical: boolean("is_critical").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
});

export const insertRestrictionSchema = createInsertSchema(restrictions).omit({ id: true });
export type InsertRestriction = z.infer<typeof insertRestrictionSchema>;
export type Restriction = typeof restrictions.$inferSelect;

export const employeeRestrictions = pgTable("employee_restrictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  restrictionId: varchar("restriction_id").notNull(),
  validFrom: date("valid_from").notNull(),
  validUntil: date("valid_until"),
  comment: text("comment"),
  addedBy: varchar("added_by"),
  addedAt: timestamp("added_at").notNull().defaultNow(),
});

export const insertEmployeeRestrictionSchema = createInsertSchema(employeeRestrictions).omit({ id: true, addedAt: true });
export type InsertEmployeeRestriction = z.infer<typeof insertEmployeeRestrictionSchema>;
export type EmployeeRestriction = typeof employeeRestrictions.$inferSelect;

export const skills = pgTable("skills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  maxLevel: integer("max_level").notNull().default(5),
  isActive: boolean("is_active").notNull().default(true),
  blockedByRestrictionId: varchar("blocked_by_restriction_id"),
});

export const insertSkillSchema = createInsertSchema(skills).omit({ id: true });
export type InsertSkill = z.infer<typeof insertSkillSchema>;
export type Skill = typeof skills.$inferSelect;

export const trainings = pgTable("trainings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description"),
  validityMonths: integer("validity_months"),
  isActive: boolean("is_active").notNull().default(true),
});

export const insertTrainingSchema = createInsertSchema(trainings).omit({ id: true });
export type InsertTraining = z.infer<typeof insertTrainingSchema>;
export type Training = typeof trainings.$inferSelect;

export const trainingSessions = pgTable("training_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  trainingId: varchar("training_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  scheduledDate: date("scheduled_date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time"),
  location: text("location"),
  instructor: text("instructor"),
  maxParticipants: integer("max_participants"),
  status: text("status").notNull().default("scheduled"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTrainingSessionSchema = createInsertSchema(trainingSessions).omit({ id: true, createdAt: true });
export type InsertTrainingSession = z.infer<typeof insertTrainingSessionSchema>;
export type TrainingSession = typeof trainingSessions.$inferSelect;

export const sessionParticipants = pgTable("session_participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull(),
  employeeId: varchar("employee_id").notNull(),
  status: text("status").notNull().default("registered"),
  registeredAt: timestamp("registered_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
}, (table) => ({
  uniqueSessionEmployee: uniqueIndex("session_participants_session_employee_idx").on(table.sessionId, table.employeeId),
}));

export const insertSessionParticipantSchema = createInsertSchema(sessionParticipants).omit({ id: true, registeredAt: true });
export type InsertSessionParticipant = z.infer<typeof insertSessionParticipantSchema>;
export type SessionParticipant = typeof sessionParticipants.$inferSelect;

export const employees = pgTable("employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  personnelNumber: text("personnel_number").notNull().unique(),
  costCenterId: varchar("cost_center_id"),
  department: text("department"),
  email: text("email"),
  isActive: boolean("is_active").notNull().default(true),
});

export const insertEmployeeSchema = createInsertSchema(employees).omit({ id: true });
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employees.$inferSelect;

export const jobProfiles = pgTable("job_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  externalSystemId: text("external_system_id"),
  isActive: boolean("is_active").notNull().default(true),
});

export const insertJobProfileSchema = createInsertSchema(jobProfiles).omit({ id: true });
export type InsertJobProfile = z.infer<typeof insertJobProfileSchema>;
export type JobProfile = typeof jobProfiles.$inferSelect;

export const jobProfileSkillRequirements = pgTable("job_profile_skill_requirements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobProfileId: varchar("job_profile_id").notNull(),
  skillId: varchar("skill_id").notNull(),
  requiredLevel: integer("required_level").notNull(),
  isMandatory: boolean("is_mandatory").notNull().default(true),
});

export const insertJobProfileSkillRequirementSchema = createInsertSchema(jobProfileSkillRequirements).omit({ id: true });
export type InsertJobProfileSkillRequirement = z.infer<typeof insertJobProfileSkillRequirementSchema>;
export type JobProfileSkillRequirement = typeof jobProfileSkillRequirements.$inferSelect;

export const jobProfileTrainingRequirements = pgTable("job_profile_training_requirements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobProfileId: varchar("job_profile_id").notNull(),
  trainingId: varchar("training_id").notNull(),
  isMandatory: boolean("is_mandatory").notNull().default(true),
});

export const insertJobProfileTrainingRequirementSchema = createInsertSchema(jobProfileTrainingRequirements).omit({ id: true });
export type InsertJobProfileTrainingRequirement = z.infer<typeof insertJobProfileTrainingRequirementSchema>;
export type JobProfileTrainingRequirement = typeof jobProfileTrainingRequirements.$inferSelect;

export const employeeJobProfiles = pgTable("employee_job_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  jobProfileId: varchar("job_profile_id").notNull(),
  assignedAt: timestamp("assigned_at").notNull().defaultNow(),
});

export const insertEmployeeJobProfileSchema = createInsertSchema(employeeJobProfiles).omit({ id: true, assignedAt: true });
export type InsertEmployeeJobProfile = z.infer<typeof insertEmployeeJobProfileSchema>;
export type EmployeeJobProfile = typeof employeeJobProfiles.$inferSelect;

export const employeeSkills = pgTable("employee_skills", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  skillId: varchar("skill_id").notNull(),
  level: integer("level").notNull(),
  isVerified: boolean("is_verified").notNull().default(false),
  verifiedAt: timestamp("verified_at"),
  documentUrl: text("document_url"),
});

export const insertEmployeeSkillSchema = createInsertSchema(employeeSkills).omit({ id: true });
export type InsertEmployeeSkill = z.infer<typeof insertEmployeeSkillSchema>;
export type EmployeeSkill = typeof employeeSkills.$inferSelect;

export const employeeTrainings = pgTable("employee_trainings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  trainingId: varchar("training_id").notNull(),
  completedAt: date("completed_at"),
  expiresAt: date("expires_at"),
  status: text("status").notNull().default("pending"),
  documentUrl: text("document_url"),
});

export const insertEmployeeTrainingSchema = createInsertSchema(employeeTrainings).omit({ id: true });
export type InsertEmployeeTraining = z.infer<typeof insertEmployeeTrainingSchema>;
export type EmployeeTraining = typeof employeeTrainings.$inferSelect;

export const skillLevels = pgTable("skill_levels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  skillId: varchar("skill_id").notNull(),
  level: integer("level").notNull(),
  name: text("name").notNull(),
  description: text("description"),
});

export const insertSkillLevelSchema = createInsertSchema(skillLevels).omit({ id: true });
export type InsertSkillLevel = z.infer<typeof insertSkillLevelSchema>;
export type SkillLevel = typeof skillLevels.$inferSelect;

export const skillHistory = pgTable("skill_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  skillId: varchar("skill_id").notNull(),
  previousLevel: integer("previous_level"),
  newLevel: integer("new_level").notNull(),
  changedAt: timestamp("changed_at").notNull().defaultNow(),
  changedBy: varchar("changed_by"),
  reason: text("reason"),
  source: text("source").default("manual"),
});

export const insertSkillHistorySchema = createInsertSchema(skillHistory).omit({ id: true, changedAt: true });
export type InsertSkillHistory = z.infer<typeof insertSkillHistorySchema>;
export type SkillHistory = typeof skillHistory.$inferSelect;

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  targetId: varchar("target_id").notNull(),
  targetType: text("target_type").notNull(),
  action: text("action").notNull(),
  changes: text("changes"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({ id: true, timestamp: true });
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

export const projectStatusEnum = z.enum(["open", "staffed", "closed"]);
export type ProjectStatus = z.infer<typeof projectStatusEnum>;

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  ownerId: varchar("owner_id").notNull(),
  status: text("status").notNull().default("open"),
  requiredSkills: text("required_skills"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({ id: true, createdAt: true }).extend({
  status: projectStatusEnum.default("open"),
});
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;

export const notificationTypeEnum = z.enum(["warning", "info", "success", "assignment"]);
export type NotificationType = z.infer<typeof notificationTypeEnum>;

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull().default("info"),
  message: text("message").notNull(),
  link: text("link"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

export interface SkillRiskEmployee {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  level: number;
  isVerified: boolean;
}

export interface SuccessorCandidate {
  id: string;
  firstName: string;
  lastName: string;
  personnelNumber: string;
  currentLevel: number;
  gapToMastery: number;
}

export interface SkillRisk {
  skillId: string;
  skillName: string;
  skillCategory: string;
  costCenterId: string;
  costCenterName: string;
  currentHolders: SkillRiskEmployee[];
  holderCount: number;
  riskLevel: "critical" | "warning" | "safe";
  successorCandidates: SuccessorCandidate[];
  recommendation: string;
}

export interface RiskAnalysisResult {
  totalRisks: number;
  criticalRisks: number;
  warningRisks: number;
  risks: SkillRisk[];
}
