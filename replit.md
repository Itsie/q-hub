# Q-Hub Qualification Management System

## Overview

Q-Hub is an enterprise-grade qualification management system designed for tracking employee skills, skillsets, trainings, and certifications within large organizations. The system uses cost centers as the organizational structure and provides comprehensive tools for managing employee qualifications, comparing actual vs. required skills, and ensuring compliance with training requirements.

**Key Features:**
- Employee skill tracking with customizable proficiency levels (1-5)
- Custom skill level names per skill (e.g., "Anfänger", "Fortgeschritten", "Experte")
- Skill development history tracking in employee records
- Automatic skill assignment when assigning job profiles
- Skillset management (collections of skills defining roles/positions)
- Training and certification management with expiry tracking
- Skill and training matrix views for organization-wide visibility
- Bulk assignment capabilities for efficient mass operations
- Cost center-based organizational hierarchy
- Status tracking (valid, expiring, expired, pending)
- Distinction between verified and self-reported qualifications
- Risk Analysis (Klumpenrisiko) for key qualifications with successor suggestions
- Document management for qualification evidence (Qualifikationsnachweise)
- Talent Marketplace for project-based resource planning
- In-App Notification Center for alerts and updates
- Calendar Export (.ics) for training schedule integration with Outlook/Apple/Google
- Interactive Tutorials (driver.js) for guided onboarding

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework:** React with TypeScript using Vite as the build tool

**UI Component System:**
- shadcn/ui components (Radix UI primitives with custom styling)
- "new-york" style variant with neutral base color
- Custom component library for domain-specific elements (EmployeeCard, SkillCard, SkillMatrix, etc.)
- Responsive design with mobile-first approach

**Routing:**
- wouter for client-side routing
- Route definitions in App.tsx with sidebar navigation integration

**State Management:**
- TanStack Query (React Query) for server state management
- Local component state with React hooks
- No global state management library (uses composition and prop drilling)

**Styling Approach:**
- Tailwind CSS with extensive custom configuration
- CSS variables for theming (light/dark mode support)
- Custom utility classes for elevation effects (hover-elevate, active-elevate)
- Enterprise design system inspired by Linear, Vercel Dashboard, GitHub admin interfaces
- Typography: Inter font family for UI, JetBrains Mono for codes/IDs
- Data density prioritized over whitespace

**Key Design Patterns:**
- Card-based layouts for data display
- Matrix views for cross-referencing (employees × skills, employees × trainings)
- Badge system for status indicators with semantic colors
- Avatar system with color-coded fallbacks
- Filterable and searchable data tables
- Modal dialogs for create/edit operations

### Backend Architecture

**Server Framework:** Express.js with TypeScript

**API Design:**
- RESTful API architecture (routes prefixed with /api)
- JSON request/response format
- Currently uses in-memory storage (MemStorage class) as a placeholder
- Storage interface (IStorage) defined for future database integration

**Database Strategy:**
- Configured for PostgreSQL via Drizzle ORM
- Neon serverless PostgreSQL connection configured
- WebSocket support for Neon connections
- Migration system using drizzle-kit
- Schema defined in shared/schema.ts (currently minimal - only users table as placeholder)

**Session Management:**
- Express session support configured (connect-pg-simple for PostgreSQL-backed sessions)

**Build System:**
- Custom build script using esbuild for server bundling
- Vite for client bundling
- Separate production and development configurations
- HMR (Hot Module Replacement) in development via Vite middleware

### Data Model (Planned Architecture)

Based on design documents, the system requires these core entities:

**Organizational Structure:**
- Cost Centers (hierarchical with parent/child relationships)
- Employees (assigned to cost centers)

**Skills & Qualifications:**
- Skill Categories (business domains like Logistics, IT, Production)
- Skills (individual qualifications with flexible level systems)
- Skill Levels (customizable proficiency level names per skill, 1-5)
  - Each skill can have custom level names (e.g., "Anfänger", "Kompetent", "Meister")
  - Stored in `skillLevels` table with skillId, level (1-5), name, description
- Employee Skills (actual skill assignments with levels and verification status)
- Skill History (tracks all skill level changes for employee development)
  - Stored in `skillHistory` table
  - Records previousLevel, newLevel, changedAt, changedBy, reason, source
  - Source can be: "manual", "job_profile", "training", "assessment"

