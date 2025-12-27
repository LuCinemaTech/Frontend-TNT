# Frontend (Next.js + TypeScript + Tailwind + Supabase)

This folder will hold the Next.js TypeScript frontend. Quick setup steps:

1. Scaffold a new Next.js app with TypeScript and Tailwind (recommended):

```bash
# from the Frontend-Tables-Tops/ folder
npx create-next-app@latest . --ts --tailwind
npm install @supabase/supabase-js
```

2. Create a Supabase client wrapper at `lib/supabaseClient.ts`:

```ts
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)
```

3. Run the dev server:

```bash
npm run dev
# open http://localhost:3000
```

4. Recommended pages to add next:
- sign-in / sign-up using Supabase
- simple dashboard that reads role from backend
- real-time session page connecting to `ws://localhost:8000/ws/session/{id}`
