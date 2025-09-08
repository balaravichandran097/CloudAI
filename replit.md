# Overview

AWS Lambda Capacity Analyzer is a full-stack web application designed to analyze AWS Lambda function metrics and determine maximum invocation capacity without manual log checking. The application provides real-time monitoring, capacity analysis, configuration recommendations, and performance optimization insights for AWS Lambda functions across multiple regions and event sources.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The client-side application is built with React 18 and TypeScript, using a modern component-based architecture:

- **UI Framework**: React with TypeScript for type safety and developer experience
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design system
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds

The frontend follows a modular structure with separate directories for components, pages, hooks, and utilities. Components are organized into reusable UI components and feature-specific components like charts, tables, and modal dialogs.

## Backend Architecture

The server-side application uses Express.js with TypeScript in an ESM (ES Modules) environment:

- **Runtime**: Node.js with TypeScript and tsx for development
- **Web Framework**: Express.js with structured route handling
- **AWS Integration**: Official AWS SDK v3 for CloudWatch and Lambda service interactions
- **API Design**: RESTful API with consistent error handling and logging middleware

The backend is organized into distinct modules: AWS service integrations, route handlers, storage interfaces, and server utilities. This separation allows for easy testing and maintenance.

## Data Storage Solutions

The application uses a hybrid approach for data persistence:

- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Development Storage**: In-memory storage implementation for rapid prototyping
- **Session Management**: PostgreSQL-backed sessions using connect-pg-simple

The schema includes tables for users, Lambda functions, and metrics with proper relationships and indexing for performance.

## Authentication and Authorization

Basic user authentication system with:

- **Session-based Authentication**: Server-side sessions stored in PostgreSQL
- **Password Security**: Secure password handling (implementation details in user schema)
- **Route Protection**: Middleware-based route protection for API endpoints

## External Service Integrations

### AWS Services Integration

- **CloudWatch**: Metrics collection for Lambda function performance data including invocations, errors, throttles, duration, and concurrent executions
- **Lambda**: Function discovery, configuration retrieval, and capacity analysis
- **Regional Support**: Multi-region AWS service calls with configurable credentials

### Development Tools Integration

- **Replit Integration**: Custom vite plugins for Replit development environment
- **Development Monitoring**: Runtime error overlays and cartographer plugin for enhanced debugging

## Key Architectural Decisions

### Database ORM Choice
**Problem**: Need for type-safe database operations with PostgreSQL
**Solution**: Drizzle ORM chosen over alternatives like Prisma
**Rationale**: Provides excellent TypeScript integration, zero-runtime overhead, and direct SQL-like syntax that's easier to optimize

### Frontend State Management
**Problem**: Managing server state, caching, and synchronization
**Solution**: TanStack React Query instead of Redux or Context API
**Rationale**: Purpose-built for server state management with built-in caching, background updates, and error handling

### AWS SDK Architecture
**Problem**: Handling multiple AWS service integrations efficiently
**Solution**: Modular AWS client setup with environment-based credentials
**Rationale**: Allows for easy testing, credential management, and service isolation

### Component Library Strategy
**Problem**: Consistent UI design while maintaining development speed
**Solution**: shadcn/ui with Tailwind CSS
**Rationale**: Provides copy-paste components that can be customized, avoiding vendor lock-in while maintaining design consistency

### Build System Choice
**Problem**: Fast development builds and optimized production bundles
**Solution**: Vite instead of Create React App or custom Webpack
**Rationale**: Significantly faster development builds, better tree-shaking, and modern ES modules support