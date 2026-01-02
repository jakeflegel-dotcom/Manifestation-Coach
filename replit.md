# Manifestation Coach

## Overview

Manifestation Coach is a mobile-first web application that guides users through daily manifestation practice sessions. The app follows a 6-step guided flow (Intention → Scene → Feeling → Language Anchor → Timer → Release) inspired by Cliff High-style manifestation techniques. It features a calming, minimal UI with audio cues, optional voice narration via browser SpeechSynthesis, and tracks user progress through streaks and analytics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled using Vite
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: 
  - React Query (@tanstack/react-query) for server state and API caching
  - React Context for session state (SessionProvider manages the 6-step flow)
  - Local state with useState for component-level state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Design System**: Custom theme with CSS variables supporting light/dark modes and "Morning/Bedtime" modes
- **Audio**: Web Audio API for chimes, browser SpeechSynthesis for voice narration (no external APIs)

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Design**: RESTful endpoints under `/api/` prefix
- **Build System**: esbuild for server bundling, Vite for client bundling
- **Development**: Hot module replacement via Vite middleware in dev mode

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions and Zod validation schemas
- **Key Entities**:
  - `manifestations`: User's manifestation goals with title, category, scene, feelings, etc.
  - `sessionLogs`: Records of completed practice sessions
  - `settings`: User preferences (timer duration, repeat count, voice enabled, etc.)

### Project Structure
- `/client`: React frontend application
  - `/src/components`: UI components including session flow steps
  - `/src/pages`: Route-level page components
  - `/src/lib`: Utilities (audio, theme, session context, query client)
- `/server`: Express backend
  - `routes.ts`: API endpoint definitions
  - `storage.ts`: Database access layer
  - `db.ts`: Drizzle/PostgreSQL connection
- `/shared`: Shared TypeScript types and Drizzle schema (used by both client and server)

### Key Design Patterns
- **Session Flow**: 6-step wizard pattern with progressive disclosure, each step in a full-viewport layout
- **Component Architecture**: Compound components for session steps, reusable UI primitives from shadcn/ui
- **API Layer**: Centralized `apiRequest` helper with React Query for data fetching
- **Theming**: CSS custom properties with Tailwind, supporting system preference detection

## External Dependencies

### Database
- PostgreSQL (connection via `DATABASE_URL` environment variable)
- Drizzle ORM for type-safe queries
- drizzle-kit for migrations (`npm run db:push`)

### UI Components
- shadcn/ui component library built on Radix UI primitives
- Lucide React for icons
- Google Fonts: Inter (primary) and Crimson Text (accent)

### Browser APIs (No External Services)
- Web Audio API for sound effects (chimes)
- SpeechSynthesis API for voice narration
- LocalStorage for theme/mode persistence

### Build Tools
- Vite with React plugin
- esbuild for server bundling
- TypeScript for type checking