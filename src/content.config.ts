import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Compliance-sensitive copy lives in content files so an advocate can review it in one place.
 * Phase 6 completes `insights` (list, article template, bodies).
 */
const legal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().optional(),
    updated: z.coerce.date().optional(),
    reviewedBy: z.string().optional(),
    /** risk-warning.md only: the eyebrow, and the short form used by <RiskWarning compact>. */
    label: z.string().optional(),
    compact: z.string().optional(),
    compactLink: z.object({ label: z.string(), href: z.string() }).optional(),
  }),
});

/** Service slugs (routes under /services). Each has one file in src/content/services/. */
export const serviceSlugs = [
  'wealth-planning',
  'shariah-compliant-finance',
  'real-estate',
  'trade-finance',
  'financial-literacy',
  'project-me',
] as const;
const serviceSlug = z.enum(serviceSlugs);

const label = z.string();
const link = z.object({ label: z.string(), href: z.string() });
const headline = z
  .array(z.object({ text: z.string(), emphasis: z.string().optional() }))
  .min(1)
  .max(3);

/** Homepage copy, one YAML file, one key per section. */
const home = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/home' }),
  schema: ({ image }) =>
    z.object({
      seoTitle: z.string().max(60 - ' | Savantho Consultancy'.length),
      seoDescription: z.string().max(155),
      hero: z.object({
        headline,
        lead: z.string(),
        primaryCta: z.string(),
        secondaryCta: link,
        next: z.object({
          label,
          steps: z.array(z.object({ title: z.string(), detail: z.string() })).length(3),
        }),
      }),
      /**
       * Credentials band under the hero, on the homepage and the Grow service pages. Text only,
       * no logos (SIB agreement, clause 13.5); "appointed", never "partner" (lint:copy).
       */
      credentials: z.object({
        label,
        items: z
          .array(
            z
              .object({
                term: label,
                /** Literal value, or read from site.ts. */
                value: z.string().optional(),
                from: z.enum(['registration']).optional(),
                note: z.string().optional(),
                link: link.optional(),
              })
              .refine((i) => Boolean(i.value) !== Boolean(i.from), {
                message: 'Give each credential either a value or a `from`, not both.',
              }),
          )
          .length(4),
      }),
      audiences: z.object({
        label,
        /** The heading sentence. Segments with `note` are the audiences, footnoted 1–3. */
        sentence: z.array(z.object({ text: z.string(), note: z.number().int().optional() })),
        askingLabel: label,
        items: z
          .array(
            z.object({
              title: z.string(),
              question: z.string(),
              body: z.string(),
              services: z.array(serviceSlug).min(1),
              /** The card's line drawing (decorative): a Lamu doorway, a dhow, a circle of people. */
              emblem: z.enum(['doorway', 'dhow', 'circle']),
            }),
          )
          .length(3),
      }),
      pillars: z.object({
        label,
        heading: z.string(),
        lead: z.string(),
        link,
        countLabel: z.object({ one: z.string(), many: z.string() }),
        open: z.string(),
      }),
      process: z.object({
        label,
        heading: z.string(),
        lead: z.string(),
        outcomeLabel: label,
        stepLabel: label,
        steps: z
          .array(z.object({ title: z.string(), body: z.string(), outcome: z.string() }))
          .length(4),
      }),
      /**
       * Photographic band between 03 and 04: full-bleed, duotone ink → gold. `image` stays empty
       * until the commissioned shoot (docs/BRAND-ASSETS.md §4); a placeholder renders until then.
       */
      photo: z.object({
        /** One statement over the image, 14 words at most. */
        statement: z.string().refine(
          (s) => wordCount(s) <= 14,
          (s) => ({
            message: `The photo statement is ${wordCount(s)} words; 14 at most.`,
          }),
        ),
        /** The place the photograph was taken, named in the corner. */
        place: z.string(),
        alt: z.string(),
        /** Art-direction note shown on the placeholder. */
        placeholderCaption: z.string(),
        /**
         * One 16:9 photograph in src/assets/photography/, through astro:assets. Below 768 px
         * CSS crops it to 4:5 around `focus` (object-position syntax).
         */
        image: image().optional(),
        focus: z.string().default('50% 50%'),
      }),
      values: z.object({
        label,
        heading: z.string(),
        lead: z.string(),
        rows: z.array(z.object({ value: z.string(), proof: z.string() })).length(4),
        total: z.object({ label, text: z.string() }),
      }),
      stories: z.object({
        label,
        heading: z.string(),
        emptyLead: z.string(),
        emptyColumns: z.array(z.string()).length(3),
        emptyNote: z.string(),
      }),
      insights: z.object({
        label,
        heading: z.string(),
        lead: z.string(),
        link,
        pending: z.string(),
        minutes: z.string(),
      }),
      faq: z.object({
        label,
        heading: z.string(),
        link,
        items: z.array(z.object({ q: z.string(), a: z.string() })).length(4),
      }),
      cta: z.object({
        heading: headline,
        lead: z.string(),
        primary: z.string(),
        callLabel: label,
        emailLabel: label,
      }),
    }),
});

