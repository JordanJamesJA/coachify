# Coachify

A responsive office-hours scheduling application designed to simplify session booking and management between learners and coaches.

Developed as part of the Intellibus Academy Group Project.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Technical Decisions](#technical-decisions)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Mock Data](#mock-data)
- [Responsive Design](#responsive-design)
- [Accessibility](#accessibility)
- [Known Limitations](#known-limitations)
- [Future Improvements](#future-improvements)

---

## Overview

Coachify is a client-side scheduling application that provides learners
with a centralized platform for discovering coaches, viewing their
availability, scheduling office-hours sessions, and managing existing
bookings.

The application addresses common scheduling challenges, including
conflicting appointments, limited visibility into coach availability,
and inefficient booking management.

The primary objectives of Coachify are to:

- Simplify the office-hours booking process.
- Provide clear visibility into coach availability.
- Prevent conflicting and overlapping appointments.
- Enable learners to manage their bookings independently.
- Deliver a consistent and accessible experience across devices.

## Features

### Coach Discovery

- Browse available coaches.
- View coach profiles and relevant professional information.
- Search and filter coaches.
- Access individual coach availability.

### Session Booking

- Calendar-based date selection.
- Dynamic time-slot selection.
- Session durations ranging from 15 to 60 minutes.
- Session goals and additional booking information.
- Scheduling conflict prevention.
- Booking confirmation and reference information.

### Booking Management

- Centralized booking dashboard.
- Booking statistics and appointment overview.
- Booking status categorization.
- Appointment rescheduling.
- Booking cancellation with confirmation.
- Optional cancellation reasons.
- Release of reserved availability following cancellation.

### User Experience

- Responsive desktop, tablet, and mobile layouts.
- Consistent visual design and reusable interface components.
- Keyboard-accessible navigation.
- Interactive feedback and transition states.
- Accessible form controls and dialogs.

## Technology Stack

- **React** — Component-based user interface development.
- **Vite** — Development server and production build tooling.
- **TypeScript** — Static typing and type-safe development.
- **React Router** — Client-side routing and navigation.
- **CSS** — Styling, responsive layouts, and design tokens.
- **ESLint** — Static code analysis and code quality enforcement.
- **Git and GitHub** — Version control and collaboration.

## Technical Decisions

### React

React was selected for its component-based architecture, which
supports the development of reusable, maintainable, and independently
managed interface components.

Its declarative rendering model allows the interface to respond
efficiently to changes in booking information, coach availability,
form inputs, and application state.

This approach reduces unnecessary code duplication while maintaining
consistent behavior across the application.

### Vite

Vite was selected as the React application setup instead of Next.js
because Coachify is a client-side application that does not require
server-side rendering, backend API routes, or server-side
authentication.

Vite provides:

- A lightweight development environment.
- Fast development server startup.
- Hot Module Replacement (HMR).
- Native TypeScript support.
- Optimized production builds.
- Minimal configuration overhead.

Using Vite allows the application to satisfy its functional
requirements without introducing unnecessary architectural complexity.

### TypeScript

TypeScript was selected to improve code reliability, maintainability,
and development-time error detection.

Static typing provides clearer contracts between components and
application data, particularly when working with coach profiles,
availability slots, booking records, and form inputs.

TypeScript also improves developer tooling, refactoring confidence,
and collaboration by making expected data structures explicit.

### React Router

React Router was selected to manage navigation between application
screens without requiring full-page reloads.

Client-side routing supports a continuous booking experience while
allowing individual screens to maintain distinct responsibilities.

This provides a scalable navigation structure that can accommodate
additional application features in the future.

### CSS

CSS was selected to provide direct control over the application's
visual presentation and responsive behavior.

Shared design tokens and reusable styling patterns promote consistency
across typography, colors, spacing, component states, and layout
breakpoints.

This approach also avoids introducing an additional styling framework
where the project's requirements can be satisfied using native CSS.

### ESLint

ESLint was incorporated to identify potential implementation issues,
enforce consistent coding practices, and support maintainable code.

Static analysis complements TypeScript by identifying issues that may
not necessarily result in compilation errors.

## Getting Started

### Prerequisites

Ensure the following tools are installed before running the application:

- Node.js
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   ```

2. Navigate to the project directory:

   ```bash
   cd coachify
   ```

3. Install the project dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local development URL displayed in the terminal.

   The default Vite development URL is:

   ```text
   http://localhost:5173
   ```

No external database, backend service, or API credentials are required
to run the application.

## Available Scripts

### Development

```bash
npm run dev
```

Starts the local development server with Hot Module Replacement.

### Production Build

```bash
npm run build
```

Compiles and bundles the application for production deployment.

### Production Preview

```bash
npm run preview
```

Serves the production build locally for verification.

### Linting

```bash
npm run lint
```

Runs ESLint to identify code quality and implementation issues.

## Mock Data

Coachify operates using locally defined mock data rather than an
external database or live API.

The mock data simulates the information required to support the
application's scheduling and booking workflows.

### Coach Data

Represents fictional coach profiles, including professional
information and associated availability.

### Availability Data

Represents the dates and time slots available for scheduling
office-hours sessions.

Availability information is used to determine valid booking options
and prevent conflicting appointments within the simulated environment.

### Booking Data

Represents existing and newly created appointments, including
associated coaches, scheduled dates, session durations, and booking
statuses.

Booking information supports the creation, management, rescheduling,
and cancellation of appointments.

### Purpose of Mock Data

Using mock data allows the application to:

- Demonstrate the complete scheduling workflow.
- Operate independently of backend infrastructure.
- Maintain a controlled development and testing environment.
- Reduce external dependencies.
- Support predictable testing scenarios.

All coach profiles and appointment records are simulated and do not
represent live scheduling information.

## Responsive Design

Coachify uses responsive layouts to accommodate different screen
sizes while maintaining consistent functionality and visual identity.

The application defines three primary viewport ranges:

- **Mobile:** Below 800px.
- **Tablet:** 800px to 1279px.
- **Desktop:** 1280px and above.

Navigation, component positioning, typography, spacing, and interactive
elements adapt according to the available viewport.

Responsive implementation considers:

- Readability across screen sizes.
- Appropriate touch targets.
- Prevention of horizontal overflow.
- Adaptive navigation patterns.
- Flexible component layouts.
- Consistent access to core application functionality.

## Accessibility

Accessibility is a fundamental consideration in Coachify's design
and implementation.

The application aims to support users who navigate through keyboard
input rather than a mouse or touchscreen.

Accessibility considerations include:

- Logical keyboard navigation and tab order.
- Visible keyboard focus indicators.
- Semantic HTML elements.
- Accessible buttons, links, and form controls.
- Appropriate ARIA attributes where required.
- Keyboard-operable dropdowns and selection controls.
- Dialog focus management.
- Reduced-motion considerations.
- Accessible interaction and validation feedback.

The application targets WCAG Level AA contrast requirements:

- A minimum contrast ratio of 4.5:1 for normal text.
- A minimum contrast ratio of 3:1 for large text.
- A minimum contrast ratio of 3:1 for applicable non-text
  interface components.

Accessibility implementation is subject to manual verification.
These design targets do not constitute formal WCAG certification.

## Known Limitations

Coachify was developed as a frontend application prototype within
the scope of the Intellibus Academy project.

The following limitations reflect the current implementation scope:

- **Mock data:** The application does not retrieve information from
  a live backend or database.

- **Authentication:** User authentication, authorization, and
  account management are outside the current project scope.

- **Multi-user synchronization:** Booking information is not
  synchronized across multiple users or devices.

- **Conflict prevention:** Scheduling conflicts are managed within
  the simulated client-side environment rather than through
  server-side validation.

- **Notifications:** Real-time email notifications and automated
  appointment reminders are not implemented.

- **Calendar integration:** External calendar synchronization is
  not supported.

- **Production readiness:** The application demonstrates the core
  scheduling workflow and is not intended to operate as a live,
  production scheduling service without further development.

## Future Improvements

Potential improvements beyond the current project scope include:

- Backend API and database integration.
- User authentication and role-based authorization.
- Dedicated learner and coach accounts.
- Coach availability management.
- Server-side booking validation.
- Real-time availability synchronization.
- Automated booking confirmations and reminders.
- External calendar integration.
- Expanded automated testing.
- Further accessibility testing and refinement.

---

Developed as part of the Intellibus Academy Group Project.
