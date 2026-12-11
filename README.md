# Even Sights Architects — Website

Single-page website for Even Sights Architects (architecture, interior design and residential planning, Bahadurgarh, Haryana).

Static site: HTML, CSS and vanilla JavaScript, with no build step and no dependencies. Open `index.html`, or serve the folder:

```bash
python3 -m http.server 8080
```

## Structure
- `index.html`: page markup, SEO meta and LocalBusiness structured data
- `css/style.css`: design system (brand colours as CSS variables) and all layouts
- `js/script.js`: navigation, reveals, services stage, portfolio filters, lightbox, interiors rail, process timeline and enquiry form
- Images are served from the Unsplash CDN (`images.unsplash.com`, auto-format WebP/AVIF/JPEG) so they load wherever the page is opened; local copies and credits are in `assets/images/` (see `CREDITS.md`)
- Fonts: Jost (headings, navigation) and Mulish (body), loaded from Google Fonts
- `robots.txt`, `sitemap.xml`

## Publish with GitHub Pages
Repo **Settings → Pages → Deploy from a branch → `main` / `(root)`**. The site is then served at `https://142003rupeshkaushik-glitch.github.io/evensitesarchitects/`.

## Before launch
1. **Form backend:** set `FORM_ENDPOINT` at the top of `js/script.js` (e.g. a Formspree URL). Until then, enquiries are handed to WhatsApp with all details pre-filled.
2. **Domain:** replace `https://www.example.com/` in `index.html`, `robots.txt` and `sitemap.xml`.
3. **Instagram:** replace the "coming soon" footer entry with the verified profile link.
4. **Founder credit:** a commented placeholder in the About section is left for the owner to confirm.
5. **Photography:** all images are Unsplash design inspiration, labelled as such on the site. Replace them with the studio's own project photos when available.