/**
 * Client stories. Empty until clients agree to be quoted: the homepage then explains why,
 * rather than inventing anything. `consent` must be literally true to publish.
 * Stories talk about the process and the experience, never investment returns.
 */
const stories = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/stories' }),
  schema: z.object({
    client: z.string(),
    service: serviceSlug,
    quote: z.string().max(280),
    consent: z.literal(true),
    consentDate: z.coerce.date(),
    order: z.number().default(0),
  }),
});

/** Insight categories (routes under /insights/category). Titles and lines live in pages.yaml. */
export const insightCategories = [
  'ethical-finance',
  'trade-finance',
  'family-finance',
  'business-finance',
] as const;

/**
 * Insights: MDX articles, financial education only. Compliance-sensitive copy: the same
 * banned phrases apply (npm run lint:copy), and no article recommends a product, provider
 * or security.
 *
 * `draft: true` means written but not yet reviewed. Drafts are built so they can be
 * reviewed in place, but carry a visible "awaiting review" note and `noindex`. To publish,
 * set `draft: false` and `publishedAt`.
 */
const insights = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/insights' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().max(90),
        /** The standfirst: one sentence that says what the reader will be able to do. */
        summary: z.string().max(200),
        category: z.enum(insightCategories),
        publishedAt: z.coerce.date().optional(),
        updatedAt: z.coerce.date().optional(),
        draft: z.boolean().default(false),
        /** Tie-break for undated drafts, lowest first. */
        order: z.number().int().default(0),
        /** Overrides the reading time computed from the body. */
        readingMinutes: z.number().int().positive().optional(),
        /** "In brief": the answer first, before the article. */
        keyPoints: z.array(z.string().max(220)).min(3).max(4),
        /** Who must review the text before it is published (rendered while a draft). */
        reviewedBy: z.string().optional(),
        /** Services the article leads to; the first is the closing call to action. */
        services: z.array(serviceSlug).min(1).max(2),
        whatsappMessage: z.string().startsWith('Hello Savantho'),
        /**
         * The cover. Without `image` a generated placeholder renders, using `caption` as its
         * art-direction note. `image` is a local file (src/assets/photography/), shown in full
         * colour at its own ratio; `alt` describes it, because on an article it carries meaning.
         */
        cover: z.object({ caption: z.string(), alt: z.string(), image: image().optional() }),
        seoTitle: z.string().max(60 - ' | Savantho Consultancy'.length),
        seoDescription: z.string().max(155),
      })
      .refine((a) => a.draft || a.publishedAt, {
        message: 'A published insight (draft: false) needs a publishedAt date.',
      }),
});

/** Answer-first FAQ answers: 40–60 words each (brief §4). */
const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const faqAnswer = z.string().refine(
  (a) => wordCount(a) >= 40 && wordCount(a) <= 60,
  (a) => ({ message: `FAQ answers must be 40–60 words (this one is ${wordCount(a)}).` }),
);

