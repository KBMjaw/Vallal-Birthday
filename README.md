# Mr. Karthik – Cinematic Birthday Journey

A cinematic, single-page birthday surprise built with **React + Vite, Tailwind CSS,
Framer Motion and React Three Fiber**.

## The experience (~40 seconds after Continue)
1. **Upload** – white & orange screen. AI starts working the moment the photo is chosen.
2. **Intro (~10 s)** – his photo, the two questions, 3D universe → **Big Bang**.
3. **Birth (~3 s)** – *December 5, 1992 · The beginning of a beautiful journey…*
4. **AI age journey (~8 s)** – AI portraits made from his photo at 3, 7, 12, 17 and 23 → his real photo.
5. **Story (~11 s, auto-play, tap to skip ahead)** – Marriage with Mathi (≈2018), Nandhana Sri (about 7),
   Sri Vallal Agency · Branch MD, personality + *Vanakam nga!*
6. **Finale** – fireworks, and **"இனிய பிறந்தநாள் வாழ்த்துக்கள் கார்த்தி மாமா"** spelled out letter by letter
   (and spoken aloud if the phone has a Tamil voice), then the English wishes and Replay.

## AI (Vercel AI Gateway)
`api/age.js` sends his photo to an image-editing model through **Vercel AI Gateway**
(default `google/gemini-2.5-flash-image`, override with `AI_IMAGE_MODEL`) and asks for the same face at
different ages plus a wedding-day portrait. Auth is automatic on Vercel (project OIDC token); or set
`AI_GATEWAY_API_KEY`. Nothing secret reaches the browser. 6 images ≈ US$0.25 per run.
If the AI isn't available or takes longer than 15 s, an illustrated (clearly labelled) journey plays instead.

## Real wedding / family photos
Add `public/photos/wedding.jpg` and `public/photos/family.jpg` (see `public/photos/README.md`) and push.
They replace the AI wedding portrait and the family star artwork.

## Accuracy
Only facts given in the brief are shown. The marriage year (≈2018) and Nandhana Sri's age (about 7)
are labelled approximate. No childhood photos, schools, career dates or awards are invented;
rings, stars and the newborn are marked as illustrations.

## Logo
`public/vallal-logo.svg` is a recreation of the Sri Vallal Agency logo. To use the original file, add it
as `public/vallal-logo.png` and change `LOGO_SRC` in `src/lib/brand.js`.

## Develop / deploy
```bash
npm install
npm run dev        # http://localhost:5173 (the /api route needs `vercel dev`)
npm run build
```
Deploy: push to GitHub; Vercel redeploys automatically.
