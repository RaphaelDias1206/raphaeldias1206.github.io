# E-Fit

Personal gym and diet tracker: weekly plan, set logging with weight suggestions, records, recovery, diet diary with plate photo analysis, 1,420 illustrated exercises and 77 programs. Portuguese and English.

## Run

It is a static site. GitHub Pages serves it from the root of the `main` branch. It also works offline once installed (Share > Add to Home Screen on iPhone).

## Account in the cloud (Supabase, free)

1. Create a project at supabase.com.
2. SQL Editor > New query > paste `supabase.sql` > Run.
3. Authentication > URL Configuration: set Site URL to the GitHub Pages address.
4. Project Settings > API: copy the Project URL and the anon (publishable) key into `config.js`.

The anon key is public by design. Row Level Security keeps each account's rows private.

## AI (free)

In the app: Settings > Free AI. Paste one or more free keys (Google Gemini, Groq, OpenRouter). Keys stay on the device and never go to the account or this repository. When one provider hits its daily limit, the next one answers.

## Credits

Exercise illustrations and data by RepDB (repdb.co). Photos from Free Exercise DB (public domain). 3D exercise animations by OpenReps (github.com/murillowelsi/openreps), CC BY 4.0, male and female figures. Barlow, Barlow Condensed and Plus Jakarta Sans fonts under the SIL Open Font License. Extra exercise metadata by MoveKit (movekit.com), CC BY 4.0. Foods from the Brazilian Food Composition Table (TACO, NEPA/UNICAMP). Not medical advice.