export const pillarKeys = ['grow', 'trade', 'build'] as const;
const pillarKey = z.enum(pillarKeys);

/**
 * The six services, one Markdown file each (frontmatter only). The schema follows the brief:
 * title, pillar, slug, summary, audience[], deliverables[], process[], timeline, faqs[],
 * whatsappMessage, seoTitle, seoDescription, order, plus the few fields the page template
 * needs to read well (answer-first intros, what we do not do, the Shariah principles).
 */
const services = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    /** Lower-case name used inside sentences ("Talk to us about trade finance"). */
    shortTitle: z.string(),
    pillar: pillarKey,
    slug: serviceSlug,
    /** One or two sentences: hub rows, related services, meta fallbacks. */
    summary: z.string().max(200),
    /** Hero paragraph, answer first: what the service is and what it is for. */
    lead: z.string(),
    /** How the work is delivered, e.g. "One-to-one, in person or online". */
    format: z.string(),
    audience: z.array(z.string()).min(3).max(5),
    deliverables: z
      .array(z.object({ title: z.string(), detail: z.string() }))
      .min(4)
      .max(6),
    /** What we do not do: plain statements of scope (compliance and trust). */
    boundaries: z.array(z.string()).min(2).max(4),
    process: z
      .array(z.object({ step: z.string(), detail: z.string() }))
      .min(3)
      .max(5),
    timeline: z.object({
      /** Short answer for the hero ledger, e.g. "Four to six weeks". */
      headline: z.string(),
      summary: z.string(),
      stages: z
        .array(z.object({ label: z.string(), duration: z.string() }))
        .min(3)
        .max(5),
    }),
    /** Answer-first paragraph under each section heading. */
    intros: z.object({ audience: z.string(), deliverables: z.string(), process: z.string() }),
    /** Optional explainer section (the Shariah screening principles). */
    principles: z
      .object({
        label,
        heading: z.string(),
        lead: z.string(),
        items: z
          .array(z.object({ term: z.string(), gloss: z.string(), detail: z.string() }))
          .min(3),
        reviewerLabel: label,
        reviewer: z.string(),
      })
      .optional(),
    /**
     * Optional clause naming the fund a client could use (Shariah page: Mansa-X Shariah).
     * `introduced` says whether Savantho's SIB appointment covers it; until SIB confirms,
     * it stays false and the page renders `notIntroduced` instead of `introducedText`.
     */
    fund: z
      .object({
        label,
        heading: z.string(),
        paragraphs: z.array(z.string()).min(1),
        introduced: z.boolean(),
        introducedText: z.string(),
        notIntroduced: z.string(),
        boardLabel: label,
        board: z.string(),
        boardNote: z.string(),
        sources: z.array(link).min(1),
        sourceNote: z.string(),
      })
      .optional(),
    /** Product risk warning on pages that discuss Mansa-X (see docs/prompts/PHASE-9-2.md §2). */
    riskWarning: z.enum(['full', 'compact']).optional(),
    faqs: z
      .array(z.object({ q: z.string(), a: faqAnswer }))
      .min(5)
      .max(6),
    related: z.array(serviceSlug).min(2).max(3),
    whatsappMessage: z.string().startsWith('Hello Savantho'),
    /** Rendered as "<seoTitle> | Savantho Consultancy", which must stay ≤ 60 characters. */
    seoTitle: z.string().max(60 - ' | Savantho Consultancy'.length),
    seoDescription: z.string().max(155),
    order: z.number().int(),
  }),
});

