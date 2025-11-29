import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useTheme } from "@/components/ThemeProvider";
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Database,
  Palette,
  Globe,
  Save,
  Key,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Settings() {
  const { theme } = useTheme();

  return (
    <div className="space-y-6" data-testid="page-settings">
      <div>
        <h1 className="text-2xl font-semibold">Einstellungen</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Konto- und Anwendungseinstellungen verwalten
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4" />
                Profileinstellungen
              </CardTitle>
              <CardDescription>
                Persönliche Informationen aktualisieren
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first-name">Vorname</Label>
                  <Input id="first-name" defaultValue="Admin" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last-name">Nachname</Label>
                  <Input id="last-name" defaultValue="Benutzer" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-Mail</Label>
                <Input id="email" type="email" defaultValue="admin@firma.de" />
              </div>
              <div className="space-y-2">
                <Label>Rolle</Label>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">HR-Administrator</Badge>
                  <span className="text-xs text-muted-foreground">
                    Kontaktieren Sie die IT, um Ihre Rolle zu ändern
                  </span>
                </div>
              </div>
              <Button className="mt-2">
                <Save className="h-4 w-4 mr-2" />
                Änderungen speichern
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Bell className="h-4 w-4" />
                Benachrichtigungen
              </CardTitle>
              <CardDescription>
                Konfigurieren Sie, wie Sie Benachrichtigungen erhalten
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Ablaufende Unterweisungen</p>
                  <p className="text-xs text-muted-foreground">
                    Benachrichtigung bei bald ablaufenden Unterweisungen
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Neue Skill-Zuweisungen</p>
                  <p className="text-xs text-muted-foreground">
                    Benachrichtigungen für Schnellzuweisungen
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Selbsteinschätzungs-Anfragen</p>
                  <p className="text-xs text-muted-foreground">
                    Wenn Mitarbeiter Skill-Einschätzungen einreichen
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Wochenzusammenfassung</p>
                  <p className="text-xs text-muted-foreground">
                    Wöchentliche Qualifikations-Übersicht per E-Mail
                  </p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Sicherheit
              </CardTitle>
              <CardDescription>
                Sicherheitseinstellungen verwalten
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Passwort ändern</Label>
                <div className="flex gap-2">
                  <Input type="password" placeholder="Aktuelles Passwort" />
                  <Input type="password" placeholder="Neues Passwort" />
                  <Button variant="outline">
                    <Key className="h-4 w-4 mr-2" />
                    Aktualisieren
                  </Button>
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Zwei-Faktor-Authentifizierung</p>
                  <p className="text-xs text-muted-foreground">
                    Zusätzliche Sicherheitsebene hinzufügen
                  </p>
                </div>
                <Button variant="outline" size="sm">Aktivieren</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Palette className="h-4 w-4" />
                Erscheinungsbild
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Design</p>
                  <p className="text-xs text-muted-foreground">
                    {theme === "dark" ? "Dunkelmodus" : "Hellmodus"}
                  </p>
                </div>
                <ThemeToggle />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Sprache & Region
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Sprache</Label>
                <Select defaultValue="de">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="de">Deutsch</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Datumsformat</Label>
                <Select defaultValue="eu">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eu">TT.MM.JJJJ</SelectItem>
                    <SelectItem value="us">MM/TT/JJJJ</SelectItem>
                    <SelectItem value="iso">JJJJ-MM-TT</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Database className="h-4 w-4" />
                Daten & Export
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                Mitarbeiterdaten exportieren
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Qualifikations-Matrix exportieren
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Unterweisungsbericht exportieren
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
