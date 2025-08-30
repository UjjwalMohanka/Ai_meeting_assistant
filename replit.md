# Meeting Audio Analysis Platform

## Overview

This is a full-stack web application for analyzing meeting recordings using AI. Users can upload audio files (MP3, WAV, M4A) and receive comprehensive analysis including transcriptions, summaries, action items, key insights, and sentiment analysis. The platform features a modern React frontend with shadcn/ui components and an Express.js backend integrated with OpenAI's GPT-5 and Whisper APIs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query for server state and local React state for UI
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with file upload support via Multer
- **Storage Pattern**: Abstracted storage interface with in-memory implementation (ready for database integration)
- **Error Handling**: Centralized error handling middleware with structured error responses
- **Development**: Custom Vite middleware for seamless development experience

### Data Storage Solutions
- **Current**: In-memory storage using Map data structures for rapid prototyping
- **Database Ready**: Drizzle ORM configured for PostgreSQL with Neon Database
- **Schema**: Well-defined database schema with users and meetings tables
- **Migration Support**: Drizzle Kit for database migrations and schema management

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **User Model**: Username/password authentication system
- **Security**: Prepared for secure session handling and user authentication

### File Processing Pipeline
- **Upload**: Multer middleware for handling audio file uploads with size and type validation
- **Storage**: Local file storage with configurable upload directory
- **Processing**: Asynchronous processing pipeline with status tracking (pending → transcribing → analyzing → completed)
- **Cleanup**: File cleanup mechanisms after processing

## External Dependencies

### AI Services
- **OpenAI GPT-5**: Advanced language model for meeting analysis, summary generation, and insights extraction
- **OpenAI Whisper**: Speech-to-text transcription service for audio file processing
- **API Integration**: Structured prompts for consistent analysis output with JSON response formatting

### Database Services
- **Neon Database**: Serverless PostgreSQL database for production data storage
- **Connection**: Configured via DATABASE_URL environment variable
- **ORM**: Drizzle ORM for type-safe database operations and schema management

### Development Tools
- **Replit Integration**: Custom plugins for development environment integration
- **Build Tools**: ESBuild for server bundling, Vite for client bundling
- **Type Safety**: Full TypeScript coverage across frontend, backend, and shared schemas

### UI Component Libraries
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives
- **Lucide Icons**: Icon library for consistent iconography
- **TailwindCSS**: Utility-first CSS framework with custom design system
- **React Query**: Server state management and caching

### File Handling
- **Multer**: Express middleware for multipart/form-data file uploads
- **File Validation**: Type and size restrictions for audio files
- **Path Management**: Node.js path utilities for cross-platform compatibility