/** Pillars, the services hub, and the labels used by the service page template. */
const servicesHub = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/services-hub' }),
  schema: z.object({
    pillars: z
      .array(
        z.object({
          key: pillarKey,
          numeral: z.string(),
          title: z.string(),
          line: z.string(),
          intro: z.string(),
        }),
      )
      .length(3),
    hub: z.object({
      eyebrow: label,
      headline,
      lead: z.string(),
      proof: z.string(),
      indexLabel: label,
      countLabel: z.object({ one: z.string(), many: z.string() }),
      unsure: z.object({ heading: z.string(), body: z.string(), cta: z.string() }),
      seoTitle: z.string().max(37),
      seoDescription: z.string().max(155),
    }),
    page: z.object({
      breadcrumbLabel: label,
      breadcrumb: label,
      pillarLabel: label,
      heroCta: z.string(),
      heroLink: link,
      factsLabel: label,
      facts: z.object({
        format: label,
        timeline: label,
        firstStep: label,
        firstStepValue: z.string(),
        fees: label,
        feesValue: z.string(),
      }),
      sections: z.object({
        audience: z.object({ label, heading: z.string() }),
        deliverables: z.object({ label, heading: z.string() }),
        boundaries: label,
        total: z.object({ label, text: z.string() }),
        process: z.object({ label, heading: z.string() }),
        timeline: z.object({ label, heading: z.string(), note: z.string() }),
        faq: z.object({ label, heading: z.string(), link }),
        related: z.object({ label, heading: z.string() }),
      }),
      disclaimerLabel: label,
    }),
  }),
});

const seo = {
  seoTitle: z.string().max(60 - ' | Savantho Consultancy'.length),
  seoDescription: z.string().max(155),
};

/** /about: letter of introduction. Founder details stay [[PLACEHOLDERS]] until supplied. */
const about = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/about' }),
  schema: z.object({
    ...seo,
    hero: z.object({
      eyebrow: label,
      headline,
      lead: z.string(),
      proof: z.string(),
      logoAlt: z.string(),
    }),
    founder: z.object({
      label,
      heading: z.string(),
      portraitCaption: z.string(),
      portraitAlt: z.string(),
      nameLabel: label,
      name: z.string(),
      role: z.string(),
      quote: z.string(),
      story: z.array(z.string()).min(1),
    }),
    values: z.object({
      label,
      heading: z.string(),
      lead: z.string(),
      articleLabel: label,
      practiceLabel: label,
      items: z
        .array(z.object({ value: z.string(), means: z.string(), practice: z.string() }))
        .length(4),
    }),
    record: z.object({
      label,
      heading: z.string(),
      lead: z.string(),
      rows: z
        .array(
          z.object({
            term: z.string(),
            /** Literal value, or one read from site.ts / the services collection. */
            value: z.string().optional(),
            from: z.enum(['legalName', 'registration', 'address', 'shariahReviewer']).optional(),
            note: z.string().optional(),
            link: link.optional(),
          }),
        )
        .min(3),
    }),
    fees: z.object({
      label,
      heading: z.string(),
      lead: z.string(),
      items: z
        .array(z.object({ title: z.string(), detail: z.string(), link: link.optional() }))
        .min(3)
        .max(7),
      total: z.object({ label, text: z.string() }),
    }),
  }),
});

/**
 * /contact: the three-question enquiry (what you need, your goal, where to reach you),
 * plus every label and error message the form and its endpoint use.
 */
const contact = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/contact' }),
  schema: z.object({
    ...seo,
    hero: z.object({ eyebrow: label, headline, lead: z.string(), proof: z.string() }),
    ways: z.object({
      label,
      whatsapp: z.object({ heading: z.string(), body: z.string(), cta: z.string() }),
      call: label,
      email: label,
      hours: label,
      office: label,
      mapCaption: z.string(),
      mapAlt: z.string(),
    }),
    form: z.object({
      label,
      heading: z.string(),
      intro: z.string(),
      progressLabel: label,
      ofLabel: label,
      questions: z.object({
        need: z.object({ short: label, question: z.string(), help: z.string() }),
        goal: z.object({ short: label, question: z.string(), help: z.string() }),
        reach: z.object({ short: label, question: z.string(), help: z.string() }),
      }),
      notSure: z.object({ title: z.string(), line: z.string() }),
      goalHints: z.record(z.enum([...serviceSlugs, 'not-sure']), z.string()),
      fields: z.object({
        goal: label,
        name: label,
        channel: label,
        channels: z.object({ whatsapp: label, call: label, email: label }),
        replyBy: z.object({ whatsapp: z.string(), call: z.string(), email: z.string() }),
        phone: label,
        phoneHint: z.string(),
        email: label,
        consent: z.string(),
        consentLink: link,
        optional: label,
      }),
      buttons: z.object({
        next: label,
        back: label,
        submit: label,
        sending: label,
        another: label,
      }),
      errors: z.object({
        summary: z.string(),
        need: z.string(),
        goalShort: z.string(),
        goalLong: z.string(),
        name: z.string(),
        phone: z.string(),
        email: z.string(),
        consent: z.string(),
        rate: z.string(),
        server: z.string(),
        whatsappFallback: label,
      }),
      success: z.object({
        heading: z.string(),
        body: z.string(),
        receiptLabel: label,
      }),
    }),
    thankYou: z.object({
      seoTitle: z.string(),
      eyebrow: label,
      heading: z.string(),
      body: z.string(),
      home: link,
    }),
    notSent: z.object({
      seoTitle: z.string(),
      eyebrow: label,
      heading: z.string(),
      body: z.string(),
      cta: label,
      back: link,
    }),
  }),
});

