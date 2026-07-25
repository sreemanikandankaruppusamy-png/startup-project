# Smart Public Transport Platform

An interactive frontend prototype for a unified Bus and Railway transport platform. It demonstrates role-based access, live-looking transport telemetry, duty allocation, passenger information, PNR lookup, and railway safety monitoring with dummy data.

## Run Locally

The project includes a small Node.js static server.

```powershell
node server.js
```

Open [http://localhost:8080](http://localhost:8080).

The server starts at `127.0.0.1:8080` and serves `proj1.html` as the home page.

## Project Structure

| File | Purpose |
| --- | --- |
| `proj1.html` | Application markup, page shells, and templates for Admin, Staff, and Passenger dashboards. |
| `styles.css` | Responsive layout and visual styling for desktop operations screens and the mobile passenger screen. |
| `app.js` | Dummy data, login flow, rendering functions, transport simulation, duty workflow, PNR lookup, and dashboard logic. |
| `server.js` | Minimal local Node.js static-file server. |

## User Journey

1. The first page asks the user to select `Bus System` or `Railway System`.
2. The selected transport is retained for the rest of the session.
3. On the login page, the user chooses `Admin`, `Staff`, or `Passenger`.
4. The application shows only data relevant to the selected transport system and role.

### Transport Separation

| Selected system | Available staff account | Main information shown |
| --- | --- | --- |
| Bus | Driver or Conductor | Bus GPS routes, occupancy, bus duties, bus AI ETA predictions. |
| Railway | Railway Pilot | Train GPS routes, rail duties, PNR lookup, rail safety and security information. |

## Demo Login

The prototype uses a one-click role login. Select the transport system, choose the available role, then select `Login`.

| Role | Valid system |
| --- | --- |
| Admin | Bus or Railway |
| Driver | Bus |
| Conductor | Bus |
| Railway Pilot | Railway |
| Passenger | Bus or Railway |

Demo PNR: `7429185630`

## Features

### Admin

- System-specific Bus or Railway command center.
- Simulated GPS route map and live service feed.
- Occupancy, ETA, route, vehicle, and service-status information.
- AI recommendation panels for delay, capacity, maintenance, and timetable decisions.
- Bus duty scheduler: allocate a driver and conductor with bus number, route, date, and shift.
- Railway duty scheduler: allocate a railway pilot with train number, route, date, and shift.
- Duty Acceptance Feed showing `Pending`, `Accepted`, or `Reassignment requested` state.
- Railway-only safety and security dashboard containing dummy data for:
  - Lost luggage tracking
  - Signal failure monitoring
  - Passenger SOS response
  - AI theft detection
  - Predictive response timeline

### Staff

- Role-specific duty schedule for Driver, Conductor, or Railway Pilot.
- `Accept duty` changes the assigned duty to `Accepted`.
- `Request reassignment` changes the assigned duty to `Reassignment requested`.
- Leave request form with date, type, and reason.
- Changes are held in the shared in-memory application state, so they appear in the admin duty feed during the same browser session.

### Passenger

- Mobile-first passenger dashboard.
- Bus session: live bus map, simulated GPS movement, occupancy, AI ETA, and digital-ticketing placeholder.
- Railway session: live train map, platform and occupancy details, and PNR lookup.

## Dummy Data and Simulation

`app.js` contains all prototype data in the `data` object:

- 2 bus routes and 3 bus services.
- 2 railway routes and 3 train services.
- Initial Driver, Conductor, and Railway Pilot duties.
- One confirmed PNR record.
- Lost-luggage, signal, SOS, and theft-detection safety records.

Every 2.5 seconds, `updateFeed()` changes vehicle progress and ETA values to simulate live GPS and real-time analytics. These values do not come from real vehicles, IoT sensors, AI services, CCTV, or cloud systems.

## Technical Design

The application is intentionally dependency-free:

- HTML templates are cloned into the application shell for role-specific screens.
- CSS Grid and responsive media queries adapt the dashboards for desktop and mobile.
- JavaScript uses in-memory arrays and objects for the domain model.
- The Node server restricts file requests to the project directory and serves HTML, CSS, and JavaScript content.

## Prototype Limitations

This is a demonstration, not a production transport system.

- Login is a demonstration-only role selector and has no authentication or access control.
- Data is lost after a browser refresh because there is no database or persistent storage.
- Staff added through a production scheduler would need a real staff identity and login-provisioning workflow.
- GPS, occupancy, AI prediction, maintenance, safety, CCTV, RFID, SOS, ticketing, and PNR data are simulated.
- There are no APIs, role permissions on a server, audit logs, encryption, notifications, or real payment/ticket validation.

## Recommended Production Next Steps

1. Replace the in-memory data model with a backend API and database.
2. Implement secure authentication with hashed passwords, sessions or tokens, and server-side role authorization.
3. Connect GPS/IoT gateways for location, occupancy, signal, and maintenance telemetry.
4. Add a real-time event layer such as WebSockets or MQTT for vehicle and safety updates.
5. Integrate PNR, ticketing, emergency dispatch, CCTV/computer-vision, RFID, and notification services through secured APIs.
6. Store duty acceptance, reassignment, and leave workflows with timestamps, approval states, and audit history.
7. Train and monitor prediction models using validated operational data instead of UI-only heuristics.
