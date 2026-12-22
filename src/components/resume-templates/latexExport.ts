import { ResumeContentData } from './types';

function escapeTex(text: string): string {
  return text
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}');
}

function formatRichTex(text: string): string {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return `\\textbf{${escapeTex(part.slice(2, -2))}}`;
      }
      return escapeTex(part);
    })
    .join('');
}

export function generateDeedyLatex(content: ResumeContentData): string {
  const nameParts = content.fullName.trim().split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ');

  const contactItems: string[] = [];
  if (content.email) {
    contactItems.push(
      `\\href{mailto:${content.email}}{${escapeTex(content.email)}}`,
    );
  }
  if (content.phone) {
    contactItems.push(escapeTex(content.phone));
  }
  if (content.portfolioUrl) {
    contactItems.push(
      `\\href{${content.portfolioUrl}}{\\textcolor{blue}{Portfolio}}`,
    );
  }
  if (content.githubUrl) {
    contactItems.push(
      `\\href{${content.githubUrl}}{\\textcolor{blue}{GitHub}}`,
    );
  }
  if (content.linkedin) {
    contactItems.push(
      `\\href{${content.linkedin}}{\\textcolor{blue}{LinkedIn}}`,
    );
  }

  const skillBlocks = (content.skillGroups || [])
    .map(
      (grp) =>
        `\\textbf{${escapeTex(grp.category)}}\\\\\n${grp.items.map(escapeTex).join(' \\textbullet{} ')}\n`,
    )
    .join('\n');

  const eduBlocks = (content.educations || [])
    .map(
      (ed) =>
        `\\subsection{${escapeTex(ed.institution)}}\n\\descript{${escapeTex(ed.qualification)}}\n\\descript{${escapeTex(ed.period)}}\n\\location{${escapeTex(ed.details)}}\n`,
    )
    .join('\n');

  const softBlock =
    content.softSkills?.length > 0
      ? `\\section{Soft Skills}\n\n${content.softSkills.map((s) => `\\textbullet{} ${escapeTex(s)}`).join('\\\\\n')}\n\n\\sectionsep\n`
      : '';

  const profileBlock =
    content.profileLinks?.length > 0
      ? `\\section{Profiles}\n\n${content.profileLinks
          .map(
            (p) =>
              `{\\bf ${escapeTex(p.platform)}}\\\\\n\\href{${p.url}}{\\textcolor{blue}{${escapeTex(p.handle)}}}\\\\\n`,
          )
          .join('\n')}\n\\sectionsep\n`
      : '';

  const expBlocks = (content.experiences || [])
    .map((exp) => {
      const locLine = [exp.period, exp.location].filter(Boolean).join(' | ');
      const bullets = (exp.highlights || [])
        .map((h) => `\\item ${formatRichTex(h)}`)
        .join('\n');
      return `\\runsubsection{${escapeTex(exp.organization)}}\n\\descript{| ${escapeTex(exp.role)}}\n\\location{${escapeTex(locLine)}}\n\\begin{tightemize}\n${bullets}\n\\end{tightemize}\n`;
    })
    .join('\n\\sectionsep\n\n');

  const projBlocks = (content.engagements || [])
    .map((proj) => {
      const locPieces: string[] = [];
      if (proj.period) locPieces.push(escapeTex(proj.period));
      if (proj.linkUrl) {
        locPieces.push(
          `\\href{${proj.linkUrl}}{\\textcolor{blue}{${escapeTex(proj.linkLabel || 'Link')}}}`,
        );
      }
      const bulletsList =
        proj.highlights && proj.highlights.length > 0
          ? proj.highlights
          : proj.impact
            ? [proj.impact]
            : [];
      const bullets = bulletsList.map((h) => `\\item ${formatRichTex(h)}`).join('\n');
      return `\\runsubsection{${escapeTex(proj.title)}}\n\\descript{| ${escapeTex(proj.scope)}}\n\\location{${locPieces.join(' | ')}}\n\\begin{tightemize}\n${bullets}\n\\end{tightemize}\n`;
    })
    .join('\n\\sectionsep\n\n');

  return `\\documentclass[]{deedy-resume-openfont}
\\usepackage{fancyhdr}
\\usepackage{hyperref}
\\usepackage{xcolor}

\\pagestyle{fancy}
\\fancyhf{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

\\begin{document}

\\namesection{${escapeTex(firstName)}}{${escapeTex(lastName)}}{
${contactItems.join(' |\n')}
}

\\begin{minipage}[t]{0.33\\textwidth}

\\section{Technical Skills}

${skillBlocks}
\\sectionsep

\\section{Education}

${eduBlocks}
\\sectionsep

${softBlock}
${profileBlock}
\\end{minipage}
\\hfill
\\begin{minipage}[t]{0.66\\textwidth}

\\section{Experience}

${expBlocks}

\\sectionsep

\\section{Selected Projects}

${projBlocks}

\\end{minipage}

\\end{document}
`;
}