/** Copy for the smaller pages: /faq, the legal template, 404. */
const pages = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/pages' }),
  schema: z.object({
    faq: z.object({
      ...seo,
      eyebrow: label,
      headline,
      lead: z.string(),
      indexLabel: label,
      general: z.object({ key: z.string(), title: z.string(), line: z.string() }),
      countLabel: z.object({ one: z.string(), many: z.string() }),
      serviceLink: label,
      more: z.object({
        heading: z.string(),
        body: z.string(),
        cta: label,
        whatsappMessage: z.string().startsWith('Hello Savantho'),
        link,
      }),
    }),
    legal: z.object({
      breadcrumb: label,
      updatedLabel: label,
      reviewedLabel: label,
      contentsLabel: label,
      statementLabel: label,
      draftNote: z.string(),
      questions: z.object({ heading: z.string(), body: z.string() }),
    }),
    /** /insights, /insights/category/[category] and the article template. */
    insights: z.object({
      ...seo,
      eyebrow: label,
      headline,
      lead: z.string(),
      proof: z.string(),
      indexLabel: label,
      allLabel: label,
      countLabel: z.object({ one: z.string(), many: z.string() }),
      categories: z
        .array(
          z.object({
            key: z.enum(insightCategories),
            title: z.string(),
            line: z.string(),
            seoDescription: z.string().max(155),
          }),
        )
        .length(insightCategories.length),
      featureLabel: label,
      briefLabel: label,
      readLabel: label,
      registerLabel: label,
      registerHeading: z.string(),
      categoryRegisterHeading: z.string(),
      draftLabel: label,
      minutes: label,
      empty: z.object({ heading: z.string(), body: z.string() }),
      article: z.object({
        breadcrumb: label,
        meta: z.object({
          category: label,
          reading: label,
          published: label,
          updated: label,
          status: label,
          reviewedBy: label,
        }),
        draftStatus: z.string(),
        draftNote: z.string(),
        contentsLabel: label,
        educationNote: z.string(),
        disclaimerLabel: label,
        talk: z.object({
          label,
          heading: z.string(),
          body: z.string(),
          cta: label,
          serviceLabel: label,
        }),
        next: z.object({ label, heading: z.string() }),
      }),
    }),
    /** Search, sharing and AI search: OG card eyebrows, /llms.txt prose (Phase 7). */
    seo: z.object({
      homeLabel: label,
      og: z.object({
        home: label,
        legal: label,
        default: label,
      }),
      llms: z.object({
        summary: z.string(),
        intro: z.array(z.string()).min(1),
        servicesHeading: label,
        guidesHeading: label,
        guidesNote: z.string(),
        companyHeading: label,
        /** Line under Company: "<legal name>: <label> <registration>, <incorporated> <date>." */
        registration: z.object({ label, incorporated: label }),
        contactHeading: label,
        contactLabels: z.object({
          whatsapp: label,
          phone: label,
          email: label,
          hours: label,
          form: label,
        }),
        boundariesHeading: label,
        boundaries: z.array(z.string()).min(2),
        optionalHeading: label,
      }),
    }),
    /**
     * Analytics consent banner and the footer link that reopens it. Shown only when an
     * analytics provider is configured (PUBLIC_ANALYTICS_PROVIDER).
     */
    consent: z.object({
      label,
      heading: z.string(),
      body: z.object({ plausible: z.string(), ga4: z.string() }),
      allow: label,
      decline: label,
      privacy: link,
      saved: z.object({ granted: z.string(), denied: z.string() }),
      footerLink: label,
    }),
    notFound: z.object({
      seoTitle: z.string(),
      eyebrow: label,
      headline,
      lead: z.string(),
      linksLabel: label,
      links: z.array(z.object({ label: z.string(), href: z.string(), line: z.string() })).min(3),
      cta: label,
    }),
  }),
});

