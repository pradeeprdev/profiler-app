import React from 'react';
import {
  ResumeContentData,
  ResumeCustomizationData,
} from './types';

interface ResumeRendererProps {
  templateSlug: string;
  content: ResumeContentData;
  customization: ResumeCustomizationData;
}

function normalizeHref(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * Renders **bold** inline segments cleanly as <strong> without HTML injection.
 */
function renderRichText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function ResumeRenderer({
  templateSlug,
  content,
  customization,
}: ResumeRendererProps) {
  const accent = customization.accentColor || '#1d4ed8';
  const isSerif = customization.fontFamily === 'serif';
  const pad = customization.density === 'compact' ? 'p-6 sm:p-7' : 'p-8 sm:p-9';

  /* Deedy-Resume-OpenFont style: Split-weight centered masthead + 1/3 + 2/3 LaTeX density */
  if (templateSlug === 'deedy-resume') {
    const nameParts = content.fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ');
    const portfolioHref = normalizeHref(content.portfolioUrl);
    const githubHref = normalizeHref(content.githubUrl);
    const linkedinHref = normalizeHref(content.linkedin);

    return (
      <article
        className={`resume-sheet bg-white text-slate-800 shadow-sm border border-slate-200 mx-auto max-w-[820px] ${pad} ${
          isSerif ? 'font-serif' : 'font-sans'
        }`}
      >
        {/* Centered Deedy Header */}
        <header className="text-center border-b border-slate-300 pb-3 mb-4">
          <h1 className="text-3xl sm:text-[34px] tracking-tight text-slate-900 leading-none">
            <span className="font-extralight">{firstName} </span>
            <span className="font-semibold">{lastName}</span>
          </h1>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] text-slate-600 font-sans">
            {content.email ? (
              <a
                href={`mailto:${content.email}`}
                className="hover:underline"
                style={{ color: accent }}
              >
                {content.email}
              </a>
            ) : null}
            {content.phone ? (
              <>
                <span className="text-slate-300">|</span>
                <span>{content.phone}</span>
              </>
            ) : null}
            {portfolioHref ? (
              <>
                <span className="text-slate-300">|</span>
                <a
                  href={portfolioHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline font-medium"
                  style={{ color: accent }}
                >
                  Portfolio
                </a>
              </>
            ) : null}
            {githubHref ? (
              <>
                <span className="text-slate-300">|</span>
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline font-medium"
                  style={{ color: accent }}
                >
                  GitHub
                </a>
              </>
            ) : null}
            {linkedinHref ? (
              <>
                <span className="text-slate-300">|</span>
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline font-medium"
                  style={{ color: accent }}
                >
                  LinkedIn
                </a>
              </>
            ) : null}
          </div>
        </header>

        {/* 1/3 Left Sidebar + 2/3 Right Main Column */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 font-sans">
          {/* LEFT 1/3 SIDEBAR */}
          <aside className="md:col-span-4 space-y-4 text-[10.5px] leading-snug border-b md:border-b-0 md:border-r border-slate-200 pb-4 md:pb-0 md:pr-4">
            {content.skillGroups && content.skillGroups.length > 0 ? (
              <section className="space-y-2">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
                  Technical Skills
                </h2>
                <div className="space-y-1.5">
                  {content.skillGroups.map((grp) => (
                    <div key={grp.id}>
                      <p className="font-bold text-slate-900">{grp.category}</p>
                      <p className="text-slate-700">
                        {grp.items.join(' • ')}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {content.educations.length > 0 ? (
              <section className="space-y-1.5 pt-1">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
                  Education
                </h2>
                <div className="space-y-2">
                  {content.educations.map((ed) => (
                    <div key={ed.id}>
                      <p className="font-bold uppercase text-slate-900 text-[10.5px]">
                        {ed.institution}
                      </p>
                      <p className="text-slate-800">{ed.qualification}</p>
                      <p className="text-slate-500">{ed.period}</p>
                      {ed.details ? (
                        <p className="text-slate-600">{ed.details}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {content.softSkills && content.softSkills.length > 0 ? (
              <section className="space-y-1 pt-1">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
                  Soft Skills
                </h2>
                <ul className="space-y-0.5 text-slate-700">
                  {content.softSkills.map((s, i) => (
                    <li key={`${s}-${i}`}>• {s}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {content.profileLinks && content.profileLinks.length > 0 ? (
              <section className="space-y-1.5 pt-1">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
                  Coding Profiles
                </h2>
                <div className="space-y-1">
                  {content.profileLinks.map((pl) => {
                    const href = normalizeHref(pl.url);
                    return (
                      <div key={pl.id}>
                        <p className="font-bold text-slate-900">{pl.platform}</p>
                        {href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                            style={{ color: accent }}
                          >
                            {pl.handle}
                          </a>
                        ) : (
                          <span>{pl.handle}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </aside>

          {/* RIGHT 2/3 MAIN COLUMN */}
          <main className="md:col-span-8 space-y-4 text-[10.5px] leading-snug">
            {content.experiences.length > 0 ? (
              <section className="space-y-2.5">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
                  Experience
                </h2>
                <div className="space-y-3">
                  {content.experiences.map((exp) => (
                    <div key={exp.id} className="space-y-1">
                      <div className="flex flex-wrap items-baseline gap-x-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-900">
                          {exp.organization}
                        </span>
                        <span className="text-slate-400">|</span>
                        <span className="text-[11px] font-medium text-slate-700">
                          {exp.role}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500">
                        {[exp.period, exp.location].filter(Boolean).join(' | ')}
                      </p>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                        {exp.highlights.map((h, i) => (
                          <li key={i}>{renderRichText(h)}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {content.engagements.length > 0 ? (
              <section className="space-y-2.5 pt-1">
                <h2 className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">
                  Selected Projects
                </h2>
                <div className="space-y-3">
                  {content.engagements.map((proj) => {
                    const href = normalizeHref(proj.linkUrl);
                    const bullets =
                      proj.highlights && proj.highlights.length > 0
                        ? proj.highlights
                        : proj.impact
                          ? [proj.impact]
                          : [];
                    return (
                      <div key={proj.id} className="space-y-1">
                        <div className="flex flex-wrap items-baseline gap-x-1.5">
                          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-900">
                            {proj.title}
                          </span>
                          <span className="text-slate-400">|</span>
                          <span className="text-[11px] font-medium text-slate-700">
                            {proj.scope}
                          </span>
                        </div>
                        {(proj.period || href) ? (
                          <p className="text-[10px] text-slate-500 flex flex-wrap gap-x-1.5">
                            {proj.period ? <span>{proj.period}</span> : null}
                            {proj.period && href ? <span>|</span> : null}
                            {href ? (
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline"
                                style={{ color: accent }}
                              >
                                {proj.linkLabel || 'Link'}
                              </a>
                            ) : null}
                          </p>
                        ) : null}
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                          {bullets.map((b, i) => (
                            <li key={i}>{renderRichText(b)}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </main>
        </div>
      </article>
    );
  }

  /* Chartered Accountant Executive LaTeX-grade CV */
  if (templateSlug === 'chartered-accountant') {
    return (
      <article
        className={`resume-sheet bg-white text-slate-900 shadow-sm border border-slate-200 mx-auto max-w-[820px] ${pad} space-y-4 ${
          isSerif ? 'font-serif' : 'font-sans'
        }`}
      >
        <header className="border-b-2 pb-3" style={{ borderColor: accent }}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h1
                className="text-2xl sm:text-3xl font-bold tracking-tight"
                style={{ color: accent }}
              >
                {content.fullName}
              </h1>
              <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-700 font-sans">
                {content.headline}
              </p>
            </div>
            {content.credentialBadge ? (
              <span
                className="rounded border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider font-sans"
                style={{ borderColor: accent, color: accent }}
              >
                {content.credentialBadge}
              </span>
            ) : null}
          </div>

          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-slate-600 font-sans">
            {content.location ? <span>{content.location}</span> : null}
            {content.email ? <span>| {content.email}</span> : null}
            {content.phone ? <span>| {content.phone}</span> : null}
            {content.linkedin ? <span>| LinkedIn</span> : null}
          </div>
        </header>

        {content.summary ? (
          <section className="space-y-1">
            <h2
              className="text-[10.5px] font-bold uppercase tracking-[0.18em] font-sans border-b border-slate-200 pb-0.5"
              style={{ color: accent }}
            >
              Executive Profile
            </h2>
            <p className="text-[11px] leading-relaxed text-slate-700 font-sans">
              {renderRichText(content.summary)}
            </p>
          </section>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 font-sans">
          <aside className="md:col-span-4 space-y-3.5 text-[10.5px] border-b md:border-b-0 md:border-r border-slate-200 pb-3 md:pb-0 md:pr-4">
            {content.skillGroups && content.skillGroups.length > 0 ? (
              <section className="space-y-1.5">
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.16em] border-b border-slate-200 pb-0.5"
                  style={{ color: accent }}
                >
                  Practice Domains
                </h2>
                {content.skillGroups.map((grp) => (
                  <div key={grp.id}>
                    <p className="font-bold text-slate-900">{grp.category}</p>
                    <p className="text-slate-700">{grp.items.join(' • ')}</p>
                  </div>
                ))}
              </section>
            ) : content.coreCompetencies.length > 0 ? (
              <section className="space-y-1.5">
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.16em] border-b border-slate-200 pb-0.5"
                  style={{ color: accent }}
                >
                  Core Domains
                </h2>
                <ul className="space-y-0.5 text-slate-700">
                  {content.coreCompetencies.map((c, i) => (
                    <li key={`${c}-${i}`}>• {c}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {content.educations.length > 0 ? (
              <section className="space-y-1.5">
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.16em] border-b border-slate-200 pb-0.5"
                  style={{ color: accent }}
                >
                  Qualifications
                </h2>
                <div className="space-y-2">
                  {content.educations.map((ed) => (
                    <div key={ed.id}>
                      <p className="font-bold uppercase text-slate-900">
                        {ed.institution}
                      </p>
                      <p className="text-slate-800">{ed.qualification}</p>
                      <p className="text-slate-500">{ed.period}</p>
                      {ed.details ? (
                        <p className="text-slate-600">{ed.details}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {content.certifications.length > 0 ? (
              <section className="space-y-1">
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.16em] border-b border-slate-200 pb-0.5"
                  style={{ color: accent }}
                >
                  Fellowships &amp; Licenses
                </h2>
                <ul className="space-y-0.5 text-slate-700">
                  {content.certifications.map((c, i) => (
                    <li key={`${c}-${i}`}>• {c}</li>
                  ))}
                </ul>
              </section>
            ) : null}
          </aside>

          <main className="md:col-span-8 space-y-3.5 text-[10.5px]">
            {content.experiences.length > 0 ? (
              <section className="space-y-2">
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.16em] border-b border-slate-200 pb-0.5"
                  style={{ color: accent }}
                >
                  Practice, Industry &amp; Articleship
                </h2>
                <div className="space-y-2.5">
                  {content.experiences.map((exp) => (
                    <div key={exp.id} className="space-y-0.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          {exp.organization}{' '}
                          <span className="font-medium text-slate-600">
                            | {exp.role}
                          </span>
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {exp.period}
                        </span>
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                        {exp.highlights.map((h, idx) => (
                          <li key={idx}>{renderRichText(h)}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {content.engagements.length > 0 ? (
              <section className="space-y-2">
                <h2
                  className="text-[10.5px] font-bold uppercase tracking-[0.16em] border-b border-slate-200 pb-0.5"
                  style={{ color: accent }}
                >
                  Selected Audit &amp; Advisory Mandates
                </h2>
                <div className="space-y-2">
                  {content.engagements.map((eng) => {
                    const bullets =
                      eng.highlights && eng.highlights.length > 0
                        ? eng.highlights
                        : eng.impact
                          ? [eng.impact]
                          : [];
                    return (
                      <div key={eng.id} className="space-y-0.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-bold text-slate-900">
                            {eng.title}{' '}
                            <span className="font-medium text-slate-600">
                              | {eng.scope}
                            </span>
                          </span>
                          {eng.period ? (
                            <span className="text-[10px] text-slate-500">
                              {eng.period}
                            </span>
                          ) : null}
                        </div>
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                          {bullets.map((b, i) => (
                            <li key={i}>{renderRichText(b)}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </main>
        </div>
      </article>
    );
  }

  if (templateSlug === 'creative-studio') {
    return (
      <article
        className={`resume-sheet bg-white text-slate-900 shadow-sm border border-slate-200 mx-auto max-w-[820px] grid sm:grid-cols-12 overflow-hidden ${
          isSerif ? 'font-serif' : 'font-sans'
        }`}
      >
        <aside
          className="sm:col-span-4 text-white p-6 space-y-5 font-sans"
          style={{ backgroundColor: accent }}
        >
          <div>
            <h1 className="text-xl font-bold leading-tight">{content.fullName}</h1>
            <p className="text-xs text-white/80 mt-1">{content.headline}</p>
          </div>
          <div className="space-y-1 text-[11px] text-white/85 border-t border-white/20 pt-3">
            {content.location ? <p>{content.location}</p> : null}
            {content.email ? <p className="break-all">{content.email}</p> : null}
            {content.phone ? <p>{content.phone}</p> : null}
          </div>
          {content.coreCompetencies.length > 0 ? (
            <div className="space-y-1.5 border-t border-white/20 pt-3">
              <h2 className="text-[10px] font-bold uppercase tracking-widest text-white/70">
                Skills
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {content.coreCompetencies.map((s, idx) => (
                  <span
                    key={`${s}-${idx}`}
                    className="rounded bg-white/15 px-2 py-0.5 text-[10px]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
        <div className="sm:col-span-8 p-6 space-y-4 font-sans">
          {content.summary ? (
            <section>
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Profile
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {renderRichText(content.summary)}
              </p>
            </section>
          ) : null}
          {content.experiences.length > 0 ? (
            <section className="space-y-2.5">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Experience
              </h2>
              {content.experiences.map((exp) => (
                <div key={exp.id} className="space-y-1">
                  <div className="flex justify-between gap-2 text-xs font-semibold">
                    <span>
                      {exp.role} · {exp.organization}
                    </span>
                    <span className="text-[11px] text-slate-500">{exp.period}</span>
                  </div>
                  <ul className="list-disc pl-4 text-[11px] text-slate-700 space-y-0.5">
                    {exp.highlights.map((h, idx) => (
                      <li key={idx}>{renderRichText(h)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          ) : null}
          {content.educations.length > 0 ? (
            <section className="space-y-1.5">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Education
              </h2>
              {content.educations.map((ed) => (
                <div key={ed.id} className="text-xs">
                  <p className="font-semibold">{ed.qualification}</p>
                  <p className="text-[11px] text-slate-600">
                    {ed.institution} ({ed.period})
                  </p>
                </div>
              ))}
            </section>
          ) : null}
        </div>
      </article>
    );
  }

  /* Default shared single-column renderer for executive-classic & modern-minimal */
  return (
    <article
      className={`resume-sheet bg-white text-slate-900 shadow-sm border border-slate-200 mx-auto max-w-[820px] ${pad} space-y-4 ${
        isSerif ? 'font-serif' : 'font-sans'
      }`}
    >
      <header className="text-center border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold" style={{ color: accent }}>
          {content.fullName}
        </h1>
        <p className="text-xs text-slate-600 font-sans mt-1">{content.headline}</p>
        <p className="text-[11px] text-slate-500 font-sans mt-1.5">
          {[content.location, content.email, content.phone, content.linkedin]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </header>
      {content.summary ? (
        <section className="font-sans">
          <h2 className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accent }}>
            Summary
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">
            {renderRichText(content.summary)}
          </p>
        </section>
      ) : null}
      {content.experiences.length > 0 ? (
        <section className="space-y-2.5 font-sans">
          <h2 className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accent }}>
            Experience
          </h2>
          {content.experiences.map((exp) => (
            <div key={exp.id} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span>
                  {exp.role}, {exp.organization}
                </span>
                <span className="text-[11px] text-slate-500">{exp.period}</span>
              </div>
              <ul className="list-disc pl-4 text-[11px] text-slate-700 space-y-0.5">
                {exp.highlights.map((h, idx) => (
                  <li key={idx}>{renderRichText(h)}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ) : null}
      {content.educations.length > 0 ? (
        <section className="space-y-1.5 font-sans">
          <h2 className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accent }}>
            Education
          </h2>
          {content.educations.map((ed) => (
            <div key={ed.id} className="flex justify-between text-xs">
              <span>
                <strong>{ed.qualification}</strong> — {ed.institution}
              </span>
              <span className="text-[11px] text-slate-500">{ed.period}</span>
            </div>
          ))}
        </section>
      ) : null}
      {content.coreCompetencies.length > 0 ? (
        <section className="font-sans">
          <h2 className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accent }}>
            Skills
          </h2>
          <p className="mt-1 text-xs text-slate-700">
            {content.coreCompetencies.join(' · ')}
          </p>
        </section>
      ) : null}
    </article>
  );
}
