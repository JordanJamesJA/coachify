# Coachify

## Project overview

Coachify is a web prototype for finding a coach and scheduling a one-on-one session. It brings coach profiles, available time slots, and booking management into one place so learners can go from browsing to confirming a session without coordinating availability manually.

## Core features

- Search and filter the coach directory, then review coach profiles and availability.
- Book a 15-, 30-, 45-, or 60-minute session and view its confirmation.
- Review upcoming, past, and cancelled bookings. Reschedule or cancel an upcoming session before it starts.
- Use the demo dashboard to review the next session, track preparation, and change its displayed time zone.
- Open Contact & Support at `/contact` to browse FAQs or save a demo support request.

## Technology stack and decisions

| Technology or approach | Role in Coachify |
| --- | --- |
| Vite | Runs the local development server with hot updates and bundles the client for production. |
| React | Supports shared components for navigation, coach cards, calendars, and booking controls across screens. |
| TypeScript | Defines shared types for coaches, availability, bookings, and support requests so pages and data functions agree on the data they exchange. |
| React Router | Gives the directory, profiles, bookings, dashboard, and support screens their own URLs while preserving client-side navigation. |
| CSS | Shared custom properties define typography, spacing, and colors. Page and component styles handle layout and interaction states without a separate UI framework. |
| React state | The route component holds bookings so booking, confirmation, management, and dashboard screens use the same records. Forms and controls keep their interaction state in the components that own them. |
| Mock data | Local fixtures and scheduling functions make the booking workflow usable without a backend or service credentials. |
| ESLint | Checks source code, including TypeScript and React Hooks rules. |

## Prerequisites

- Git for cloning the repository.
- Node.js 20.19+ on the 20.x line, 22.13+ on the 22.x line, or 24+. These ranges satisfy the locked build and lint tools.
- npm, included with Node.js.

## Getting started

1. Clone the repository and enter the project directory.

   ```sh
   git clone https://github.com/JordanJamesJA/coachify.git
   cd coachify
   ```

2. Install the versions pinned in the lockfile.

   ```sh
   npm ci
   ```

3. Start the development server and open the URL Vite prints, usually `http://localhost:5173`.

   ```sh
   npm run dev
   ```

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Type-check the project with `tsc -b` and build the production bundle in `dist/`. |
| `npm run lint` | Run ESLint on the project. |
| `npm run preview` | Serve the production build locally after running the build. |

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Route definitions, route focus management, and shared booking state. |
| `src/pages/` | Route screens and page-specific styles. |
| `src/components/` | Shared navigation, cards, calendars, and form controls. |
| `src/data/` | Demo fixtures, scheduling rules, booking operations, and support request storage. |
| `src/content/` | Shared site copy and navigation configuration. |
| `src/hooks/` | Keyboard focus handling for dialogs. |
| `src/index.css` | Global styles and design tokens. |
| `src/assets/` and `public/` | Bundled imagery and static assets. |

## Accessibility and responsiveness

The interface uses semantic controls, labeled fields, visible focus indicators, and a skip-to-content link. Keyboard handling covers mobile navigation, booking dialogs, and support accordions. The support form associates errors with their fields and moves focus to the first invalid field on submission. Media queries adapt navigation and layouts for narrow screens, and motion effects respect the reduced-motion preference.

## Mock data and limitations

Coach profiles, availability, and the dashboard identity use local demo data. Booking changes are shared during client-side navigation and reset to the fixtures on a full reload. Dashboard preparation and time-zone preferences are held in memory.

The support form saves the sender name, email, subject, message, unique ID, and timestamp in browser local storage under `coachify.support.<id>`. Requests survive reloads in the same browser and origin until that site data is cleared. Support details are examples, and the form sends no email.

The prototype has no backend, authentication, or cross-device synchronization. Live sessions, account changes, and notifications are unavailable.

## License

Distributed under the [MIT License](LICENSE).
