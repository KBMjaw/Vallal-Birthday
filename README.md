# Mr. Karthik – Cinematic Birthday Journey

A cinematic, single-page birthday surprise built with **React + Vite, Tailwind CSS,
Framer Motion and React Three Fiber**.

## The experience
1. **Upload** – white & orange screen: *"Mr. Karthik, Please Upload Your Photo"* (camera or gallery, preview, Continue).
2. **Intro** – screen darkens, his photo appears, the two questions, then a 3D universe
   (stars, galaxies, nebulae) collapses into a **Big Bang**.
3. **Birth** – *December 5, 1992 · The beginning of a beautiful journey…* (illustrated newborn).
4. **Age transformation** – newborn → toddler → child → school boy → teenager → young adult → his uploaded photo.
5. **Life journey** – scrolling chapters: Childhood, Growing Up, Marriage (≈2018, marked approximate),
   Family (Nandhana Sri, about 7), Sri Vallal Agency · Branch MD, Personality, *Vanakam nga!*
6. **Finale** – golden glow portrait, fireworks, confetti and the Tamil & English wishes. Replay button.

Sound on/off is top-right. The music is an original score generated in the browser
(no external audio). A refresh keeps the uploaded photo (session storage) and returns to the upload screen.

## AI age transformation
`api/age.js` is a Vercel serverless function that runs the identity-preserving
age-transformation model **SAM** (`yuval-alaluf/sam`) on Replicate, using the uploaded photo.

* Set `REPLICATE_API_TOKEN` in Vercel → Project → Settings → Environment Variables. The key stays on
  the server and is never sent to the browser.
* Optional: `AGE_MODEL` (default `yuval-alaluf/sam`) or `AGE_MODEL_VERSION` to pin a version.
* AI runs in the background from the moment he presses Continue (≈30 s of intro covers the wait).
* **Without a token, or if the AI fails/times out**, the site plays an *illustrated* age journey
  (golden line-art face that grows up) and clearly labels it
  "Artistic illustration of the years · not an AI transformation". It never claims AI was used when it wasn't.
* Privacy: the photo is only sent to Replicate when a token is configured.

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
Deploy: import this GitHub repo at vercel.com/new (framework preset **Vite** is detected), add
`REPLICATE_API_TOKEN`, deploy.
