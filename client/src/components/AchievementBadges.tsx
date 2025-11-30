import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Shield,
  Layers,
  Trophy,
  GraduationCap,
  Star,
  Flame,
  Target,
  Award,
  Sparkles,
  Crown,
  Zap,
  Medal,
  type LucideIcon,
} from "lucide-react";

interface EmployeeSkill {
  id: string;
  skillId: string;
  name: string;
  level: number;
  maxLevel: number;
  isVerified: boolean;
  categoryId?: string;
  categoryName?: string;
}

interface EmployeeTraining {
  id: string;
  trainingId: string;
  name: string;
  status: "valid" | "expiring" | "expired" | "pending";
  completedAt: string | null;
  expiresAt: string | null;
  categoryId?: string;
  isSafetyTraining?: boolean;
}

interface EmployeeJobProfile {
  id: string;
  jobProfileId: string;
  name: string;
}

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  skills: EmployeeSkill[];
  trainings: EmployeeTraining[];
  jobProfiles: EmployeeJobProfile[];
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  borderColor: string;
  isEarned: boolean;
  progress?: number;
  progressText?: string;
}

interface AchievementBadgesProps {
  employee: Employee;
  overallFitPercent?: number;
  compact?: boolean;
}

const SAFETY_TRAINING_KEYWORDS = [
  "sicherheit",
  "brandschutz",
  "erste-hilfe",
  "erste hilfe",
  "arbeitsschutz",
  "gefahrgut",
  "uvv",
  "arbeitssicherheit",
];

