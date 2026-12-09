# Instructions for Surya's coding agent

The `redesign/` folder in this repo holds two proposed redesigns of Surya's personal site. They were prepared for Surya to review. **Nothing here replaces the live site.** Surya decides whether to adopt one, and you act only on his instructions.

## The live site, and why `redesign/` doesn't change it

- The repo root (`index.html`, `styles.css`, `script.js`, `resume.pdf`, `_redirects`, `netlify.toml`) is the live site. Netlify deploys it from `main` with publish directory `.` and no build step.
- Everything new is inside `redesign/`. If it is merged into `main`, the homepage stays the same. The drafts only become reachable at `/redesign/`. Real files are served before the `_redirects` fallback (`/* /index.html 200`), so those paths work.
- Every page in `redesign/` has `<meta name="robots" content="noindex">`, so search engines skip the drafts.
- Do not edit the root files, `netlify.toml` or `_redirects` unless Surya asks you to adopt a design.

## What is in `redesign/`

```
redesign/
  index.html          picker page: both designs side by side, each links to its full page
  design-a/           "Inference": dark first; embedding-space banner (the pointer runs a
    index.html          nearest-neighbour query), portrait in a detection box, train/val loss
    fonts/              divider, numbered project index, stack. Fonts are self-hosted (SIL OFL).
  design-b/           "Blueprint": light first, engineering-paper grid, animated agent-request
    index.html          schematic, filterable project list. Loads fonts from Google Fonts.
  shared/
    avatar.jpg        illustrated portrait used by both designs
    resume.pdf        identical copy of the root resume.pdf
  screenshots/        full-page captures of design A (desktop dark and light, phone)
  llms.txt            plain-text profile for AI assistants (llmstxt.org format), ready for the root
```

This file, `instructions.md`, sits at the repo root so you find it first. It is not linked from any page, but because Netlify publishes the whole repo, it becomes readable at `/instructions.md` once merged. Keep anything private out of it.

Each design is a single HTML file: CSS and JS are inline, and there is no framework or build step. Both read and write the theme choice in `localStorage` (`sv-theme-a` and `sv-theme-b`).

## Previewing locally

From the repo root:

```bash
python3 -m http.server 4321
```

Then open `http://localhost:4321/redesign/`. Open it through the server, not as a file, because the designs use relative paths such as `../shared/avatar.jpg`.

## If Surya chooses a design

Do this on a new branch and open a pull request for him to approve. Never push to `main` directly.

1. Replace the root site with the chosen design:
   - Split its inline `<style>` into `styles.css` and its main inline `<script>` into `script.js`, to keep the repo's three-file layout. Keep the small theme script in `<head>` inline: it runs before paint and prevents a flash of the wrong theme.
   - Change `../shared/avatar.jpg` to `assets/avatar.jpg` (copy the file there), and `../shared/resume.pdf` to `resume.pdf`.
   - For design A, copy `design-a/fonts/` to `fonts/`, licences included. Optionally add a long cache header for `/fonts/*` in `netlify.toml`.
   - Rename the localStorage key to something neutral, such as `theme`.
   - **Remove the `noindex` meta tag** from the page that becomes the homepage.
2. Move `redesign/llms.txt` to the repo root (`/llms.txt`), and check it matches what the site says.
3. Update `README.md` so its file list matches the new layout.
4. Preview locally: check dark and light themes, a phone width, the résumé link, every project link, and that the console shows no errors.
5. When the new homepage is merged and live, delete `redesign/`, unless Surya wants to keep it, and update this file to describe the site as it then is.

The reference adoption of design A is in this repo's history: commit `8f58b17` on branch `redesign/applied-ai-ml`.

## Open items to confirm with Surya before adopting

- The location line says "Virginia".
- "Research Crew" links to his GitHub profile, because its repo wasn't found. Replace it with the real link, here and in `llms.txt`.
- The footer quotes were picked for him: Feynman in A, Dijkstra in B. He may want his own.
- Layrs is left off both designs on purpose: the site should read as an applied AI/ML engineer's. Add it back only if he asks.
- The phone number is not on the page. The linked résumé PDF still shows it.

## Content rules

- Every claim comes from his résumé, his public repos or his Hugging Face page. Don't invent metrics, employers or dates. If something is unclear, ask Surya.
- Keep the copy plain and specific, written in his first person, with no hype words.
- When the projects change, update the project list in the chosen design and the `## Projects` section of `llms.txt` together.

## Keeping llms.txt current

`llms.txt` follows llmstxt.org. Its structure is: an H1 name, a one-line summary in a `>` blockquote, short details, then `##` sections of `- [Title](url): description` links. Site-internal links are root-relative, such as `/resume.pdf`. Update it whenever the role, experience, projects or links change.
