import { useDisplaySettings } from "@/contexts/DisplaySettingsContext";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Settings2,
  Maximize2,
  Minimize2,
  Monitor,
  Table2,
} from "lucide-react";

interface DisplaySettingsProps {
  variant?: "popover" | "inline";
}

export function DisplaySettings({ variant = "popover" }: DisplaySettingsProps) {
  const { compactMode, setCompactMode } = useDisplaySettings();

  const content = (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-md bg-muted/50 flex items-center justify-center">
            {compactMode ? (
              <Minimize2 className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Maximize2 className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
          <div>
            <Label htmlFor="compact-mode" className="text-sm font-medium cursor-pointer">
              Kompaktmodus
            </Label>
            <p className="text-xs text-muted-foreground">
              Reduziert Abstände in Tabellen und Matrizen
            </p>
          </div>
        </div>
        <Switch
          id="compact-mode"
          checked={compactMode}
          onCheckedChange={setCompactMode}
          data-testid="switch-compact-mode"
        />
      </div>

      <Separator />

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Table2 className="h-3.5 w-3.5" />
          <span>Datendichte</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className={`p-2 rounded-md border text-center text-xs transition-colors ${
            !compactMode 
              ? "border-primary bg-primary/5 text-primary" 
              : "border-border bg-muted/30 text-muted-foreground"
          }`}>
            <Monitor className="h-4 w-4 mx-auto mb-1" />
            Normal
          </div>
          <div className={`p-2 rounded-md border text-center text-xs transition-colors ${
            compactMode 
              ? "border-primary bg-primary/5 text-primary" 
              : "border-border bg-muted/30 text-muted-foreground"
          }`}>
            <Minimize2 className="h-4 w-4 mx-auto mb-1" />
            Kompakt
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground">
          Der Kompaktmodus zeigt mehr Daten pro Bildschirm an
        </p>
      </div>
    </div>
  );

  if (variant === "inline") {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Settings2 className="h-4 w-4" />
            Anzeigeeinstellungen
          </CardTitle>
        </CardHeader>
        <CardContent>
          {content}
        </CardContent>
      </Card>
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" data-testid="button-display-settings">
          <Settings2 className="h-4 w-4" />
          <span className="sr-only">Anzeigeeinstellungen</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72" align="end">
        <div className="space-y-2">
          <h4 className="font-medium text-sm">Anzeigeeinstellungen</h4>
          <Separator />
          {content}
        </div>
      </PopoverContent>
    </Popover>
  );
}
