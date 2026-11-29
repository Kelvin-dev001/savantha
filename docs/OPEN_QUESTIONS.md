# Open questions

The single running list. Claude reads it out at the start of every session (see CLAUDE.md) and at
the end of every phase. Add new questions here, and delete them once answered (record the answer
in the status log or the relevant content file). Placeholders the client must supply are listed in
detail in `PLACEHOLDERS.md`.

Last updated: 2026-11-29

Answered by the client on 2026-11-29 and closed: the SIB agreement is in force; the CISI Level 2
certificate is held; Mansa-X may be named in text; Savantho introduces no other provider's
products. Registration (PVT-QQ1ORKDE, incorporated 9 June 2026) and the postal address (P.O. Box
23–80201, Malindi) are filled.

## Decisions for you

1. **Shariah hero watermark:** keep the 280-line lattice draw, stars only, or static? (Lighthouse
   73 at raw 4× CPU on this laptop; 100 at 2×.)
2. **`/styleguide` in production:** keep it (noindex, unlisted) or remove it before launch?
3. **HSTS preload:** turn on once the domain is final on Cloudflare.
4. **SIB sign-off on naming Mansa-X:** `docs/SIB-AGREEMENT.md` §5 asks for SIB's *written*
   approval to name Mansa-X and SIB compliance sign-off on any page that names it. Phase 9.1
   shipped on the client's approval alone (About, disclaimer, Shariah and wealth-planning FAQs,
   homepage FAQ, `llms.txt`). Ask SIB, or accept the client's approval as enough.
5. **Merge 9.1 to `main`:** it deploys to production. Merge now on the client's facts, or after
   the advocate signs off the new fee and disclaimer copy?

## Accounts and keys

6. **GA4:** measurement ID (`PUBLIC_GA4_ID`), retention period (`[[14 months]]` in
   `privacy.md`), register the six goals.
7. **Resend:** API key and a verified sender on savantho.net. Until then the form returns 503 and
   offers WhatsApp.

## From the client (Savantho)

8. **Registered office:** the physical street address (`[[REGISTERED OFFICE]]`). The certificate
   does not carry one; until it is known, the site shows only the P.O. box, labelled "Postal
   address".
9. **CISI certificate holder:** the name the CISI Level 2 certificate is held in
   (`[[CISI CERTIFICATE HOLDER]]`, About → On the record).
10. **SIB and Mansa-X marks:** SIB's written approval before any logo, wordmark or other brand
    asset is used (clause 13.5). The site is text-only until then.
11. **Financial literacy FAQ:** "we receive nothing from any provider for what we teach" and "we
    do not recommend specific financial products" are still on that page. Confirm Mansa-X is
    never introduced through training; otherwise the answer needs rewording.
12. **Search details:** social profile URLs (`sameAs`) and opening hours.
13. **Services:** confirm timelines, proposal turnaround, fees wording, formats (Kiswahili), scope
    lines, and the Shariah reviewer arrangement (may resolve to the Mansa-X Shariah board; Phase
    9.2).
14. **Homepage:** confirm the process outcomes and value proofs.
15. **Insights:** a reviewer and fact check for each of the three guides, reserve targets, cover
    photographs, and whether to keep the Business finance subject.
16. **Assets:** founder name, photo and bio, logo vectors, and the rest of `PLACEHOLDERS.md`.

## For the advocate

17. **Sign-off on the Phase 9.1 copy:** the About fee section (commission paid by Standard
    Investment Bank, conflict handling, Mansa-X as the only product), the "Regulatory position"
    row, the new `disclaimer.md` statement and the `disclaimer-details.md` changes ("What we
    do", "What we do not do", "How we are paid").
18. Consent checkbox vs notice line on the enquiry form, retention periods, providers, ODPC
    registration, and sign-off on `/privacy`, `/terms` and `/disclaimer` (still drafts under
    `[[ADVOCATE NAME]]`).
