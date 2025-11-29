import { 
  type User, type InsertUser,
  type CostCenter, type InsertCostCenter,
  type Skill, type InsertSkill,
  type Training, type InsertTraining,
  type Employee, type InsertEmployee,
  type JobProfile, type InsertJobProfile,
  type JobProfileSkillRequirement, type InsertJobProfileSkillRequirement,
  type JobProfileTrainingRequirement, type InsertJobProfileTrainingRequirement,
  type EmployeeJobProfile, type InsertEmployeeJobProfile,
  type EmployeeSkill, type InsertEmployeeSkill,
  type EmployeeTraining, type InsertEmployeeTraining,
} from "@shared/schema";
import { randomUUID } from "crypto";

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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private costCenters: Map<string, CostCenter>;
  private skills: Map<string, Skill>;
  private trainings: Map<string, Training>;
  private employees: Map<string, Employee>;
  private jobProfiles: Map<string, JobProfile>;
  private jobProfileSkillRequirements: Map<string, JobProfileSkillRequirement>;
  private jobProfileTrainingRequirements: Map<string, JobProfileTrainingRequirement>;
  private employeeJobProfiles: Map<string, EmployeeJobProfile>;
  private employeeSkills: Map<string, EmployeeSkill>;
  private employeeTrainings: Map<string, EmployeeTraining>;

  constructor() {
    this.users = new Map();
    this.costCenters = new Map();
    this.skills = new Map();
    this.trainings = new Map();
    this.employees = new Map();
    this.jobProfiles = new Map();
    this.jobProfileSkillRequirements = new Map();
    this.jobProfileTrainingRequirements = new Map();
    this.employeeJobProfiles = new Map();
    this.employeeSkills = new Map();
    this.employeeTrainings = new Map();
    
    this.seedData();
  }

  private seedData() {
    const costCenterLogistik: CostCenter = { id: "cc1", name: "Logistik", code: "LOG", parentId: null };
    const costCenterProduktion: CostCenter = { id: "cc2", name: "Produktion", code: "PROD", parentId: null };
    this.costCenters.set(costCenterLogistik.id, costCenterLogistik);
    this.costCenters.set(costCenterProduktion.id, costCenterProduktion);

    const skillsData: Skill[] = [
      { id: "s1", name: "Gabelstapler-Bedienung", category: "Logistik", description: null, maxLevel: 5, isActive: true },
      { id: "s2", name: "Erste Hilfe", category: "Sicherheit", description: null, maxLevel: 3, isActive: true },
      { id: "s3", name: "Gefahrstoffe", category: "Sicherheit", description: null, maxLevel: 4, isActive: true },
      { id: "s4", name: "Qualitätskontrolle", category: "Produktion", description: null, maxLevel: 5, isActive: true },
      { id: "s5", name: "Schweißen", category: "Produktion", description: null, maxLevel: 3, isActive: true },
      { id: "s6", name: "Lagerverwaltung", category: "Logistik", description: null, maxLevel: 5, isActive: true },
      { id: "s7", name: "Maschinenbedienung", category: "Produktion", description: null, maxLevel: 5, isActive: true },
      { id: "s8", name: "SAP-Bedienung", category: "IT", description: null, maxLevel: 3, isActive: true },
      { id: "s9", name: "Fahrzeugführung", category: "Logistik", description: null, maxLevel: 5, isActive: true },
      { id: "s10", name: "Navigation", category: "Logistik", description: null, maxLevel: 4, isActive: true },
    ];
    skillsData.forEach(s => this.skills.set(s.id, s));

    const trainingsData: Training[] = [
      { id: "t1", name: "Gabelstapler-Schulung", category: "Sicherheit", description: null, validityMonths: 12, isActive: true },
      { id: "t2", name: "Erste-Hilfe-Kurs", category: "Sicherheit", description: null, validityMonths: 24, isActive: true },
      { id: "t3", name: "Brandschutz-Unterweisung", category: "Sicherheit", description: null, validityMonths: 12, isActive: true },
      { id: "t4", name: "Gefahrstoff-Unterweisung", category: "Sicherheit", description: null, validityMonths: 12, isActive: true },
      { id: "t5", name: "Arbeitssicherheit Allgemein", category: "Sicherheit", description: null, validityMonths: 12, isActive: true },
      { id: "t6", name: "DSGVO-Schulung", category: "Compliance", description: null, validityMonths: 24, isActive: true },
      { id: "t7", name: "Ladungssicherung", category: "Logistik", description: null, validityMonths: 24, isActive: true },
      { id: "t8", name: "Gefahrgut-Transport", category: "Logistik", description: null, validityMonths: 12, isActive: true },
    ];
    trainingsData.forEach(t => this.trainings.set(t.id, t));

    const jobProfilesData: JobProfile[] = [
      { id: "jp1", name: "Lagerist", description: "Verantwortlich für Wareneingang, Lagerung und Kommissionierung", externalSystemId: null, isActive: true },
      { id: "jp2", name: "Produktionsmitarbeiter", description: "Mitarbeiter in der Fertigung und Produktion", externalSystemId: null, isActive: true },
      { id: "jp3", name: "Fahrer", description: "Transport und Auslieferung von Waren", externalSystemId: null, isActive: true },
      { id: "jp4", name: "Schweißer", description: "Spezialist für Schweißarbeiten in der Produktion", externalSystemId: null, isActive: true },
    ];
    jobProfilesData.forEach(jp => this.jobProfiles.set(jp.id, jp));

    const jpSkillReqs: JobProfileSkillRequirement[] = [
      { id: "jpsr1", jobProfileId: "jp1", skillId: "s1", requiredLevel: 3, isMandatory: true },
      { id: "jpsr2", jobProfileId: "jp1", skillId: "s6", requiredLevel: 2, isMandatory: true },
      { id: "jpsr3", jobProfileId: "jp1", skillId: "s2", requiredLevel: 1, isMandatory: false },
      { id: "jpsr4", jobProfileId: "jp2", skillId: "s4", requiredLevel: 2, isMandatory: true },
      { id: "jpsr5", jobProfileId: "jp2", skillId: "s7", requiredLevel: 3, isMandatory: true },
      { id: "jpsr6", jobProfileId: "jp3", skillId: "s9", requiredLevel: 4, isMandatory: true },
      { id: "jpsr7", jobProfileId: "jp3", skillId: "s10", requiredLevel: 3, isMandatory: true },
      { id: "jpsr8", jobProfileId: "jp4", skillId: "s5", requiredLevel: 2, isMandatory: true },
      { id: "jpsr9", jobProfileId: "jp4", skillId: "s7", requiredLevel: 2, isMandatory: false },
    ];
    jpSkillReqs.forEach(r => this.jobProfileSkillRequirements.set(r.id, r));

    const jpTrainingReqs: JobProfileTrainingRequirement[] = [
      { id: "jptr1", jobProfileId: "jp1", trainingId: "t1", isMandatory: true },
      { id: "jptr2", jobProfileId: "jp1", trainingId: "t3", isMandatory: true },
      { id: "jptr3", jobProfileId: "jp1", trainingId: "t5", isMandatory: true },
      { id: "jptr4", jobProfileId: "jp2", trainingId: "t5", isMandatory: true },
      { id: "jptr5", jobProfileId: "jp2", trainingId: "t3", isMandatory: true },
      { id: "jptr6", jobProfileId: "jp3", trainingId: "t7", isMandatory: true },
      { id: "jptr7", jobProfileId: "jp3", trainingId: "t8", isMandatory: false },
      { id: "jptr8", jobProfileId: "jp3", trainingId: "t5", isMandatory: true },
      { id: "jptr9", jobProfileId: "jp4", trainingId: "t5", isMandatory: true },
      { id: "jptr10", jobProfileId: "jp4", trainingId: "t3", isMandatory: true },
    ];
    jpTrainingReqs.forEach(r => this.jobProfileTrainingRequirements.set(r.id, r));

    const employeesData: Employee[] = [
      { id: "e1", firstName: "Marcus", lastName: "Bergmann", personnelNumber: "120001", costCenterId: "cc1", department: "Lager A", email: null, isActive: true },
      { id: "e2", firstName: "Elena", lastName: "Richter", personnelNumber: "120002", costCenterId: "cc1", department: "Lager A", email: null, isActive: true },
      { id: "e3", firstName: "David", lastName: "Fischer", personnelNumber: "120003", costCenterId: "cc2", department: "Fertigung 1", email: null, isActive: true },
      { id: "e4", firstName: "Julia", lastName: "Wagner", personnelNumber: "120004", costCenterId: "cc1", department: "Versand", email: null, isActive: true },
      { id: "e5", firstName: "Stefan", lastName: "Baumann", personnelNumber: "120005", costCenterId: "cc2", department: "Fertigung 2", email: null, isActive: true },
      { id: "e6", firstName: "Lisa", lastName: "Kramer", personnelNumber: "120006", costCenterId: "cc1", department: "Lager B", email: null, isActive: true },
    ];
    employeesData.forEach(e => this.employees.set(e.id, e));

    const empJobProfiles: EmployeeJobProfile[] = [
      { id: "ejp1", employeeId: "e1", jobProfileId: "jp1", assignedAt: new Date() },
      { id: "ejp2", employeeId: "e2", jobProfileId: "jp1", assignedAt: new Date() },
      { id: "ejp3", employeeId: "e3", jobProfileId: "jp2", assignedAt: new Date() },
      { id: "ejp4", employeeId: "e4", jobProfileId: "jp3", assignedAt: new Date() },
      { id: "ejp5", employeeId: "e5", jobProfileId: "jp2", assignedAt: new Date() },
      { id: "ejp6", employeeId: "e6", jobProfileId: "jp1", assignedAt: new Date() },
    ];
    empJobProfiles.forEach(ejp => this.employeeJobProfiles.set(ejp.id, ejp));

    const empSkills: EmployeeSkill[] = [
      { id: "es1", employeeId: "e1", skillId: "s1", level: 5, isVerified: true, verifiedAt: new Date() },
      { id: "es2", employeeId: "e1", skillId: "s6", level: 4, isVerified: true, verifiedAt: new Date() },
      { id: "es3", employeeId: "e1", skillId: "s2", level: 3, isVerified: true, verifiedAt: new Date() },
      { id: "es4", employeeId: "e2", skillId: "s1", level: 4, isVerified: true, verifiedAt: new Date() },
      { id: "es5", employeeId: "e2", skillId: "s6", level: 5, isVerified: true, verifiedAt: new Date() },
      { id: "es6", employeeId: "e3", skillId: "s4", level: 5, isVerified: true, verifiedAt: new Date() },
      { id: "es7", employeeId: "e3", skillId: "s7", level: 4, isVerified: true, verifiedAt: new Date() },
      { id: "es8", employeeId: "e4", skillId: "s9", level: 5, isVerified: true, verifiedAt: new Date() },
      { id: "es9", employeeId: "e4", skillId: "s10", level: 4, isVerified: true, verifiedAt: new Date() },
      { id: "es10", employeeId: "e5", skillId: "s5", level: 5, isVerified: true, verifiedAt: new Date() },
      { id: "es11", employeeId: "e5", skillId: "s7", level: 4, isVerified: true, verifiedAt: new Date() },
      { id: "es12", employeeId: "e6", skillId: "s1", level: 3, isVerified: false, verifiedAt: null },
    ];
    empSkills.forEach(es => this.employeeSkills.set(es.id, es));

    const empTrainings: EmployeeTraining[] = [
      { id: "et1", employeeId: "e1", trainingId: "t1", completedAt: "2024-06-15", expiresAt: "2025-06-15", status: "valid" },
      { id: "et2", employeeId: "e1", trainingId: "t3", completedAt: "2023-12-20", expiresAt: "2024-12-20", status: "expiring" },
      { id: "et3", employeeId: "e1", trainingId: "t2", completedAt: "2024-03-10", expiresAt: "2026-03-10", status: "valid" },
      { id: "et4", employeeId: "e2", trainingId: "t1", completedAt: "2024-08-20", expiresAt: "2025-08-20", status: "valid" },
      { id: "et5", employeeId: "e2", trainingId: "t5", completedAt: "2024-05-05", expiresAt: "2025-05-05", status: "valid" },
      { id: "et6", employeeId: "e3", trainingId: "t5", completedAt: "2023-06-01", expiresAt: "2024-06-01", status: "expired" },
      { id: "et7", employeeId: "e3", trainingId: "t3", completedAt: "2023-05-15", expiresAt: "2024-05-15", status: "expired" },
      { id: "et8", employeeId: "e4", trainingId: "t8", completedAt: "2024-09-12", expiresAt: "2025-09-12", status: "valid" },
      { id: "et9", employeeId: "e4", trainingId: "t7", completedAt: "2024-07-08", expiresAt: "2026-07-08", status: "valid" },
      { id: "et10", employeeId: "e5", trainingId: "t5", completedAt: "2023-12-01", expiresAt: "2024-12-01", status: "expiring" },
      { id: "et11", employeeId: "e6", trainingId: "t1", completedAt: null, expiresAt: null, status: "pending" },
      { id: "et12", employeeId: "e6", trainingId: "t3", completedAt: null, expiresAt: null, status: "pending" },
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
      verifiedAt: employeeSkill.verifiedAt ?? null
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
      status: employeeTraining.status ?? "pending"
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
}

export const storage = new MemStorage();