**Skillsets:**
- Skillsets (collections of required skills defining roles/positions)
- Skillset Versions (governance and change tracking)
- Skillset Skills (required skills with minimum levels)
- Employee Skillsets (skillset assignments to employees)

**Trainings & Certifications:**
- Trainings (courses/certifications with validity periods)
- Training Categories
- Employee Trainings (completion tracking with expiry dates)

**Restrictions (HR/Arbeitssicherheit):**
- Restrictions (id, name, description, isCritical, isActive)
  - Examples: Höhenangst, Rückenleiden, Führerscheinentzug, Herzschrittmacher
  - Critical restrictions trigger immediate alerts
- Employee Restrictions (id, employeeId, restrictionId, validFrom, validUntil, comment, addedBy, addedAt)
  - Tracks active and expired restrictions per employee
  - Time-limited restrictions with automatic expiry handling
- Skill Blocking: Skills have optional `blockedByRestrictionId` field
  - When an employee has an active restriction, blocked skills are displayed as crossed out
  - Example: "Höhenangst" (r1) blocks "Kranführung" (s12)
- Protected tab in EmployeeDetail for HR/Manager access only
- Audit logging for all restriction changes

**Talent Marketplace / Projects:**
- Projects (id, title, description, ownerId, status, requiredSkills, createdAt)
  - Status is a Zod enum: "open", "staffed", "closed"
  - ownerId references the project creator (typically a manager)
  - requiredSkills is an optional text field for skill requirements/summary
- Storage methods: createProject, getOpenProjects, updateProject

**Key Relationships:**
- Employees belong to Cost Centers
- Employees have Skills with Levels
- Employees are assigned Skillsets
- Employees complete Trainings
- Skillsets contain multiple Skills with requirements
- Skills have Categories and custom Levels
- Skills can be blocked by Restrictions
- Employees can have multiple active Restrictions
- Projects are created by managers (ownerId)

### External Dependencies

**Database:**
- Neon Serverless PostgreSQL (configured but not yet implemented)
- Drizzle ORM for type-safe database operations
- WebSocket support for Neon connections (using ws package)

**UI Component Libraries:**
- Radix UI primitives for accessible components (@radix-ui/react-*)
- cmdk for command palette functionality
- lucide-react for icons
- date-fns for date manipulation

**Form Management:**
- @hookform/resolvers for form validation
- drizzle-zod for schema validation
- zod for runtime type validation

**Styling:**
- Tailwind CSS with PostCSS
- class-variance-authority for component variants
- clsx and tailwind-merge for className composition

**Development Tools:**
- TypeScript for type safety
- Vite for fast development and building
- ESBuild for server bundling
- tsx for TypeScript execution in Node.js

**Google Fonts:**
- Inter font family for primary UI text
- JetBrains Mono for monospace elements (employee IDs, codes)

**Replit Specific:**
- @replit/vite-plugin-runtime-error-modal
- @replit/vite-plugin-cartographer (dev only)
- @replit/vite-plugin-dev-banner (dev only)

### API Integration Points

**Current State:**
- Full CRUD routes in server/routes.ts for all entities
- Storage interface with in-memory (MemStorage) and PostgreSQL (DatabaseStorage) implementations
- OpenAI integration for AI-powered features

**AI Endpoints (Talent Marketplace):**
- POST `/api/ai/match-candidates` - Find best employee matches for a project
  - Input: `{ projectId }` or `{ description }`
  - Output: Top 3 candidates with matchScore (0-100), matchingSkills, missingSkills, reasoning
- POST `/api/ai/match-projects-for-employee` - Find best project matches for an employee
  - Input: `{ employeeId }`
  - Output: Matching projects with matchScore, matchingSkills, developmentOpportunities, reasoning
- POST `/api/ai/analyze-requirements` - Analyze requirements and recommend employees
- POST `/api/ai/chat` - General Q-Hub assistant chat

**Planned Integration Needs:**
- Bulk assignment endpoints for mass operations
- Matrix data endpoints for skill/training overviews
- Import/export capabilities (planned xlsx support)
- Potential external HR system integration points

### Security & Governance

**Authentication:** 
- Basic user schema defined (username/password)
- No authentication currently implemented
- Session support configured but not active

**Data Governance:**
- Version tracking planned for skillsets
- Verification status distinction (self-reported vs. confirmed)
- Audit trail capabilities needed (not yet implemented)

**Validation:**
- Zod schemas for runtime validation
- Drizzle-zod for database schema validation
- Form validation via @hookform/resolvers