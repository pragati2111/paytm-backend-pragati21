# VibePay - Digital Wallet Application

## Overview

VibePay is a comprehensive digital wallet application that provides users with a complete financial services platform. The application enables digital payments, UPI transactions, mobile recharges, bill payments, and QR code-based transactions. Built as a full-stack web application, it features a mobile-first responsive design optimized for smartphone usage while maintaining desktop compatibility.

The system handles core wallet functionalities including balance management, transaction processing, and user authentication through Replit's OAuth system. It supports various transaction types including peer-to-peer money transfers, mobile recharges, utility bill payments, and wallet top-ups.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client application is built using React with TypeScript, implementing a single-page application (SPA) architecture. The frontend uses Vite as the build tool and development server, providing fast hot module replacement and optimized production builds. The UI is constructed with shadcn/ui components built on top of Radix UI primitives, styled with Tailwind CSS for consistent design and responsive layouts.

The application follows a mobile-first design approach, featuring a dedicated MobileContainer component that constrains the layout to mobile dimensions on larger screens. Navigation is handled through Wouter for lightweight client-side routing, with a bottom navigation pattern typical of mobile applications.

State management is implemented using TanStack Query (React Query) for server state management, providing caching, synchronization, and background updates. Form handling utilizes React Hook Form with Zod schemas for validation, ensuring type safety between client and server.

### Backend Architecture
The server is built with Express.js running on Node.js, providing a RESTful API architecture. The application uses a layered architecture with clear separation between routes, business logic, and data access layers. The storage layer is abstracted through an interface-based design, making it easy to swap implementations while maintaining consistency.

Authentication is handled through Replit's OpenID Connect (OIDC) integration, providing secure user authentication without requiring custom user management. Session management uses PostgreSQL-backed sessions with connect-pg-simple, ensuring session persistence across server restarts.

The API follows RESTful conventions with endpoints organized by feature areas (auth, wallet, transactions). Error handling is centralized through Express middleware, providing consistent error responses and logging.

### Data Storage Solutions
The application uses PostgreSQL as the primary database, accessed through Drizzle ORM for type-safe database operations. The database schema is defined using Drizzle's schema definition system, providing automatic type generation and migration support.

The data model includes core entities for users, transactions, sessions, recharge plans, and bill categories. The user table stores wallet balances as decimal fields to ensure precision in financial calculations. Transactions are stored with detailed metadata including type, status, and recipient information.

Neon Database is used as the PostgreSQL provider, offering serverless database functionality with connection pooling through the @neondatabase/serverless driver. This provides automatic scaling and management of database connections.

### Authentication and Authorization
User authentication leverages Replit's OAuth 2.0/OIDC system, eliminating the need for custom password management. The authentication flow uses Passport.js with the OpenID Connect strategy for secure token handling and user session management.

Session storage utilizes PostgreSQL with the connect-pg-simple adapter, providing persistent session storage with configurable TTL. Sessions are secured with HTTP-only cookies and CSRF protection.

Authorization is handled through middleware that verifies user authentication on protected routes. The system maintains user context throughout the request lifecycle, enabling secure access to user-specific resources.

## External Dependencies

### Database and ORM
- **Neon Database**: Serverless PostgreSQL database provider offering automatic scaling and connection management
- **Drizzle ORM**: Type-safe SQL ORM providing schema definition, query building, and automatic TypeScript type generation
- **connect-pg-simple**: PostgreSQL session store for Express sessions, enabling persistent session management

### Authentication Services
- **Replit OAuth**: OpenID Connect authentication provider eliminating custom user management requirements
- **Passport.js**: Authentication middleware supporting multiple strategies with session management

### UI and Styling
- **shadcn/ui**: Component library built on Radix UI primitives providing accessible, customizable components
- **Radix UI**: Low-level UI primitive library ensuring accessibility compliance and consistent behavior
- **Tailwind CSS**: Utility-first CSS framework enabling rapid responsive design development

### Development and Build Tools
- **Vite**: Modern build tool providing fast development server with hot module replacement and optimized production builds
- **TypeScript**: Static type checking ensuring type safety across the entire application stack

### Form and Data Management
- **React Hook Form**: Performant form library with minimal re-renders and built-in validation support
- **Zod**: Schema validation library providing runtime type checking and error handling
- **TanStack Query**: Server state management library offering caching, synchronization, and background updates

### Payment and Financial Services
The application is designed to integrate with various payment gateways and financial service providers for processing transactions, though specific integrations may be added based on deployment requirements. The architecture supports easy integration with UPI payment systems, mobile recharge APIs, and bill payment services.