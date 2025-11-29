import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SkillCard } from "@/components/SkillCard";
import { SkillLevelBadge } from "@/components/SkillLevelBadge";
import {
  Search,
  Filter,
  Plus,
  Award,
  Star,
  Users,
  X,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

// todo: remove mock functionality
const mockSkills = [
  {
    id: "1",
    name: "Forklift Operation",
    description: "Certified operation of industrial forklifts including loading, unloading, and safe maneuvering in warehouse environments.",
    category: "Logistics",
    validityMonths: 24,
    isGlobal: true,
    levels: [
      { id: "1", name: "Beginner", sortOrder: 1 },
      { id: "2", name: "Basic", sortOrder: 2 },
      { id: "3", name: "Intermediate", sortOrder: 3 },
      { id: "4", name: "Advanced", sortOrder: 4 },
      { id: "5", name: "Expert", sortOrder: 5 },
    ],
    employeeCount: 89,
  },
  {
    id: "2",
    name: "First Aid",
    description: "Basic first aid and emergency response skills including CPR, wound care, and emergency protocols.",
    category: "Safety",
    validityMonths: 12,
    isGlobal: true,
    levels: [
      { id: "1", name: "Basic", sortOrder: 1 },
      { id: "2", name: "Certified", sortOrder: 2 },
      { id: "3", name: "Advanced", sortOrder: 3 },
    ],
    employeeCount: 156,
  },
  {
    id: "3",
    name: "Hazardous Materials",
    description: "Handling, storage, and transportation of hazardous materials according to safety regulations.",
    category: "Safety",
    validityMonths: 12,
    isGlobal: true,
    levels: [
      { id: "1", name: "Awareness", sortOrder: 1 },
      { id: "2", name: "Operations", sortOrder: 2 },
      { id: "3", name: "Technician", sortOrder: 3 },
      { id: "4", name: "Specialist", sortOrder: 4 },
    ],
    employeeCount: 42,
  },
  {
    id: "4",
    name: "Quality Control",
    description: "Quality assurance and control procedures for manufacturing and production processes.",
    category: "Production",
    isGlobal: true,
    levels: [
      { id: "1", name: "Level 1", sortOrder: 1 },
      { id: "2", name: "Level 2", sortOrder: 2 },
      { id: "3", name: "Level 3", sortOrder: 3 },
      { id: "4", name: "Level 4", sortOrder: 4 },
      { id: "5", name: "Level 5", sortOrder: 5 },
    ],
    employeeCount: 67,
  },
  {
    id: "5",
    name: "SAP Operations",
    description: "Enterprise resource planning system operation and management.",
    category: "IT",
    isGlobal: true,
    levels: [
      { id: "1", name: "User", sortOrder: 1 },
      { id: "2", name: "Power User", sortOrder: 2 },
      { id: "3", name: "Administrator", sortOrder: 3 },
    ],
    employeeCount: 34,
  },
  {
    id: "6",
    name: "Welding",
    description: "Metal welding techniques including MIG, TIG, and arc welding.",
    category: "Production",
    validityMonths: 36,
    isGlobal: false,
    levels: [
      { id: "1", name: "Apprentice", sortOrder: 1 },
      { id: "2", name: "Journeyman", sortOrder: 2 },
      { id: "3", name: "Master", sortOrder: 3 },
    ],
    employeeCount: 28,
  },
];

const categories = ["All", "Logistics", "Safety", "Production", "IT"];

export default function Skills() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSkill, setSelectedSkill] = useState<typeof mockSkills[0] | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const filteredSkills = mockSkills.filter((skill) => {
    const matchesSearch = skill.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || skill.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryCounts = mockSkills.reduce((acc, skill) => {
    acc[skill.category] = (acc[skill.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6" data-testid="page-skills">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Skill Catalog</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage organizational skills and qualifications
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-skill">
          <Plus className="h-4 w-4 mr-2" />
          Create Skill
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Badge
            key={cat}
            variant={selectedCategory === cat ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
            {cat !== "All" && categoryCounts[cat] && (
              <span className="ml-1.5 text-[10px] opacity-70">({categoryCounts[cat]})</span>
            )}
          </Badge>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search skills..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
            data-testid="input-search-skills"
          />
        </div>
        <Badge variant="secondary" className="text-xs">
          {filteredSkills.length} skills
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredSkills.map((skill) => (
          <SkillCard
            key={skill.id}
            {...skill}
            onEdit={() => console.log("Edit skill:", skill.id)}
            onClick={() => setSelectedSkill(skill)}
          />
        ))}
      </div>

      <Dialog open={!!selectedSkill} onOpenChange={() => setSelectedSkill(null)}>
        <DialogContent className="max-w-lg">
          {selectedSkill && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-primary/10">
                    <Award className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <DialogTitle>{selectedSkill.name}</DialogTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {selectedSkill.category}
                      </Badge>
                      {selectedSkill.isGlobal ? (
                        <Badge variant="secondary" className="text-xs">Global</Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs">Cost Center Specific</Badge>
                      )}
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {selectedSkill.description}
                </p>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-500" />
                    Level Definitions
                  </h4>
                  <div className="space-y-2">
                    {selectedSkill.levels.map((level, idx) => (
                      <div
                        key={level.id}
                        className="flex items-center justify-between p-2 rounded-md bg-muted/30"
                      >
                        <span className="text-sm">{level.name}</span>
                        <SkillLevelBadge
                          level={level.sortOrder}
                          maxLevel={selectedSkill.levels.length}
                          size="sm"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{selectedSkill.employeeCount} employees have this skill</span>
                  </div>
                  {selectedSkill.validityMonths && (
                    <Badge variant="outline" className="text-xs">
                      Validity: {selectedSkill.validityMonths} months
                    </Badge>
                  )}
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedSkill(null)}>
                  Close
                </Button>
                <Button>
                  Edit Skill
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create New Skill</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="skill-name">Skill Name</Label>
              <Input id="skill-name" placeholder="Enter skill name" data-testid="input-skill-name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-category">Category</Label>
              <Select>
                <SelectTrigger data-testid="select-skill-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.filter(c => c !== "All").map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-description">Description</Label>
              <Textarea
                id="skill-description"
                placeholder="Describe the skill..."
                className="resize-none"
                data-testid="textarea-skill-description"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-validity">Validity Period (months)</Label>
              <Input
                id="skill-validity"
                type="number"
                placeholder="Leave empty for no expiry"
                data-testid="input-skill-validity"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              console.log("Create skill");
              setIsCreateDialogOpen(false);
            }}>
              Create Skill
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
