# AI Website Cloner & Backend Builder

## Overview

A professional IDE-style application that clones websites using AI and generates complete backend implementations. The tool analyzes target websites and creates functional clones with HTML, CSS, and JavaScript, while also supporting backend generation in Node.js, Python, or Go. Features a VS Code-inspired interface with file explorer, Monaco code editor, live preview, and version control capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 19 with TypeScript using Vite as the build tool

**UI Component Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling

**Design System**: VS Code/Modern IDE-inspired interface with dark-first design approach
- Three-panel layout: File Explorer (20%) | Code Editor (40%) | Live Preview (40%)
- Information-dense, developer-focused UI with consistent spacing primitives
- Custom color system using HSL with CSS variables for theming

**Code Editor**: Monaco Editor integration for professional code editing experience
- Syntax highlighting and language support (HTML, CSS, JavaScript, TypeScript, JSON)
- Line selection and editing capabilities
- Dark theme optimized for developer productivity

**State Management**: React hooks and local component state
- Version history tracking with timestamp-based snapshots
- Project management with file tree structure

**Routing**: Wouter for lightweight client-side routing

**Data Fetching**: TanStack React Query for server state management
- Custom API request wrapper with error handling
- Optimistic updates and caching strategies

### Backend Architecture

**Runtime**: Node.js with Express framework

**API Structure**: RESTful endpoints
- `/api/clone` - Website cloning with AI
- `/api/generate-backend` - Backend code generation
- `/api/projects` - CRUD operations for project management

**Development Server**: Vite middleware integration for HMR and asset serving

**Request Validation**: Zod schemas for runtime type checking and validation

**Storage Strategy**: 
- In-memory storage implementation (MemStorage class) for development
- Database-ready architecture with Drizzle ORM configured for PostgreSQL
- Schema-first approach with TypeScript type inference

### Data Storage

**Database ORM**: Drizzle ORM with PostgreSQL dialect
- Schema located in `shared/schema.ts`
- Type-safe queries with full TypeScript support
- Migration support via drizzle-kit

**Connection**: Neon serverless PostgreSQL driver (`@neondatabase/serverless`)

**Schema Design**:
- Users table with authentication fields
- Projects stored as JSONB with file tree structure
- Version snapshots for code history

**Local Storage**: Browser localStorage for client-side project persistence and version history

### External Dependencies

**AI/ML Services**:
- Google Gemini AI (`@google/genai`) for website cloning and backend generation
- Model: gemini-2.0-flash-exp
- JSON response formatting with structured schemas

**Database**:
- PostgreSQL via Neon serverless
- Connection pooling with `@neondatabase/serverless`
- Session storage using `connect-pg-simple`

**Code Formatting**:
- Prettier with multiple parser plugins (HTML, Babel/ESTree, PostCSS)
- Automatic formatting for HTML, CSS, JavaScript, TypeScript files

**Build Tools**:
- Vite for frontend bundling and development server
- esbuild for backend bundling in production
- TypeScript compiler for type checking

**Development Tools**:
- Replit-specific plugins for cartographer and dev banner
- Runtime error overlay for development debugging

**UI Libraries**:
- Radix UI primitives for accessible components
- Tailwind CSS for utility-first styling
- Lucide React for icons
- Monaco Editor for code editing
- JSZip for project export functionality

**Validation & Type Safety**:
- Zod for runtime schema validation
- drizzle-zod for ORM schema validation
- TypeScript for compile-time type checking

**Utilities**:
- clsx and tailwind-merge for className management
- nanoid for unique ID generation
- date-fns for date manipulation
- uuid for UUID generation