/**
 * Products Savantho is appointed to introduce (today only the Mansa-X Special Fund). Not
 * consultancy services: they are linked from their pillar but stay out of the six-service
 * catalogue. Every published fund fact names its source and the date it was read, so the
 * page cannot carry an unsourced figure (docs/prompts/PHASE-9-2.md §3).
 */
const sourceKey = z.string().regex(/^[a-z]+$/);
const products = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/products' }),
  schema: z
    .object({
      slug: z.string().regex(/^[a-z0-9-]+$/),
      pillar: pillarKey,
      name: z.string(),
      /** Label of the product's line in the mega-menu, mobile sheet and services hub. */
      navLabel: label,
      navSummary: z.string().max(160),
      ...seo,
      whatsappMessage: z.string().startsWith('Hello Savantho'),
      hero: z.object({
        eyebrow: label,
        headline,
        lead: z.string(),
        cta: z.string(),
        particularsLabel: label,
        particulars: z
          .array(z.object({ term: label, value: z.string() }))
          .min(3)
          .max(6),
      }),
      what: z.object({ label, heading: z.string(), paragraphs: z.array(z.string()).min(1) }),
      role: z.object({
        label,
        heading: z.string(),
        lead: z.string(),
        items: z
          .array(z.object({ title: z.string(), detail: z.string() }))
          .min(3)
          .max(5),
      }),
      notFor: z.object({
        label,
        heading: z.string(),
        lead: z.string(),
        prefix: label,
        items: z.array(z.string()).min(5).max(8),
        close: z.string(),
      }),
      suits: z.object({
        label,
        heading: z.string(),
        lead: z.string(),
        items: z.array(z.string()).min(3).max(5),
      }),
      terms: z.object({
        label,
        heading: z.string(),
        lead: z.string(),
        sourceLabel: label,
        rows: z
          .array(
            z.object({
              term: label,
              value: z.string(),
              note: z.string().optional(),
              sources: z.array(sourceKey).min(1),
              asOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            }),
          )
          .min(4),
        sources: z.record(sourceKey, link),
        sourceNote: z.string(),
      }),
      start: z.object({
        label,
        heading: z.string(),
        intro: z.string(),
        steps: z.array(z.object({ step: z.string(), detail: z.string() })).length(4),
      }),
      faq: z.object({
        label,
        heading: z.string(),
        link,
        items: z
          .array(z.object({ q: z.string(), a: faqAnswer }))
          .min(5)
          .max(6),
      }),
      related: z.array(serviceSlug).min(1).max(3),
      relatedLabel: label,
      relatedHeading: z.string(),
      disclaimerLabel: label,
    })
    .superRefine((p, ctx) => {
      for (const [i, row] of p.terms.rows.entries())
        for (const key of row.sources)
          if (!p.terms.sources[key])
            ctx.addIssue({
              code: 'custom',
              path: ['terms', 'rows', i, 'sources'],
              message: `Unknown source "${key}": add it to terms.sources.`,
            });
    }),
});

export const collections = {
  legal,
  products,
  home,
  stories,
  insights,
  services,
  servicesHub,
  about,
  contact,
  pages,
};
