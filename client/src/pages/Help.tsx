import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  HelpCircle,
  Search,
  BookOpen,
  MessageCircle,
  Mail,
  ExternalLink,
  Award,
  Users,
  Layers,
  Grid3X3,
  GraduationCap,
  Sparkles,
} from "lucide-react";

const faqItems = [
  {
    question: "How do I add a new skill to an employee?",
    answer: "Navigate to the Employees page, click on an employee card, then go to the 'Skills' tab. Click 'Add Skill' to assign a new skill with a specific level. You can also use the Bulk Assignment feature to add skills to multiple employees at once.",
  },
  {
    question: "What's the difference between Skills and Skillsets?",
    answer: "Skills are individual qualifications (e.g., 'Forklift Operation', 'First Aid'). Skillsets are collections of skills that define a role or activity profile (e.g., 'Warehouse Operator' which might require multiple skills). Employees can have individual skills and be assigned to skillsets.",
  },
  {
    question: "How does the qualification fit percentage work?",
    answer: "The fit percentage compares an employee's actual skills (IST) against the required skills in their assigned skillset (SOLL). A skill is 'fulfilled' if the employee's level meets or exceeds the minimum required level. The percentage shows how many requirements are met.",
  },
  {
    question: "What do the training status colors mean?",
    answer: "Green (Valid): Training is current and not expiring soon. Yellow (Expiring): Training will expire within 30 days. Red (Expired): Training has already expired. Blue (Pending): Training has been assigned but not yet completed.",
  },
  {
    question: "How do I bulk assign trainings to employees?",
    answer: "Go to the Bulk Assignment page, select the 'Trainings' tab. Choose a training from the list, select the employees you want to assign it to, and click 'Assign Training'. All selected employees will receive the training record.",
  },
  {
    question: "What's the difference between VERIFIED and SELF_REPORTED skills?",
    answer: "SELF_REPORTED skills are ones the employee has claimed themselves. VERIFIED skills have been confirmed by a manager or HR. Only verified skills are typically counted for official qualification checks and compliance requirements.",
  },
];

const quickLinks = [
  { title: "Skill Catalog", description: "Browse and manage all skills", icon: Award, href: "/skills" },
  { title: "Employee Directory", description: "Find and manage employees", icon: Users, href: "/employees" },
  { title: "Skillset Templates", description: "Define role profiles", icon: Layers, href: "/skillsets" },
  { title: "Skill Matrix", description: "Overview of qualifications", icon: Grid3X3, href: "/matrix/skills" },
  { title: "Training Matrix", description: "Track certifications", icon: GraduationCap, href: "/matrix/trainings" },
  { title: "Bulk Assignment", description: "Mass updates", icon: Sparkles, href: "/bulk-assign" },
];

export default function Help() {
  return (
    <div className="space-y-6" data-testid="page-help">
      <div>
        <h1 className="text-2xl font-semibold">Help Center</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Find answers and learn how to use QualifyPro
        </p>
      </div>

      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search for help topics..."
          className="pl-9"
          data-testid="input-search-help"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <HelpCircle className="h-4 w-4" />
                Frequently Asked Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqItems.map((item, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-sm text-left">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Quick Links
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {quickLinks.map((link) => (
                  <a
                    key={link.title}
                    href={link.href}
                    className="p-3 rounded-lg border hover-elevate transition-colors block"
                  >
                    <link.icon className="h-5 w-5 text-primary mb-2" />
                    <p className="text-sm font-medium">{link.title}</p>
                    <p className="text-xs text-muted-foreground">{link.description}</p>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Contact Support
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Can't find what you're looking for? Our support team is here to help.
              </p>
              <Button className="w-full">
                <Mail className="h-4 w-4 mr-2" />
                Contact Support
              </Button>
              <div className="text-center text-xs text-muted-foreground">
                Average response time: 2-4 hours
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Resources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <BookOpen className="h-4 w-4 mr-2" />
                User Guide
                <ExternalLink className="h-3 w-3 ml-auto" />
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <BookOpen className="h-4 w-4 mr-2" />
                Video Tutorials
                <ExternalLink className="h-3 w-3 ml-auto" />
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <BookOpen className="h-4 w-4 mr-2" />
                API Documentation
                <ExternalLink className="h-3 w-3 ml-auto" />
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">System Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                <span className="text-sm">All systems operational</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Last checked: Just now
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
