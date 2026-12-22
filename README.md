# TechnoKreaticon Events

CyberZen’s TechnoKreaticon 5.0 hackathon site at PPG Institute of Technology, Coimbatore. Home, About, Agenda, Venue, FAQs and Contact are sections of one scrollable page. The catalogue lives at /events. Existing section URLs redirect to their anchors. Built with Vite, React 19, Tailwind CSS v4, React Three Fiber, Drei, GSAP, Lenis and Lucide. The contact and registration forms write to a server-side database.

## Run locally

Use Node.js 24 LTS with npm. Run the following commands from the directory that contains package.json.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The site works without an API key. The interactive map needs internet access. The local Vite server automatically applies the checked-in SQL migrations to .local/summit.sqlite. Keep that directory private. The local and hosted databases are separate.

## Check and build

```sh
npm run lint
npm test
npm run build
npm run preview
```

The test suite uses a fresh, in-memory database. Preview serves the production client with the same local API as development. The production build creates dist/client for the browser and dist/server/index.js for a Worker runtime.

## Source guide

| Location | Responsibility |
| --- | --- |
| app/main.jsx | Route definitions, registration state and shared layout |
| app/page.jsx | Hero and chapter navigation |
| app/about, app/events, app/contact, app/faqs | Page sections and event catalogue |
| app/style.css, app/pages.css, app/agenda.css | Responsive layouts, controls and interaction styles |
| tailwind.config.js | Summit colour and typography tokens |
| components/canvas | Persistent canvas, capability detection, camera and interactive globe |
| components/hero | Responsive photo layout, relief shader, animated fallback and hackathon journey |
| components/layout | Lenis and GSAP clock, navigation, sound and cursor |
| components/ui | Form validation, dialog and event cards |
| lib/summit.js | Session catalogue, registration fee, hackathon date and format, chapters, FAQs and campus links |
| server/api.js | Validated JSON submissions and prepared SQL statements |
| server/development.js | SQLite adapter and Vite integration |
| server/index.js | Production Worker entry point |
| db/schema.js, drizzle | Schema definition, generated migrations and metadata |

## Programme and launch

TechnoKreaticon 5.0 takes place on February 19, 2027 as one 8-hour coding round at PPG Institute of Technology, Coimbatore. Registration is ₹400 per person. Confirm the start time, team rules and payment process before public launch. The other five catalogue entries are proposals.

CyberZen branding and background information come from the [event homepage](https://technokreaticon.framer.website/). The coordinator list and public contact details come from the [contact page](https://technokreaticon.framer.website/contact). The original Framer design credits Sanjay and Praveen.

Edit the event objects in lib/summit.js. Keep the id stable once registrations exist. Add the optional speaker field as text and time as an ISO 8601 timestamp with an explicit timezone. Event cards display confirmed times in India Standard Time. Keep the featured chapter references, introductory copy and FAQs in sync with the published programme.

The campus image comes from the uploaded college photograph. The campus address is from [PPG Institute of Technology](https://www.ppgit.in/contact). The android render and session illustrations were generated for this design. They do not identify booked speakers or document previous events. The locally served typefaces are Anton, Inter and IBM Plex Mono. Their licences are in public/licenses.

## Data and deployment

A POST to /api/register stores name, email, session ID and submission time. Email addresses are normalised and each address can register once per session. The form accepts expressions of interest. It does not charge fees, issue admission passes or send email.

A POST to /api/contact stores the submitted name, email, inquiry type and message. The server accepts up to five inquiries per email address per hour. Submissions are available to the operator through the database tables registrations and inquiries. The app exposes no public read endpoint for these records. Restrict database access to organisers and decide on a deletion schedule before inviting attendees.

The deployed Worker expects a D1 binding named DB. On another host, apply the SQL files in drizzle in journal order, serve dist/client assets first, and send API requests and page navigations to dist/server/index.js. Use an ASSETS binding if the Worker handles static requests. Uploading the client alone will leave the forms without storage. Generate a new migration after updating the schema with npm run db:generate.

## Motion and accessibility

The hero uses a depth-displaced portrait mesh, separate textured photo planes, directional lighting, particles and a scroll-driven perspective camera. A lightweight HTML composition preserves the visual layout if WebGL 2 is unavailable. The reduced-motion preference disables canvas animation and smooth scrolling. Use the arrow keys to move between chapters, Escape to close registration, and the sound control to opt in to short interface sounds.
