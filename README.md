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
- `assets/images/`: responsive WebP photography (see `assets/images/CREDITS.md`)
- `assets/fonts/`: self-hosted Cormorant Garamond and Manrope
- `robots.txt`, `sitemap.xml`

## Before launch
1. **Form backend:** set `FORM_ENDPOINT` at the top of `js/script.js` (e.g. a Formspree URL). Until then, enquiries are handed to WhatsApp with all details pre-filled.
2. **Domain:** replace `https://www.example.com/` in `index.html`, `robots.txt` and `sitemap.xml`.
3. **Instagram:** replace the "coming soon" footer entry with the verified profile link.
4. **Founder credit:** a commented placeholder in the About section is left for the owner to confirm.
5. **Photography:** all images are Unsplash design inspiration, labelled as such on the site. Replace them with the studio's own project photos when available.
