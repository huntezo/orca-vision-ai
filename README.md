# ORCA Vision AI

An early-stage, open-source medical imaging project by **Mohamed Hani**, built to help doctors review and analyze medical images with AI assistance.

## Vision

ORCA's long-term goal is a unified application for different medical imaging modalities: X-ray, CT, MRI, ultrasound, and dental imaging. The aim is to help clinicians organize studies, review images, understand AI-assisted findings, and prepare reports while keeping clinical decisions with qualified doctors.

**This is a roadmap, not a claim of current support for every modality.** The current codebase focuses on dental and orthodontic workflows. Broader radiology support requires modality-specific engineering, datasets, evaluation, and clinical validation.

## Current codebase

- English and Arabic interfaces with right-to-left layout support.
- Patient and case workspace screens, appointments, and reporting workflows.
- Imaging viewer components and DICOM parsing utilities.
- Cephalometric measurement tools, orthodontic simulations, and treatment planning workflows.
- AI provider configuration screens and a server-side treatment-planner integration.
- Research, validation, and regulatory evidence workspace screens.
- Supabase authentication, database migrations, and an Edge Function.

Some workflows use sample data or simulation logic. A screen or integration does not establish diagnostic accuracy, production readiness, or regulatory approval. No clinical validation study or trained general-radiology model is included here.

## Development setup

Use a current Node.js LTS release and npm.

```sh
git clone https://github.com/huntezo/orca-vision-ai.git
cd orca-vision-ai
npm ci
```

Copy `.env.example` to `.env.local` and configure your own development Supabase project:

```env
VITE_SUPABASE_PROJECT_ID=your-project-id
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Only use a publishable key in frontend configuration. Never put a service-role key, provider secret, or patient data in frontend variables or Git.

```sh
npm run dev
```

The development server prints its local address. Authentication and database features require a configured backend. Review `supabase/migrations/` before applying migrations to an isolated development project. Configure `LOVABLE_API_KEY` only in the server-side environment if using `supabase/functions/treatment-planner/`; provider usage is separate from a Claude subscription.

### Software checks

```sh
npm run build
npm run lint
npm test
```

These checks do not validate clinical performance.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/pages/` | Application and workspace pages |
| `src/components/` | Viewer, clinical, simulation, and interface components |
| `src/lib/` | Measurement, DICOM, reporting, and simulation utilities |
| `src/integrations/supabase/` | Typed backend client |
| `supabase/migrations/` | Database migration sources |
| `supabase/functions/` | Server-side integration code |

## Roadmap and contributions

See [ROADMAP.md](ROADMAP.md) for planned expansion and [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidance. Help with testing, documentation, accessibility, Arabic support, DICOM handling, and reproducible evaluation is welcome. Community adoption and clinical impact have not yet been established.

## Medical use and privacy

ORCA is an experimental development project, not an approved medical device or a substitute for a qualified clinician. AI outputs and simulations may be incomplete or incorrect and require professional review. Clinical deployment needs independent evaluation, appropriate governance, and applicable approvals.

Use synthetic or appropriately licensed, de-identified data for development. Do not upload identifiable images, DICOM metadata, reports, or credentials to issues, pull requests, or public demos. See [SECURITY.md](SECURITY.md).

## License

Project code is available under the [MIT License](LICENSE). Third-party dependencies, datasets, model weights, and external assets retain their own licenses. This repository does not grant rights to patient data or external model services.
