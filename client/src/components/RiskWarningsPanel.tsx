import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, ChevronDown, ChevronRight, UserPlus, Users, Target, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import type { RiskAnalysisResult, SkillRisk } from "@shared/schema";
import { useState } from "react";

interface RiskWarningsPanelProps {
  costCenterId?: string;
  compact?: boolean;
}

export function RiskWarningsPanel({ costCenterId, compact = false }: RiskWarningsPanelProps) {
  const [expandedRisks, setExpandedRisks] = useState<Set<string>>(new Set());

  const queryUrl = costCenterId 
    ? `/api/risk-analysis?costCenterId=${costCenterId}` 
    : "/api/risk-analysis";
  
  const { data: analysis, isLoading } = useQuery<RiskAnalysisResult>({
    queryKey: [queryUrl],
  });

  const toggleRisk = (riskKey: string) => {
    setExpandedRisks(prev => {
      const next = new Set(prev);
      if (next.has(riskKey)) {
        next.delete(riskKey);
      } else {
        next.add(riskKey);
      }
      return next;
    });
  };

  if (isLoading) {
    return (
      <Card data-testid="risk-panel-loading">
        <CardHeader className="pb-3">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-64 mt-1" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!analysis || analysis.totalRisks === 0) {
    return (
      <Card data-testid="risk-panel-empty" className="border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="h-4 w-4 text-green-600" />
            Klumpenrisiko-Analyse
          </CardTitle>
          <CardDescription className="text-green-700 dark:text-green-400">
            Keine kritischen Skill-Abhängigkeiten gefunden. Alle Schlüsselqualifikationen sind ausreichend abgedeckt.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (compact) {
    return (
      <Card data-testid="risk-panel-compact" className="border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Klumpenrisiko-Warnungen
            </CardTitle>
            <div className="flex items-center gap-2">
              {analysis.criticalRisks > 0 && (
                <Badge variant="destructive" data-testid="badge-critical-count">
                  {analysis.criticalRisks} kritisch
                </Badge>
              )}
              {analysis.warningRisks > 0 && (
                <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" data-testid="badge-warning-count">
                  {analysis.warningRisks} Warnung{analysis.warningRisks !== 1 ? "en" : ""}
                </Badge>
              )}
            </div>
          </div>
          <CardDescription className="text-xs">
            Kritische Skills, die nur von wenigen Mitarbeitern beherrscht werden. 
            Bei Ausfall dieser Personen droht Wissensverlust.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground">
            {analysis.totalRisks} Skill{analysis.totalRisks !== 1 ? "s" : ""} mit unzureichender Abdeckung gefunden.
          </p>
        </CardContent>
      </Card>
    );
  }

  const groupedByCostCenter = analysis.risks.reduce((acc, risk) => {
    if (!acc[risk.costCenterId]) {
      acc[risk.costCenterId] = {
        name: risk.costCenterName,
        risks: []
      };
    }
    acc[risk.costCenterId].risks.push(risk);
    return acc;
  }, {} as Record<string, { name: string; risks: SkillRisk[] }>);

  return (
    <Card data-testid="risk-panel" className="border-amber-200 dark:border-amber-900">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Klumpenrisiko-Analyse
            </CardTitle>
            <CardDescription>
              Skills mit unzureichender Personalabdeckung (weniger als 2 Experten)
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {analysis.criticalRisks > 0 && (
              <Badge variant="destructive" data-testid="badge-critical-total">
                {analysis.criticalRisks} kritisch
              </Badge>
            )}
            {analysis.warningRisks > 0 && (
              <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" data-testid="badge-warning-total">
                {analysis.warningRisks} Warnung{analysis.warningRisks !== 1 ? "en" : ""}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(groupedByCostCenter).map(([ccId, { name, risks }]) => (
          <div key={ccId} className="space-y-2" data-testid={`risk-group-${ccId}`}>
            <h4 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4" />
              {name}
              <Badge variant="outline" className="text-xs">
                {risks.length} Risiko{risks.length !== 1 ? "s" : ""}
              </Badge>
            </h4>
            <div className="space-y-2 pl-6">
              {risks.map((risk) => {
                const riskKey = `${ccId}-${risk.skillId}`;
                const isExpanded = expandedRisks.has(riskKey);

                return (
                  <Collapsible key={riskKey} open={isExpanded} onOpenChange={() => toggleRisk(riskKey)}>
                    <div 
                      className={`rounded-lg border p-3 ${
                        risk.riskLevel === "critical" 
                          ? "border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20" 
                          : "border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20"
                      }`}
                      data-testid={`risk-item-${risk.skillId}`}
                    >
                      <CollapsibleTrigger asChild>
                        <button className="w-full text-left">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                {isExpanded ? (
                                  <ChevronDown className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                                ) : (
                                  <ChevronRight className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                                )}
                                <span className="font-medium text-sm">{risk.skillName}</span>
                                <Badge variant="outline" className="text-xs">
                                  {risk.skillCategory}
                                </Badge>
                              </div>
                              <p className={`text-xs mt-1 ml-6 ${
                                risk.riskLevel === "critical" ? "text-red-700 dark:text-red-400" : "text-amber-700 dark:text-amber-400"
                              }`}>
                                {risk.recommendation}
                              </p>
                            </div>
                            <Badge 
                              variant={risk.riskLevel === "critical" ? "destructive" : "secondary"}
                              className={risk.riskLevel === "warning" ? "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200" : ""}
                            >
                              {risk.holderCount === 0 ? "Kein Experte" : `${risk.holderCount} Experte`}
                            </Badge>
                          </div>
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="mt-3 ml-6 space-y-3">
                          {risk.currentHolders.length > 0 && (
                            <div>
                              <h5 className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                Aktuelle Experten ({risk.currentHolders.length})
                              </h5>
                              <div className="flex flex-wrap gap-1">
                                {risk.currentHolders.map(holder => (
                                  <Link key={holder.id} href={`/employees/${holder.id}`}>
                                    <Badge 
                                      variant="outline" 
                                      className="hover-elevate cursor-pointer"
                                      data-testid={`holder-${holder.id}`}
                                    >
                                      {holder.firstName} {holder.lastName}
                                      <span className="ml-1 text-muted-foreground">Lv.{holder.level}</span>
                                      {holder.isVerified && <span className="ml-1 text-green-600">✓</span>}
                                    </Badge>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}

                          {risk.successorCandidates.length > 0 && (
                            <div>
                              <h5 className="text-xs font-medium text-muted-foreground mb-1 flex items-center gap-1">
                                <UserPlus className="h-3 w-3" />
                                Potenzielle Nachfolger ({risk.successorCandidates.length})
                              </h5>
                              <div className="flex flex-wrap gap-1">
                                {risk.successorCandidates.map(candidate => (
                                  <Link key={candidate.id} href={`/employees/${candidate.id}`}>
                                    <Badge 
                                      variant="secondary" 
                                      className="hover-elevate cursor-pointer"
                                      data-testid={`successor-${candidate.id}`}
                                    >
                                      {candidate.firstName} {candidate.lastName}
                                      <span className="ml-1 text-muted-foreground">Lv.{candidate.currentLevel}</span>
                                      <ArrowRight className="h-3 w-3 mx-1" />
                                      <span className="text-green-600">Lv.3</span>
                                    </Badge>
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}

                          {risk.successorCandidates.length === 0 && risk.holderCount < 2 && (
                            <p className="text-xs text-muted-foreground italic">
                              Keine Mitarbeiter mit Grundkenntnissen (Level 2) gefunden. 
                              Erwägen Sie Schulungsmaßnahmen für diesen Skill.
                            </p>
                          )}

                          <div className="pt-2">
                            <Link href={`/skills`}>
                              <Button size="sm" variant="outline" className="text-xs" data-testid={`action-plan-${risk.skillId}`}>
                                <Target className="h-3 w-3 mr-1" />
                                Nachfolge planen
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                );
              })}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