export function AchievementBadges({ employee, overallFitPercent = 0, compact = false }: AchievementBadgesProps) {
  const achievements = useMemo((): Achievement[] => {
    const safetyTrainings = employee.trainings.filter(t => {
      const nameLower = t.name.toLowerCase();
      return SAFETY_TRAINING_KEYWORDS.some(keyword => nameLower.includes(keyword)) || t.isSafetyTraining;
    });

    const allSafetyValid = safetyTrainings.length > 0 && safetyTrainings.every(t => t.status === "valid");
    
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    const safetyChampionEligible = allSafetyValid && safetyTrainings.every(t => {
      if (!t.completedAt) return false;
      const completedDate = new Date(t.completedAt);
      return completedDate <= oneYearAgo;
    });

    const uniqueCategories = new Set<string>();
    employee.skills.forEach(skill => {
      if (skill.categoryId) {
        uniqueCategories.add(skill.categoryId);
      } else {
        const nameLower = skill.name.toLowerCase();
        if (nameLower.includes("schweiß")) uniqueCategories.add("schweissen");
        else if (nameLower.includes("gabelstapler") || nameLower.includes("lager")) uniqueCategories.add("logistik");
        else if (nameLower.includes("cnc") || nameLower.includes("maschine")) uniqueCategories.add("produktion");
        else if (nameLower.includes("qualität") || nameLower.includes("prüf")) uniqueCategories.add("qualitaet");
        else if (nameLower.includes("lkw") || nameLower.includes("fahr") || nameLower.includes("ladung")) uniqueCategories.add("transport");
        else if (nameLower.includes("kran")) uniqueCategories.add("hebetechnik");
        else if (nameLower.includes("elektr") || nameLower.includes("montage")) uniqueCategories.add("technik");
        else if (nameLower.includes("team") || nameLower.includes("schicht") || nameLower.includes("sap")) uniqueCategories.add("management");
        else uniqueCategories.add(`other-${skill.skillId}`);
      }
    });
    const allrounderEligible = uniqueCategories.size > 3;

    const topPerformerEligible = overallFitPercent >= 98;

    const maxLevelSkills = employee.skills.filter(s => s.level === s.maxLevel && s.isVerified);
    const mentorEligible = maxLevelSkills.length >= 3;

    const verifiedSkillsCount = employee.skills.filter(s => s.isVerified).length;
    const skillMasterEligible = verifiedSkillsCount >= 5;

    const validTrainings = employee.trainings.filter(t => t.status === "valid");
    const trainingProEligible = validTrainings.length >= 5;

    const highLevelSkillsCount = employee.skills.filter(s => s.level >= 4).length;
    const expertEligible = highLevelSkillsCount >= 3;

    const hasMultipleProfiles = employee.jobProfiles.length >= 2;

    return [
      {
        id: "safety-champion",
        name: "Sicherheits-Champion",
        description: safetyChampionEligible 
          ? "Alle Sicherheitsunterweisungen gültig & > 1 Jahr ununterbrochen" 
          : allSafetyValid 
            ? "Alle Sicherheitsunterweisungen gültig - bald 1 Jahr!"
            : `${safetyTrainings.filter(t => t.status === "valid").length}/${safetyTrainings.length} Sicherheitsunterweisungen gültig`,
        icon: Shield,
        color: "text-emerald-600 dark:text-emerald-400",
        bgColor: "bg-emerald-500/10",
        borderColor: "border-emerald-500/30",
        isEarned: safetyChampionEligible,
        progress: safetyTrainings.length > 0 
          ? Math.round((safetyTrainings.filter(t => t.status === "valid").length / safetyTrainings.length) * 100)
          : 0,
      },
      {
        id: "allrounder",
        name: "Allrounder",
        description: allrounderEligible 
          ? `Skills aus ${uniqueCategories.size} verschiedenen Bereichen` 
          : `Skills aus ${uniqueCategories.size}/4 Bereichen`,
        icon: Layers,
        color: "text-violet-600 dark:text-violet-400",
        bgColor: "bg-violet-500/10",
        borderColor: "border-violet-500/30",
        isEarned: allrounderEligible,
        progress: Math.min(100, Math.round((uniqueCategories.size / 4) * 100)),
      },
      {
        id: "top-performer",
        name: "Top-Performer",
        description: topPerformerEligible 
          ? `Gesamt-Fit von ${overallFitPercent}%` 
          : `Gesamt-Fit: ${overallFitPercent}% (Ziel: 98%)`,
        icon: Trophy,
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "bg-amber-500/10",
        borderColor: "border-amber-500/30",
        isEarned: topPerformerEligible,
        progress: Math.min(100, Math.round((overallFitPercent / 98) * 100)),
      },
      {
        id: "mentor",
        name: "Mentor",
        description: mentorEligible 
          ? `${maxLevelSkills.length} Skills auf Maximum - darf andere ausbilden` 
          : `${maxLevelSkills.length}/3 Skills auf Maximum`,
        icon: GraduationCap,
        color: "text-blue-600 dark:text-blue-400",
        bgColor: "bg-blue-500/10",
        borderColor: "border-blue-500/30",
        isEarned: mentorEligible,
        progress: Math.min(100, Math.round((maxLevelSkills.length / 3) * 100)),
      },
      {
        id: "skill-master",
        name: "Skill-Meister",
        description: skillMasterEligible 
          ? `${verifiedSkillsCount} verifizierte Qualifikationen` 
          : `${verifiedSkillsCount}/5 verifizierte Qualifikationen`,
        icon: Award,
        color: "text-orange-600 dark:text-orange-400",
        bgColor: "bg-orange-500/10",
        borderColor: "border-orange-500/30",
        isEarned: skillMasterEligible,
        progress: Math.min(100, Math.round((verifiedSkillsCount / 5) * 100)),
      },
      {
        id: "training-pro",
        name: "Schulungs-Profi",
        description: trainingProEligible 
          ? `${validTrainings.length} gültige Unterweisungen` 
          : `${validTrainings.length}/5 gültige Unterweisungen`,
        icon: Medal,
        color: "text-cyan-600 dark:text-cyan-400",
        bgColor: "bg-cyan-500/10",
        borderColor: "border-cyan-500/30",
        isEarned: trainingProEligible,
        progress: Math.min(100, Math.round((validTrainings.length / 5) * 100)),
      },
      {
        id: "expert",
        name: "Experte",
        description: expertEligible 
          ? `${highLevelSkillsCount} Skills mit Level 4+` 
          : `${highLevelSkillsCount}/3 Skills mit Level 4+`,
        icon: Zap,
        color: "text-pink-600 dark:text-pink-400",
        bgColor: "bg-pink-500/10",
        borderColor: "border-pink-500/30",
        isEarned: expertEligible,
        progress: Math.min(100, Math.round((highLevelSkillsCount / 3) * 100)),
      },
      {
        id: "multi-role",
        name: "Vielseitig",
        description: hasMultipleProfiles 
          ? `${employee.jobProfiles.length} Tätigkeitsprofile zugewiesen` 
          : "Mehrere Tätigkeitsprofile anstreben",
        icon: Crown,
        color: "text-indigo-600 dark:text-indigo-400",
        bgColor: "bg-indigo-500/10",
        borderColor: "border-indigo-500/30",
        isEarned: hasMultipleProfiles,
        progress: hasMultipleProfiles ? 100 : 50,
      },
    ];
  }, [employee, overallFitPercent]);

  const earnedAchievements = achievements.filter(a => a.isEarned);
  const unearnedAchievements = achievements.filter(a => !a.isEarned);

  if (compact) {
    if (earnedAchievements.length === 0) {
      return null;
    }

    return (
      <div className="flex items-center gap-1.5 flex-wrap" data-testid="achievement-badges-compact">
        {earnedAchievements.map(achievement => {
          const Icon = achievement.icon;
          return (
            <Tooltip key={achievement.id}>
              <TooltipTrigger asChild>
                <div
                  className={`h-7 w-7 rounded-full flex items-center justify-center ${achievement.bgColor} border ${achievement.borderColor} cursor-default transition-transform hover:scale-110`}
                  data-testid={`badge-${achievement.id}`}
                >
                  <Icon className={`h-3.5 w-3.5 ${achievement.color}`} />
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" className="max-w-xs">
                <div className="font-medium">{achievement.name}</div>
                <div className="text-xs text-muted-foreground">{achievement.description}</div>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4" data-testid="achievement-badges">
      {earnedAchievements.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <h4 className="text-sm font-medium">Errungene Auszeichnungen</h4>
            <Badge variant="secondary" className="text-[10px]">
              {earnedAchievements.length}
            </Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            {earnedAchievements.map(achievement => {
              const Icon = achievement.icon;
              return (
                <Tooltip key={achievement.id}>
                  <TooltipTrigger asChild>
                    <div
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg ${achievement.bgColor} border ${achievement.borderColor} cursor-default transition-all hover:scale-[1.02]`}
                      data-testid={`badge-${achievement.id}`}
                    >
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center bg-background/50`}>
                        <Icon className={`h-4 w-4 ${achievement.color}`} />
                      </div>
                      <div>
                        <div className={`text-sm font-medium ${achievement.color}`}>
                          {achievement.name}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {achievement.description}
                        </div>
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    Erreicht!
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </div>
      )}

      {unearnedAchievements.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Target className="h-4 w-4 text-muted-foreground" />
            <h4 className="text-sm font-medium text-muted-foreground">Nächste Ziele</h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {unearnedAchievements.map(achievement => {
              const Icon = achievement.icon;
              return (
                <Tooltip key={achievement.id}>
                  <TooltipTrigger asChild>
                    <div
                      className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30 border border-border/50 cursor-default opacity-60 hover:opacity-80 transition-opacity"
                      data-testid={`badge-locked-${achievement.id}`}
                    >
                      <div className="h-8 w-8 rounded-full flex items-center justify-center bg-muted/50">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-muted-foreground">
                          {achievement.name}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {achievement.progress !== undefined && (
                            <span className="font-medium">{achievement.progress}% </span>
                          )}
                          {achievement.description}
                        </div>
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" className="max-w-xs">
                    <div className="font-medium">So erreichst du das:</div>
                    <div className="text-xs">{achievement.description}</div>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </div>
      )}

      {earnedAchievements.length === 0 && unearnedAchievements.length === 0 && (
        <div className="text-center py-4 text-muted-foreground text-sm">
          Keine Auszeichnungen verfügbar
        </div>
      )}
    </div>
  );
}
