# PTE LAB — PRODUCTION TRANSFORMATION MASTER PROMPT

> Master prompt for transforming PTE LAB from a local single-user application into a secure, multi-user, publicly hosted PTE Academic platform. Generated from the full project audit (see `docs/audit/`).

---

## PTE LAB — BEGIN ACTUAL PRODUCTION TRANSFORMATION

The full project audit is complete.

I have reviewed the generated:

- AUDIT_FINDINGS.md
- CURRENT_FEATURES.md
- PROJECT_ARCHITECTURE.md
- PRODUCTION_ROADMAP.md
- DEPLOYMENT_GUIDE.md
- ENVIRONMENT_VARIABLES.md
- SECURITY_CHECKLIST.md

Now I want you to STOP auditing and start implementing the actual PTE LAB production transformation.

### IMPORTANT PROJECT CONTEXT

My existing project is Next.js 15, React 19, TypeScript and Tailwind.

It already contains:

- 17 PTE examination question types.
- Existing examination engine.
- Existing scoring system.
- Mock examinations.
- Audio recording features.
- AI evaluation and question generation.
- SQLite database.
- Ollama integration.
- Local audio-processing tools.

### PRESERVATION RULE

I do not want you to destroy my existing website or rebuild it as a generic template.

Preserve the existing interface, design, animations, examination logic, question types, scoring system and working components.

### UPGRADE REQUIREMENTS

1. Migrate the application from its local single-user architecture to a secure multi-user architecture.
2. Prepare Supabase PostgreSQL as the production database.
3. Implement individual student authentication and data isolation.
4. Replace local-only database operations with appropriate backend operations.
5. Plan the migration of local API routes into secure hosted backend functions.
6. Replace local Ollama integration with Gemini API through secure server-side functions.
7. Replace dependencies on local audio-processing executables with supported browser-based functionality or suitable hosted alternatives.
8. Prepare the application for Cloudflare-compatible deployment.
9. Preserve all existing PTE examination functionality.
10. Prepare a separate owner administration system.
11. Prepare the application for future eSewa, Khalti and Fonepay integration.

### IMPORTANT TECHNICAL RULES

- Do not enable static export while unsupported server-side API routes remain.
- Do not remove working features just to make deployment easier.
- Do not expose secret credentials.
- Do not activate fake payment systems.
- Do not use a shared database for all students.
- Do not create fake student analytics.
- Do not claim features are complete without implementation and testing.

### DEVELOPMENT PROCESS

Before changing any code:

1. Create a backup or separate migration branch.
2. Review the audit documents.
3. Identify dependencies between existing features.
4. Divide the transformation into small development stages.
5. Explain which files will be changed.

Then begin implementing the first production migration stage.

After each stage:

- List modified files.
- Explain what changed.
- Run relevant tests.
- Report errors.
- Explain any manual setup required from me.

I am a beginner in programming. Teach me what I must configure manually and what you can implement automatically.

### MY FINAL OBJECTIVE

Transform my existing PTE LAB into a fully functional, professional, publicly hosted, multi-user PTE examination platform while preserving the existing examination engine and design.
