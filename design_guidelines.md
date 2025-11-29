# Design Guidelines: Enterprise Qualification Management System

## Design Approach
**Reference-Based with System Foundation:** Drawing from enterprise admin tools like Linear, Vercel Dashboard, and GitHub's admin interfaces, combined with shadcn/ui's design system. The provided mockups establish a sophisticated, data-dense aesthetic optimized for professional internal use.

## Core Design Principles
1. **Data Density Over Whitespace** - Maximize information display without clutter
2. **Professional Utility** - Function-first with refined visual polish
3. **Hierarchy Through Typography** - Clear information architecture using type scale
4. **Status-Driven Color** - Semantic color use for statuses, badges, and indicators

---

## Typography System

**Font Family:** Inter (via Google Fonts CDN)
- Primary: Inter, system-ui, sans-serif
- Monospace: 'JetBrains Mono' for employee IDs, codes

**Type Scale:**
- Page Headers: text-2xl font-semibold (24px)
- Section Headers: text-lg font-medium (18px)
- Data Table Headers: text-sm font-medium uppercase tracking-wide
- Body Text: text-sm (14px)
- Secondary Text: text-xs text-muted-foreground (12px)
- Metrics/Stats: text-3xl font-bold (30px)

**Hierarchy Rules:**
- All page titles: font-semibold
- Table headers: font-medium, uppercase, letter-spacing
- Data cells: font-normal
- Status labels: font-medium, small caps

---

## Layout System

**Spacing Primitives:** Use Tailwind units: 2, 3, 4, 6, 8, 12
- Component padding: p-4 to p-6
- Section gaps: gap-6 to gap-8
- Card spacing: p-6
- Table cell padding: px-3 py-2 (compact) or px-4 py-3 (comfortable)

**Grid Structure:**
- Main app: Fixed sidebar (240px) + flex-1 main content
- Matrix views: CSS Grid with auto-fit columns, sticky headers
- Filters: Horizontal flex layout with gap-3
- Forms: Two-column grid on desktop (grid-cols-2), single on mobile

**Container Constraints:**
- Page content: max-w-none (full width for data density)
- Modals/Dialogs: max-w-2xl to max-w-4xl depending on content
- Form sections: max-w-3xl

---

## Component Library

### Navigation
**Sidebar (Primary)**
- Fixed left, full height, w-60
- Logo area at top (h-16)
- Navigation items with icons (Lucide icons via CDN)
- Active state: subtle background + accent border-left
- Grouped sections with dividers
- Bottom user profile/settings section

**Top Bar**
- h-16, border-bottom
- Contains: breadcrumbs, global search, theme toggle, user menu
- Sticky positioning for context retention

### Data Display
**Tables/Matrices**
- Sticky headers (position-sticky top-0)
- Zebra striping optional for readability
- Row hover states with subtle background change
- Compact density for data-heavy views
- Horizontal scroll for wide matrices
- Fixed first column for employee names in matrices

**Cards**
- Rounded corners (rounded-lg)
- Subtle border (border)
- Consistent padding (p-6)
- Header section with title + actions
- Use for grouped data, stats dashboards

**Badges/Status Indicators**
- Pill shape (rounded-full px-3 py-1)
- Semantic colors: green (valid), yellow (expiring), red (expired), blue (in progress)
- Font: text-xs font-medium
- Icon + text combination where appropriate

**Skill Level Displays**
- Star rating system (★★★★☆) for visual levels
- Numeric badges for level numbers
- Color intensity gradients for level proficiency
- Tooltips showing level descriptions

### Forms & Inputs
**Form Layout**
- Label above input (vertical stacking)
- Helper text below inputs (text-xs text-muted-foreground)
- Error states with red border + error message
- Required field indicators (*)

**Input Components (shadcn/ui)**
- Text inputs: h-10, rounded-md border
- Select dropdowns: Combobox for searchable, Select for standard
- Multi-select: Command component with checkboxes
- Date pickers: Popover + Calendar component
- Toggle switches for boolean values

**Bulk Actions Interface**
- Multi-step wizard pattern (Step 1: Select Employees → Step 2: Choose Skills → Step 3: Review & Assign)
- Progress indicator at top
- Large checkbox selection for employees/skills
- Selected count badge
- Preview panel showing assignment summary

### Filtering & Search
**Filter Bar**
- Horizontal layout with gap-3
- Popover-based filter menus (shadcn Popover)
- Active filter badges with dismiss (x) button
- "Clear all filters" action when multiple active
- Filter count indicators

**Global Search**
- Command palette (Cmd+K) for power users
- Instant results with categorized sections
- Keyboard navigation support

### Dialogs & Modals
**Size Variants:**
- Small: max-w-md (confirmations)
- Medium: max-w-2xl (forms)
- Large: max-w-4xl (complex wizards, matrix previews)
- Full: Near full-screen for detailed editing

**Structure:**
- Header with title + close button
- Scrollable content area
- Sticky footer with actions (Cancel/Save pattern)

### Visualization Elements
**Tree View (Cost Centers)**
- Expandable/collapsible nodes
- Indent levels using pl-4 per depth
- Chevron icons for expand/collapse
- Subtle connector lines

**Progress Indicators**
- Circular for fit percentage (0-100%)
- Linear bars for skill coverage
- Color-coded: <60% red, 60-80% yellow, 80-100% green

**Matrix Cells**
- Compact design (min-w-24)
- Center-aligned content
- Color backgrounds for status (subtle opacity)
- Hover shows detailed tooltip

---

## Interaction Patterns

**Hover States:**
- Table rows: subtle background change
- Cards: border color intensifies
- Buttons: background darkens/lightens slightly

**Loading States:**
- Skeleton loaders for tables (shimmer effect)
- Spinner for button actions
- Progress bar for bulk operations

**Empty States:**
- Centered icon + message + CTA
- Illustrations optional for major sections
- Helpful suggestions for next steps

**Toasts/Notifications:**
- Top-right positioning
- Auto-dismiss after 3-5 seconds
- Success (green), Warning (yellow), Error (red), Info (blue)
- Action buttons for undo where applicable

---

## Accessibility Implementation
- ARIA labels on all interactive elements
- Keyboard navigation throughout (Tab, Shift+Tab, Enter, Escape)
- Focus rings visible and prominent (ring-2 ring-offset-2)
- Color contrast meeting WCAG AA standards
- Screen reader announcements for dynamic updates

---

## Icons
**Library:** Lucide Icons (via CDN)
- Navigation: Home, Users, Award, Building2, Settings, ChevronDown
- Actions: Plus, Edit, Trash2, Download, Upload, Filter
- Status: CheckCircle2, AlertCircle, XCircle, Clock
- Matrix: Star, Award, Trophy
- Size: w-4 h-4 for inline, w-5 h-5 for buttons, w-6 h-6 for headers

---

## Responsive Behavior
**Breakpoints:**
- Mobile: Base styles, single column
- Tablet (md: 768px): Two-column grids, sidebar collapses to icon-only or drawer
- Desktop (lg: 1024px): Full sidebar, multi-column layouts
- Large (xl: 1280px): Optimal matrix display, more columns visible

**Mobile Adaptations:**
- Sidebar becomes bottom sheet or drawer
- Tables switch to card-based stacked views
- Filter bar collapses to dropdown menu
- Horizontal scrolling for matrices preserved

---

## Images
**Not applicable** - This is a data-driven internal admin application. No hero images or marketing photography needed. Focus on data visualization, icons, and UI components.