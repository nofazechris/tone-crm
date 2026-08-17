# Spala CRM — Product Requirements Document (PRD)

Version: 1.0 · Platform: Web Application · Backend: Spala (project **spala-crm**, `shared.spala.ai/p22aa4`)

> Full PRD as provided by the product owner. This is the source of truth for the build.
> Backend resources (models, auth, endpoints, logic) are built through the Spala project MCP;
> the Next.js app in this repo is the frontend that consumes the published Spala API.

---

## Product Vision
Spala CRM is a modern CRM for managing the entire sales lifecycle in one clean, fast, minimal workspace — tracking leads, customers, projects, follow-ups, meetings, and sales opportunities. Design language blends the simplicity of Linear, the organization of Notion, and the CRM workflow of Attio and HubSpot.

## Design Philosophy
Simplicity, speed, clarity, accessibility, minimalism, smooth interactions, generous spacing, clean typography. Never cluttered; every screen has breathing room; subtle animations; instant loads.

## Global Layout
Three-panel layout: **Sidebar | Main Workspace | Right Utility Panel**. Sidebar always visible; top nav fixed; workspace changes per page; right panel is contextual.

### Sidebar Navigation
Dashboard, Pipeline, Contacts, Companies, Projects, Tasks, Calendar, Reports, Inbox, Notifications, Settings. Active page highlighted. Collapsible to icon mode with hover labels.

### Top Navigation
Current date, global search, Quick Create button, notifications, workspace switcher, user profile. Quick Create opens a floating menu to create: Deal, Contact, Company, Project, Task, Meeting, Note.

## Dashboard (homepage)
- **KPI Cards:** Open Pipeline, Forecast Revenue, Revenue Won, Revenue Lost, Average Deal Size, Deals Closing This Month, Conversion Rate, New Leads. Each: title, large value, % change, mini trend, hover tooltip.
- **Revenue Graph:** interactive, Weekly/Monthly/Quarterly/Yearly, hover exact values.
- **Pipeline Overview:** horizontal per-stage summary (name, deal count, combined value); click to filter.
- **Recent Activity:** timeline (deal created/won/lost, task completed, meeting scheduled, comment added, project updated) with avatar, action, timestamp, related record.
- **Upcoming Follow-ups:** reminders (contact, company, date, time, priority, description); mark complete inline.

## Global Search
Available everywhere, instant results, fuzzy matching, covers Deals/Contacts/Companies/Projects/Tasks/Meetings/Notes/Files. Shortcut CTRL/CMD + K.

## Pipeline (Kanban)
Default stages: New, Qualified, Proposal, Negotiation, Won, Lost. Unlimited custom stages. Header: name, deal count, total value, filter, sort, view options, add deal.

### Deal Card
Deal name, company, primary contact, deal value, priority badge, expected close date, assigned user, tags. Hover quick actions: Open, Edit, Move, Assign, Archive, Delete, Duplicate. Draggable with natural animations and placeholder indicators; instant board updates.

### Deal Details
Sections: Overview, Timeline, Notes, Emails, Meetings, Tasks, Files, Products, Comments, Activity. Inline editable, no unnecessary reloads.

## Contacts
Table + Grid views. Columns: avatar, name, company, email, phone, status, owner, last activity. Create/Edit/Delete/Archive/Merge duplicates/Search/Filter/Sort/Export.

### Contact Profile
Basic info, communication history, notes, tasks, deals, meetings, projects, files, timeline, recent activity. Profile photo at top.

## Companies
List: logo, company name, industry, employees, revenue, owner, status, website, last contacted. Company page: Overview, Contacts, Deals, Projects, Files, Notes, Timeline, Activity.

## Tasks
Views: List, Board, Calendar. Fields: title, description, priority, status, due date, assignee, related deal, related contact, checklist, attachments. Complete/Duplicate/Assign/Move/Delete/Comment/Search/Filter/Sort.

## Calendar
Meetings, calls, deadlines, tasks. Day/Week/Month/Agenda. Create/drag/resize/delete events, reminders, join meeting links.

## Projects
Fields: name, description, client, progress, members, budget, timeline, tasks, files, notes, status. Views: List, Kanban, Timeline.

## Notes
Rich text: headings, lists, checkboxes, bold/italic/underline, code blocks, links, images, tables, mentions. Attach to Deals/Projects/Companies/Contacts/Tasks.

## Files
Upload anywhere. Card: name, preview, size, type, date uploaded, uploader. Actions: Preview, Rename, Replace, Download, Delete.

## Reports
Revenue, Pipeline, Sales Performance, Conversion Rate, Win Rate, Lost Reasons, Lead Sources, Average Sales Cycle, Top Sales Reps. Export CSV/Excel/PDF.

## Notifications
Types: Task Assigned, Meeting Reminder, Comment Mention, Deal Updated, Deal Won, Deal Lost, Project Updated. Actions: Open, Mark Read, Delete, Mark All Read.

## Settings
Workspace, Users, Roles, Pipeline Stages, Custom Fields, Tags, Notifications, Appearance, Security, Integrations, Profile.

## User Profile
Avatar, name, job title, email, phone, timezone, language, notification preferences, theme.

## UX System
- **Empty states:** illustration + helpful message + primary action.
- **Loading:** skeleton loaders (rows, cards, animated graph bars) — never blank screens.
- **Toasts:** success/error/warning/info, bottom-right, auto-dismiss.
- **Confirmation dialogs:** before delete/archive/remove user/close project (title, description, cancel, confirm).
- **Filters:** status, owner, priority, date, tags, company, deal value, custom fields — saved per user.
- **Sorting:** newest, oldest, alphabetical, value, date created, close date, priority, recently updated.

## Responsive & Accessibility
Desktop/Tablet/Mobile; sidebar auto-collapses; cards stack; tables scroll; bottom nav on small screens. Keyboard nav, visible focus, high contrast, ARIA labels, screen reader support, responsive font scaling.

## Animations
Page transitions, card/button hovers, modals, drag-and-drop, sidebar collapse, notifications, skeleton shimmer. Smooth and premium without slowing the UI.

## Component Library
Buttons, Cards, Modals, Drawers, Dropdowns, Badges, Tags, Avatar, Inputs, Textarea, Select, Date Picker, Calendar, Checkbox, Radio, Switch, Tabs, Accordion, Breadcrumbs, Pagination, Tooltip, Popover, Toast, Sidebar, Navbar, Metric Card, Kanban Card, Kanban Column, Timeline Item, Activity Card, Search Dialog, File Card, Comment Card, User Card, Empty State, Loading Skeleton, Confirmation Dialog.

## Visual Design System
Premium SaaS. Rounded corners (16–20px radius), soft shadows, light-gray borders, large whitespace, subtle gradients, modern typography. Palette: primary brand, neutral whites, light-gray backgrounds, dark-gray type, muted secondary text, soft success green / warning orange / error red. Outline icons. Modern sans-serif with clear hierarchy. 8px spacing grid.

## Overall UX Goal
Polished, fast, enjoyable. Manage the full customer lifecycle from first contact to closed deal to project delivery, without friction. Immediate visual feedback; clean even with hundreds of records. A premium CRM rivaling Linear, Attio, HubSpot, and Notion with a distinct Spala identity.
