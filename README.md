# Even Sights Architects website

Single-page website for Even Sights Architects, an architecture and interior design studio in Omaxe City, Bahadurgarh, Haryana.

It is a static site: HTML, CSS and vanilla JavaScript, with no framework, no build step and no dependencies. It deploys to Vercel as-is (framework preset "Other", no build command, output directory = repository root).

Run it locally:

```bash
python3 -m http.server 8080
```

## Structure
- `index.html`: markup, SEO and Open Graph metadata, LocalBusiness structured data
- `css/style.css`: design tokens (brand palette, type scale) and all layouts
- `js/script.js`: header state, mobile menu, reveals, gallery filters, lightbox, enquiry form
- `assets/images/`: optimised WebP photographs at 800 and 1600 px (hero also 2400 px), plus `og-image.jpg`; sources in `CREDITS.md`
- `assets/fonts/`: self-hosted Cormorant Garamond (headings) and Manrope (text)
- `assets/icons/favicon.svg`, `robots.txt`, `sitemap.xml`

## Configuration still needed
1. **Form backend.** Set `FORM_ENDPOINT` at the top of `js/script.js` to a service that accepts JSON POSTs (for example Formspree). Until then the form validates the enquiry and hands it to WhatsApp with every field pre-filled; it never reports an enquiry as sent.
2. **Google reviews link.** The trust section links to a Google Maps search for the studio. Replace it with the official Google Business Profile link once confirmed. The 5.0 rating and 178 reviews are shown as supplied by the studio; update them when they change.
3. **Domain.** Canonical, Open Graph, `robots.txt` and `sitemap.xml` use `https://evensitesarchitects-r85d.vercel.app/`. Change them if a custom domain is added.
4. **Social profiles.** No Instagram or other social link is shown, because no official account was confirmed.
5. **Founder credit.** No founder is named on the site until the name and role are confirmed.
6. **Photography.** All photographs are Unsplash design references, described on the site as an editorial collection, never as the studio's own projects. Replace them with the studio's own project photography when available.
