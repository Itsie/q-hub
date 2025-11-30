import { db } from "./db";
import {
  costCenters,
  skills,
  trainings,
  employees,
  jobProfiles,
  jobProfileSkillRequirements,
  jobProfileTrainingRequirements,
  employeeJobProfiles,
  employeeSkills,
  employeeTrainings,
  skillLevels,
} from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  const costCentersData = [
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

  const skillsData = [
    { id: "s1", name: "Gabelstapler-Bedienung", category: "Logistik", description: "Bedienung von Flurförderzeugen", maxLevel: 5, isActive: true },
    { id: "s2", name: "Erste Hilfe", category: "Sicherheit", description: "Grundlagen der Ersten Hilfe", maxLevel: 3, isActive: true },
    { id: "s3", name: "Gefahrstoffe", category: "Sicherheit", description: "Umgang mit Gefahrstoffen", maxLevel: 4, isActive: true },
    { id: "s4", name: "Qualitätskontrolle", category: "Produktion", description: "Durchführung von Qualitätsprüfungen", maxLevel: 5, isActive: true },
    { id: "s5", name: "Schweißen WIG", category: "Produktion", description: "WIG-Schweißverfahren", maxLevel: 5, isActive: true },
    { id: "s6", name: "Lagerverwaltung", category: "Logistik", description: "Bestandsführung und Lagermanagement", maxLevel: 5, isActive: true },
    { id: "s7", name: "Maschinenbedienung CNC", category: "Produktion", description: "Bedienung von CNC-Maschinen", maxLevel: 5, isActive: true },
    { id: "s8", name: "SAP-Bedienung", category: "IT", description: "Arbeit mit SAP ERP-System", maxLevel: 3, isActive: true },
    { id: "s9", name: "Fahrzeugführung LKW", category: "Logistik", description: "Führen von LKW über 7,5t", maxLevel: 5, isActive: true },
    { id: "s10", name: "Ladungssicherung", category: "Logistik", description: "Fachgerechte Ladungssicherung", maxLevel: 4, isActive: true },
    { id: "s11", name: "Schweißen MAG", category: "Produktion", description: "MAG-Schweißverfahren", maxLevel: 5, isActive: true },
    { id: "s12", name: "Kranführung", category: "Logistik", description: "Bedienung von Hallenkränen", maxLevel: 4, isActive: true },
    { id: "s13", name: "Montage Elektrik", category: "Produktion", description: "Elektrische Montagearbeiten", maxLevel: 4, isActive: true },
    { id: "s14", name: "Montage Mechanik", category: "Produktion", description: "Mechanische Montagearbeiten", maxLevel: 4, isActive: true },
    { id: "s15", name: "Prüfmittelhandhabung", category: "Qualität", description: "Umgang mit Messmitteln", maxLevel: 3, isActive: true },
    { id: "s16", name: "Dokumentation", category: "Verwaltung", description: "Technische Dokumentation", maxLevel: 3, isActive: true },
    { id: "s17", name: "Teamleitung", category: "Führung", description: "Führung kleiner Teams", maxLevel: 3, isActive: true },
    { id: "s18", name: "Schichtplanung", category: "Führung", description: "Erstellung von Schichtplänen", maxLevel: 3, isActive: true },
  ];

  const trainingsData = [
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

  const employeesData = [
    { id: "e1", firstName: "Max", lastName: "Mustermann", personnelNumber: "120001", costCenterId: "cc1a", department: "Lager Nord", email: "m.mustermann@firma.de", isActive: true },
    { id: "e2", firstName: "Maria", lastName: "Schmidt", personnelNumber: "120002", costCenterId: "cc2a", department: "Fertigung Halle 1", email: "m.schmidt@firma.de", isActive: true },
    { id: "e3", firstName: "Hans", lastName: "Müller", personnelNumber: "120003", costCenterId: "cc1c", department: "Versand", email: "h.mueller@firma.de", isActive: true },
    { id: "e4", firstName: "Lisa", lastName: "Wagner", personnelNumber: "120004", costCenterId: "cc2b", department: "Fertigung Halle 2", email: "l.wagner@firma.de", isActive: true },
    { id: "e5", firstName: "Klaus", lastName: "Fischer", personnelNumber: "120005", costCenterId: "cc1b", department: "Lager Süd", email: "k.fischer@firma.de", isActive: true },
    { id: "e6", firstName: "Petra", lastName: "Meyer", personnelNumber: "120006", costCenterId: "cc1a", department: "Lager Nord", email: "p.meyer@firma.de", isActive: true },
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

  const jobProfilesData = [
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

  const jpSkillRequirementsData = [
    { id: "jpsr1", jobProfileId: "jp1", skillId: "s1", requiredLevel: 3, isMandatory: true },
    { id: "jpsr2", jobProfileId: "jp1", skillId: "s6", requiredLevel: 2, isMandatory: true },
    { id: "jpsr3", jobProfileId: "jp1", skillId: "s8", requiredLevel: 1, isMandatory: false },
    { id: "jpsr4", jobProfileId: "jp2", skillId: "s4", requiredLevel: 2, isMandatory: true },
    { id: "jpsr5", jobProfileId: "jp2", skillId: "s7", requiredLevel: 3, isMandatory: true },
    { id: "jpsr6", jobProfileId: "jp3", skillId: "s9", requiredLevel: 4, isMandatory: true },
    { id: "jpsr7", jobProfileId: "jp3", skillId: "s10", requiredLevel: 3, isMandatory: true },
    { id: "jpsr8", jobProfileId: "jp4", skillId: "s5", requiredLevel: 3, isMandatory: true },
    { id: "jpsr9", jobProfileId: "jp4", skillId: "s11", requiredLevel: 3, isMandatory: true },
    { id: "jpsr10", jobProfileId: "jp5", skillId: "s17", requiredLevel: 2, isMandatory: true },
    { id: "jpsr11", jobProfileId: "jp5", skillId: "s18", requiredLevel: 2, isMandatory: true },
    { id: "jpsr12", jobProfileId: "jp5", skillId: "s7", requiredLevel: 3, isMandatory: true },
    { id: "jpsr13", jobProfileId: "jp6", skillId: "s4", requiredLevel: 4, isMandatory: true },
    { id: "jpsr14", jobProfileId: "jp6", skillId: "s15", requiredLevel: 3, isMandatory: true },
    { id: "jpsr15", jobProfileId: "jp6", skillId: "s16", requiredLevel: 2, isMandatory: true },
    { id: "jpsr16", jobProfileId: "jp7", skillId: "s13", requiredLevel: 4, isMandatory: true },
    { id: "jpsr17", jobProfileId: "jp8", skillId: "s14", requiredLevel: 3, isMandatory: true },
    { id: "jpsr18", jobProfileId: "jp8", skillId: "s4", requiredLevel: 2, isMandatory: false },
    { id: "jpsr19", jobProfileId: "jp9", skillId: "s17", requiredLevel: 2, isMandatory: true },
    { id: "jpsr20", jobProfileId: "jp9", skillId: "s6", requiredLevel: 4, isMandatory: true },
    { id: "jpsr21", jobProfileId: "jp9", skillId: "s1", requiredLevel: 3, isMandatory: true },
    { id: "jpsr22", jobProfileId: "jp10", skillId: "s12", requiredLevel: 3, isMandatory: true },
  ];

  const jpTrainingRequirementsData = [
    { id: "jptr1", jobProfileId: "jp1", trainingId: "t1", isMandatory: true },
    { id: "jptr2", jobProfileId: "jp1", trainingId: "t3", isMandatory: true },
    { id: "jptr3", jobProfileId: "jp1", trainingId: "t5", isMandatory: true },
    { id: "jptr4", jobProfileId: "jp2", trainingId: "t5", isMandatory: true },
    { id: "jptr5", jobProfileId: "jp2", trainingId: "t3", isMandatory: true },
    { id: "jptr6", jobProfileId: "jp2", trainingId: "t14", isMandatory: false },
    { id: "jptr7", jobProfileId: "jp3", trainingId: "t7", isMandatory: true },
    { id: "jptr8", jobProfileId: "jp3", trainingId: "t8", isMandatory: false },
    { id: "jptr9", jobProfileId: "jp3", trainingId: "t5", isMandatory: true },
    { id: "jptr10", jobProfileId: "jp3", trainingId: "t2", isMandatory: true },
    { id: "jptr11", jobProfileId: "jp4", trainingId: "t5", isMandatory: true },
    { id: "jptr12", jobProfileId: "jp4", trainingId: "t3", isMandatory: true },
    { id: "jptr13", jobProfileId: "jp4", trainingId: "t12", isMandatory: true },
    { id: "jptr14", jobProfileId: "jp5", trainingId: "t5", isMandatory: true },
    { id: "jptr15", jobProfileId: "jp5", trainingId: "t3", isMandatory: true },
    { id: "jptr16", jobProfileId: "jp5", trainingId: "t2", isMandatory: true },
    { id: "jptr17", jobProfileId: "jp6", trainingId: "t5", isMandatory: true },
    { id: "jptr18", jobProfileId: "jp6", trainingId: "t13", isMandatory: true },
    { id: "jptr19", jobProfileId: "jp7", trainingId: "t5", isMandatory: true },
    { id: "jptr20", jobProfileId: "jp7", trainingId: "t10", isMandatory: true },
    { id: "jptr21", jobProfileId: "jp7", trainingId: "t3", isMandatory: true },
    { id: "jptr22", jobProfileId: "jp8", trainingId: "t5", isMandatory: true },
    { id: "jptr23", jobProfileId: "jp8", trainingId: "t3", isMandatory: true },
    { id: "jptr24", jobProfileId: "jp9", trainingId: "t1", isMandatory: true },
    { id: "jptr25", jobProfileId: "jp9", trainingId: "t5", isMandatory: true },
    { id: "jptr26", jobProfileId: "jp9", trainingId: "t2", isMandatory: true },
    { id: "jptr27", jobProfileId: "jp10", trainingId: "t9", isMandatory: true },
    { id: "jptr28", jobProfileId: "jp10", trainingId: "t5", isMandatory: true },
    { id: "jptr29", jobProfileId: "jp10", trainingId: "t11", isMandatory: true },
  ];

  const employeeJobProfilesData = [
    { id: "ejp1", employeeId: "e1", jobProfileId: "jp1", assignedAt: new Date("2023-06-01") },
    { id: "ejp2", employeeId: "e2", jobProfileId: "jp2", assignedAt: new Date("2023-07-01") },
    { id: "ejp3", employeeId: "e3", jobProfileId: "jp3", assignedAt: new Date("2023-04-01") },
    { id: "ejp4", employeeId: "e4", jobProfileId: "jp5", assignedAt: new Date("2022-01-01") },
    { id: "ejp5", employeeId: "e5", jobProfileId: "jp1", assignedAt: new Date("2023-09-01") },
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

  const employeeSkillsData = [
    { id: "es1", employeeId: "e1", skillId: "s1", level: 4, isVerified: true, verifiedAt: new Date("2023-06-01") },
    { id: "es2", employeeId: "e1", skillId: "s6", level: 3, isVerified: true, verifiedAt: new Date("2023-06-01") },
    { id: "es3", employeeId: "e1", skillId: "s8", level: 2, isVerified: true, verifiedAt: new Date("2023-06-01") },
    { id: "es4", employeeId: "e2", skillId: "s4", level: 3, isVerified: true, verifiedAt: new Date("2023-07-01") },
    { id: "es5", employeeId: "e2", skillId: "s7", level: 4, isVerified: true, verifiedAt: new Date("2023-07-01") },
    { id: "es6", employeeId: "e3", skillId: "s9", level: 5, isVerified: true, verifiedAt: new Date("2023-04-01") },
    { id: "es7", employeeId: "e3", skillId: "s10", level: 4, isVerified: true, verifiedAt: new Date("2023-04-01") },
    { id: "es8", employeeId: "e4", skillId: "s7", level: 5, isVerified: true, verifiedAt: new Date("2022-01-01") },
    { id: "es9", employeeId: "e4", skillId: "s17", level: 3, isVerified: true, verifiedAt: new Date("2022-01-01") },
    { id: "es10", employeeId: "e4", skillId: "s18", level: 3, isVerified: true, verifiedAt: new Date("2022-01-01") },
    { id: "es11", employeeId: "e5", skillId: "s1", level: 2, isVerified: false, verifiedAt: null },
    { id: "es12", employeeId: "e6", skillId: "s1", level: 1, isVerified: false, verifiedAt: null },
    { id: "es13", employeeId: "e6", skillId: "s6", level: 1, isVerified: false, verifiedAt: null },
    { id: "es14", employeeId: "e7", skillId: "s5", level: 5, isVerified: true, verifiedAt: new Date("2023-04-01") },
    { id: "es15", employeeId: "e7", skillId: "s11", level: 4, isVerified: true, verifiedAt: new Date("2023-04-01") },
    { id: "es16", employeeId: "e7", skillId: "s12", level: 3, isVerified: true, verifiedAt: new Date("2024-06-01") },
    { id: "es17", employeeId: "e8", skillId: "s4", level: 5, isVerified: true, verifiedAt: new Date("2023-10-01") },
    { id: "es18", employeeId: "e8", skillId: "s15", level: 3, isVerified: true, verifiedAt: new Date("2023-10-01") },
    { id: "es19", employeeId: "e8", skillId: "s16", level: 2, isVerified: true, verifiedAt: new Date("2023-10-01") },
    { id: "es20", employeeId: "e9", skillId: "s7", level: 3, isVerified: true, verifiedAt: new Date("2023-12-01") },
    { id: "es21", employeeId: "e10", skillId: "s14", level: 3, isVerified: true, verifiedAt: new Date("2024-04-01") },
    { id: "es22", employeeId: "e10", skillId: "s4", level: 2, isVerified: true, verifiedAt: new Date("2024-04-01") },
    { id: "es23", employeeId: "e11", skillId: "s17", level: 3, isVerified: true, verifiedAt: new Date("2022-02-01") },
    { id: "es24", employeeId: "e11", skillId: "s6", level: 5, isVerified: true, verifiedAt: new Date("2022-02-01") },
    { id: "es25", employeeId: "e11", skillId: "s1", level: 4, isVerified: true, verifiedAt: new Date("2022-02-01") },
    { id: "es26", employeeId: "e12", skillId: "s5", level: 2, isVerified: true, verifiedAt: new Date("2023-08-01") },
    { id: "es27", employeeId: "e12", skillId: "s11", level: 2, isVerified: true, verifiedAt: new Date("2023-08-01") },
    { id: "es28", employeeId: "e13", skillId: "s9", level: 4, isVerified: true, verifiedAt: new Date("2024-02-01") },
    { id: "es29", employeeId: "e13", skillId: "s10", level: 2, isVerified: false, verifiedAt: null },
    { id: "es30", employeeId: "e14", skillId: "s4", level: 3, isVerified: true, verifiedAt: new Date("2023-06-01") },
    { id: "es31", employeeId: "e14", skillId: "s7", level: 4, isVerified: true, verifiedAt: new Date("2023-06-01") },
    { id: "es32", employeeId: "e15", skillId: "s12", level: 4, isVerified: true, verifiedAt: new Date("2022-07-01") },
    { id: "es33", employeeId: "e16", skillId: "s4", level: 3, isVerified: false, verifiedAt: null },
    { id: "es34", employeeId: "e16", skillId: "s15", level: 2, isVerified: false, verifiedAt: null },
    { id: "es35", employeeId: "e17", skillId: "s14", level: 4, isVerified: true, verifiedAt: new Date("2023-03-01") },
    { id: "es36", employeeId: "e19", skillId: "s5", level: 5, isVerified: true, verifiedAt: new Date("2022-12-01") },
    { id: "es37", employeeId: "e19", skillId: "s11", level: 5, isVerified: true, verifiedAt: new Date("2022-12-01") },
    { id: "es38", employeeId: "e20", skillId: "s8", level: 3, isVerified: true, verifiedAt: new Date("2024-01-15") },
  ];

  const employeeTrainingsData = [
    { id: "et1", employeeId: "e1", trainingId: "t1", completedAt: "2024-06-01", expiresAt: "2025-06-01", status: "valid" },
    { id: "et2", employeeId: "e1", trainingId: "t3", completedAt: "2024-06-01", expiresAt: "2025-06-01", status: "valid" },
    { id: "et3", employeeId: "e1", trainingId: "t5", completedAt: "2024-06-01", expiresAt: "2025-06-01", status: "valid" },
    { id: "et4", employeeId: "e2", trainingId: "t5", completedAt: "2024-07-01", expiresAt: "2025-07-01", status: "valid" },
    { id: "et5", employeeId: "e2", trainingId: "t3", completedAt: "2024-07-01", expiresAt: "2025-07-01", status: "valid" },
    { id: "et6", employeeId: "e2", trainingId: "t14", completedAt: "2024-07-01", expiresAt: "2026-07-01", status: "valid" },
    { id: "et7", employeeId: "e3", trainingId: "t7", completedAt: "2023-09-01", expiresAt: "2025-09-01", status: "valid" },
    { id: "et8", employeeId: "e3", trainingId: "t5", completedAt: "2024-04-01", expiresAt: "2025-04-01", status: "valid" },
    { id: "et9", employeeId: "e3", trainingId: "t2", completedAt: "2023-04-01", expiresAt: "2025-04-01", status: "valid" },
    { id: "et10", employeeId: "e4", trainingId: "t5", completedAt: "2024-01-15", expiresAt: "2025-01-15", status: "expiring" },
    { id: "et11", employeeId: "e4", trainingId: "t3", completedAt: "2024-01-15", expiresAt: "2025-01-15", status: "expiring" },
    { id: "et12", employeeId: "e4", trainingId: "t2", completedAt: "2023-01-15", expiresAt: "2025-01-15", status: "expiring" },
    { id: "et13", employeeId: "e5", trainingId: "t1", completedAt: null, expiresAt: null, status: "pending" },
    { id: "et14", employeeId: "e5", trainingId: "t5", completedAt: null, expiresAt: null, status: "pending" },
    { id: "et15", employeeId: "e6", trainingId: "t1", completedAt: null, expiresAt: null, status: "pending" },
    { id: "et16", employeeId: "e6", trainingId: "t3", completedAt: null, expiresAt: null, status: "pending" },
    { id: "et17", employeeId: "e6", trainingId: "t5", completedAt: null, expiresAt: null, status: "pending" },
    { id: "et18", employeeId: "e7", trainingId: "t5", completedAt: "2024-04-01", expiresAt: "2025-04-01", status: "valid" },
    { id: "et19", employeeId: "e7", trainingId: "t3", completedAt: "2024-04-01", expiresAt: "2025-04-01", status: "valid" },
    { id: "et20", employeeId: "e7", trainingId: "t12", completedAt: "2024-02-01", expiresAt: "2026-02-01", status: "valid" },
    { id: "et21", employeeId: "e7", trainingId: "t9", completedAt: "2024-06-01", expiresAt: "2025-06-01", status: "valid" },
    { id: "et22", employeeId: "e8", trainingId: "t5", completedAt: "2024-09-01", expiresAt: "2025-09-01", status: "valid" },
    { id: "et23", employeeId: "e8", trainingId: "t13", completedAt: "2023-09-01", expiresAt: "2026-09-01", status: "valid" },
    { id: "et24", employeeId: "e9", trainingId: "t5", completedAt: "2023-10-15", expiresAt: "2024-10-15", status: "expired" },
    { id: "et25", employeeId: "e9", trainingId: "t3", completedAt: "2024-11-01", expiresAt: "2025-11-01", status: "valid" },
    { id: "et26", employeeId: "e10", trainingId: "t5", completedAt: "2024-03-01", expiresAt: "2025-03-01", status: "valid" },
    { id: "et27", employeeId: "e10", trainingId: "t3", completedAt: "2024-03-01", expiresAt: "2025-03-01", status: "valid" },
    { id: "et28", employeeId: "e11", trainingId: "t1", completedAt: "2024-02-01", expiresAt: "2025-02-01", status: "valid" },
    { id: "et29", employeeId: "e11", trainingId: "t5", completedAt: "2024-01-15", expiresAt: "2025-01-15", status: "expiring" },
    { id: "et30", employeeId: "e11", trainingId: "t2", completedAt: "2023-01-15", expiresAt: "2025-01-15", status: "expiring" },
    { id: "et31", employeeId: "e12", trainingId: "t5", completedAt: "2024-07-01", expiresAt: "2025-07-01", status: "valid" },
    { id: "et32", employeeId: "e12", trainingId: "t3", completedAt: "2024-07-01", expiresAt: "2025-07-01", status: "valid" },
    { id: "et33", employeeId: "e13", trainingId: "t7", completedAt: "2024-01-15", expiresAt: "2026-01-15", status: "valid" },
    { id: "et34", employeeId: "e13", trainingId: "t5", completedAt: "2024-01-15", expiresAt: "2025-01-15", status: "expiring" },
    { id: "et35", employeeId: "e13", trainingId: "t2", completedAt: "2024-01-15", expiresAt: "2026-01-15", status: "valid" },
    { id: "et36", employeeId: "e14", trainingId: "t5", completedAt: "2024-05-01", expiresAt: "2025-05-01", status: "valid" },
    { id: "et37", employeeId: "e14", trainingId: "t3", completedAt: "2024-05-01", expiresAt: "2025-05-01", status: "valid" },
    { id: "et38", employeeId: "e14", trainingId: "t14", completedAt: "2024-05-01", expiresAt: "2026-05-01", status: "valid" },
    { id: "et39", employeeId: "e15", trainingId: "t9", completedAt: "2023-12-01", expiresAt: "2024-12-01", status: "expiring" },
    { id: "et40", employeeId: "e15", trainingId: "t5", completedAt: "2024-06-01", expiresAt: "2025-06-01", status: "valid" },
    { id: "et41", employeeId: "e15", trainingId: "t11", completedAt: "2024-06-01", expiresAt: "2025-06-01", status: "valid" },
    { id: "et42", employeeId: "e16", trainingId: "t5", completedAt: null, expiresAt: null, status: "pending" },
    { id: "et43", employeeId: "e16", trainingId: "t13", completedAt: null, expiresAt: null, status: "pending" },
    { id: "et44", employeeId: "e17", trainingId: "t5", completedAt: "2024-02-01", expiresAt: "2025-02-01", status: "valid" },
    { id: "et45", employeeId: "e17", trainingId: "t3", completedAt: "2024-02-01", expiresAt: "2025-02-01", status: "valid" },
    { id: "et46", employeeId: "e19", trainingId: "t5", completedAt: "2024-11-01", expiresAt: "2025-11-01", status: "valid" },
    { id: "et47", employeeId: "e19", trainingId: "t3", completedAt: "2024-11-01", expiresAt: "2025-11-01", status: "valid" },
    { id: "et48", employeeId: "e19", trainingId: "t12", completedAt: "2023-11-01", expiresAt: "2025-11-01", status: "valid" },
    { id: "et49", employeeId: "e20", trainingId: "t5", completedAt: "2024-01-15", expiresAt: "2025-01-15", status: "expiring" },
    { id: "et50", employeeId: "e20", trainingId: "t6", completedAt: "2024-01-15", expiresAt: "2026-01-15", status: "valid" },
  ];

  const skillLevelNames = [
    "Anfänger",
    "Fortgeschritten",
    "Kompetent",
    "Experte",
    "Meister",
  ];

  const skillLevelDescriptions = [
    "Grundkenntnisse vorhanden, benötigt Anleitung",
    "Kann Aufgaben unter Aufsicht durchführen",
    "Arbeitet selbstständig, kennt alle Abläufe",
    "Kann andere anleiten und komplexe Probleme lösen",
    "Höchste Kompetenz, entwickelt Standards weiter",
  ];

  try {
    console.log("Inserting cost centers...");
    for (const cc of costCentersData) {
      await db.insert(costCenters).values(cc).onConflictDoNothing();
    }

    console.log("Inserting skills...");
    for (const s of skillsData) {
      await db.insert(skills).values(s).onConflictDoNothing();
    }

    console.log("Inserting skill levels...");
    for (const s of skillsData) {
      for (let level = 1; level <= 5; level++) {
        await db.insert(skillLevels).values({
          skillId: s.id,
          level,
          name: skillLevelNames[level - 1],
          description: skillLevelDescriptions[level - 1],
        }).onConflictDoNothing();
      }
    }

    console.log("Inserting trainings...");
    for (const t of trainingsData) {
      await db.insert(trainings).values(t).onConflictDoNothing();
    }

    console.log("Inserting employees...");
    for (const e of employeesData) {
      await db.insert(employees).values(e).onConflictDoNothing();
    }

    console.log("Inserting job profiles...");
    for (const jp of jobProfilesData) {
      await db.insert(jobProfiles).values(jp).onConflictDoNothing();
    }

    console.log("Inserting job profile skill requirements...");
    for (const req of jpSkillRequirementsData) {
      await db.insert(jobProfileSkillRequirements).values(req).onConflictDoNothing();
    }

    console.log("Inserting job profile training requirements...");
    for (const req of jpTrainingRequirementsData) {
      await db.insert(jobProfileTrainingRequirements).values(req).onConflictDoNothing();
    }

    console.log("Inserting employee job profiles...");
    for (const ejp of employeeJobProfilesData) {
      await db.insert(employeeJobProfiles).values(ejp).onConflictDoNothing();
    }

    console.log("Inserting employee skills...");
    for (const es of employeeSkillsData) {
      await db.insert(employeeSkills).values(es).onConflictDoNothing();
    }

    console.log("Inserting employee trainings...");
    for (const et of employeeTrainingsData) {
      await db.insert(employeeTrainings).values(et).onConflictDoNothing();
    }

    console.log("Seeding complete!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
