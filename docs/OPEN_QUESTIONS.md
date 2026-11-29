# Open questions

The single running list. Claude reads it out at the start of every session (see CLAUDE.md) and at
the end of every phase. Add new questions here, and delete them once answered (record the answer
in the status log or the relevant content file). Placeholders the client must supply are listed in
detail in `PLACEHOLDERS.md`.

Last updated: 2026-11-29 (after Phase 9.3)

Decided 2026-11-29: the client's approval to name Mansa-X is enough (SIB's written approval is
sought in parallel); Phases 9.1, 9.2 and 9.3 merged to production; the 9.2 brief was approved. Answered
by the client the same day and closed: the SIB agreement is in force; the CISI Level 2 certificate
is held; Mansa-X may be named in text; Savantho introduces no other provider's products.
Registration (PVT-QQ1ORKDE, incorporated 9 June 2026) and the postal address (P.O. Box 23–80201,
Malindi) are filled.

## Decisions for you

1. **Shariah hero watermark:** keep the 280-line lattice draw, stars only, or static? (Lighthouse
   73 at raw 4× CPU on this laptop; 98 at 2× after Phase 9.2.)
2. **`/styleguide` in production:** keep it (noindex, unlisted) or remove it before launch?
3. **HSTS preload:** turn on once the domain is final on Cloudflare.
4. **Three dark areas on the homepage** (hero, photographic band, closing CTA): keep, lighten the
   CTA band to paper, or move the photographic band above 03? See the Phase 9.3 report; with the
   placeholder the band reads as flat ink, so judge again once the photograph exists.
5. **Photographic band statement** (14 words max, `home.yaml` → `photo.statement`). Draft:
   "Wealth is built slowly, in the open, by people who read the terms." Alternatives: "What
   lasts is decided slowly, on paper, before any money moves." / "Every plan we write is meant
   to outlast the people who signed it."

## Accounts and keys

6. **GA4:** measurement ID (`PUBLIC_GA4_ID`), retention period (`[[14 months]]` in
   `privacy.md`), register the six goals.
7. **Resend:** API key and a verified sender on savantho.net. Until then the form returns 503 and
   offers WhatsApp.

## For SIB (via the client)

8. **S1, scope of the appointment:** does it cover Mansa-X Shariah, or only the Mansa-X Special
   Fund? Until confirmed, the Shariah page says Savantho does not introduce it
   (`shariah-compliant-finance.md` → `fund.introduced: false`).
9. **S2, minimum investment:** KES 250,000 or KES 100,000? SIB's pages disagree; the fund page
   shows `[[MINIMUM INVESTMENT]]`.
10. **S3, USD performance charge:** 10% or 15%? SIB's pages disagree. Not shown on the site
   either way; needed for the written note to clients.
11. **S4, fund manager entity:** "Standard Investments Trust Funds" (disclaimer, About) is not on
   SIB's public pages. Confirm the name to use.
12. **S5, Shariah Advisory Board:** the current members (`[[SHARIAH BOARD MEMBERS]]`).
13. **S6, compliance review:** SIB to review `/services/mansa-x-special-fund`, the risk warning
    and the Shariah clause (live), and to give written approval for naming Mansa-X.
14. **Marks:** SIB's written approval before any SIB or Mansa-X logo, wordmark or other brand
    asset is used (clause 13.5). The site is text-only until then.

## From the client (Savantho)

15. **Registered office:** the physical street address (`[[REGISTERED OFFICE]]`). Until it is
    known, the site shows only the P.O. box, labelled "Postal address".
16. **CISI certificate holder:** the name the certificate is held in
    (`[[CISI CERTIFICATE HOLDER]]`, About → On the record).
17. **Financial literacy FAQ:** "we receive nothing from any provider for what we teach" and "we
    do not recommend specific financial products" are still on that page. Confirm Mansa-X is
    never introduced through training; otherwise the answer needs rewording.
18. **Mansa-X page copy:** confirm Savantho can stand behind "Who this is not for", the four
    steps (including the written note and the review after the lock-in), and "Most people who
    talk to us about Mansa-X end up with a plan first".
19. **Search details:** social profile URLs (`sameAs`) and opening hours.
20. **Services:** confirm timelines, proposal turnaround, fees wording, formats (Kiswahili),
    scope lines, and the Shariah reviewer arrangement (Savantho's own reviewer, distinct from the
    fund's board).
21. **Homepage:** confirm the process outcomes and value proofs.
22. **Insights:** a reviewer and fact check for each of the three guides, reserve targets, cover
    photographs, and whether to keep the Business finance subject.
23. **Assets:** founder name, photo and bio, logo vectors, and the rest of `PLACEHOLDERS.md`.
    **Logo:** the supplied raster lockup is live on ink (footer, About) with its tagline typo
    ("INNOVATIO N"); ask the designer for the corrected vector files in `docs/BRAND-ASSETS.md` §1.
    The supplied logo, favicons and door photo are kept in `docs/brand-reference/` (git-ignored,
    never shipped); `docs/BRAND-ASSETS.md` lists the vector files and the photo shoot to ask for.

## For the advocate

24. **Sign-off on the compliance copy now live:** the About fee section and "Regulatory
    position" row (9.1), `disclaimer.md` and `disclaimer-details.md` (9.1), the Mansa-X page,
    `risk-warning.md` (full and compact) and the Shariah fund clause (9.2).
25. Consent checkbox vs notice line on the enquiry form, retention periods, providers, ODPC
    registration, and sign-off on `/privacy`, `/terms` and `/disclaimer` (still drafts under
    `[[ADVOCATE NAME]]`).
