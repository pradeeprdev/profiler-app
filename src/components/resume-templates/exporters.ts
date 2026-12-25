import type { Paragraph, TextRun } from 'docx';
import { ResumeContentData } from './types';

type DocxModule = typeof import('docx');

function triggerDownload(href: string, filename: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function safeFileSlug(name?: string): string {
  const slug = (name || 'resume')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'resume';
}

export async function downloadResumeAsPng(
  node: HTMLElement,
  fileBase: string,
): Promise<void> {
  const { toPng } = await import('html-to-image');
  const dataUrl = await toPng(node, {
    pixelRatio: 2.5,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });
  triggerDownload(dataUrl, `${fileBase}.png`);
}

export async function downloadResumeAsJpg(
  node: HTMLElement,
  fileBase: string,
): Promise<void> {
  const { toJpeg } = await import('html-to-image');
  const dataUrl = await toJpeg(node, {
    pixelRatio: 2.5,
    quality: 0.96,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });
  triggerDownload(dataUrl, `${fileBase}.jpg`);
}

export async function downloadResumeAsPdf(
  node: HTMLElement,
  fileBase: string,
): Promise<void> {
  const [{ toPng }, { jsPDF }] = await Promise.all([
    import('html-to-image'),
    import('jspdf'),
  ]);
  const imgData = await toPng(node, {
    pixelRatio: 2.5,
    backgroundColor: '#ffffff',
    cacheBust: true,
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgProps = pdf.getImageProperties(imgData);
  const ratio = Math.min(
    pageWidth / imgProps.width,
    pageHeight / imgProps.height,
  );

  // Fit single page cleanly when height fits within 1.12x A4, otherwise flow across pages
  const fullWidthHeight = (imgProps.height * pageWidth) / imgProps.width;
  if (fullWidthHeight <= pageHeight * 1.12) {
    const drawWidth = imgProps.width * ratio;
    const drawHeight = imgProps.height * ratio;
    const xOffset = (pageWidth - drawWidth) / 2;
    pdf.addImage(imgData, 'PNG', xOffset, 0, drawWidth, drawHeight, undefined, 'FAST');
  } else {
    let heightLeft = fullWidthHeight;
    let position = 0;
    pdf.addImage(imgData, 'PNG', 0, position, pageWidth, fullWidthHeight, undefined, 'FAST');
    heightLeft -= pageHeight;
    while (heightLeft > 5) {
      position = heightLeft - fullWidthHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pageWidth, fullWidthHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }
  }

  pdf.save(`${fileBase}.pdf`);
}

function richTextRuns(docx: DocxModule, text: string, size = 20): TextRun[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return new docx.TextRun({
          text: part.slice(2, -2),
          bold: true,
          size,
          color: '0f172a',
        });
      }
      return new docx.TextRun({ text: part, size, color: '334155' });
    });
}

function sectionHeading(docx: DocxModule, title: string): Paragraph {
  return new docx.Paragraph({
    spacing: { before: 220, after: 80 },
    border: {
      bottom: {
        color: 'cbd5e1',
        space: 3,
        style: docx.BorderStyle.SINGLE,
        size: 6,
      },
    },
    children: [
      new docx.TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 20,
        color: '0f2942',
      }),
    ],
  });
}

export async function downloadResumeAsDocx(
  content: ResumeContentData,
  fileBase: string,
): Promise<void> {
  const docx = await import('docx');
  const { AlignmentType, Document, Packer, Paragraph, TextRun } = docx;
  const children: Paragraph[] = [];

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: content.fullName || 'Resume',
          bold: true,
          size: 36,
          color: '0f172a',
        }),
      ],
    }),
  );

  if (content.headline) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: content.headline,
            size: 21,
            color: '334155',
          }),
        ],
      }),
    );
  }

  const contactLine = [
    content.email,
    content.phone,
    content.location,
    content.portfolioUrl,
    content.githubUrl,
    content.linkedin,
  ]
    .filter(Boolean)
    .join('  |  ');

  if (contactLine) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 140 },
        children: [
          new TextRun({
            text: contactLine,
            size: 18,
            color: '475569',
          }),
        ],
      }),
    );
  }

  if (content.summary) {
    children.push(sectionHeading(docx, 'Executive Summary'));
    children.push(
      new Paragraph({
        spacing: { after: 100 },
        children: richTextRuns(docx, content.summary, 20),
      }),
    );
  }

  if (content.skillGroups?.length) {
    children.push(sectionHeading(docx, 'Technical & Practice Skills'));
    for (const grp of content.skillGroups) {
      children.push(
        new Paragraph({
          spacing: { after: 50 },
          children: [
            new TextRun({
              text: `${grp.category}: `,
              bold: true,
              size: 19,
              color: '0f172a',
            }),
            new TextRun({
              text: grp.items.join(' • '),
              size: 19,
              color: '334155',
            }),
          ],
        }),
      );
    }
  } else if (content.coreCompetencies?.length) {
    children.push(sectionHeading(docx, 'Core Skills'));
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: content.coreCompetencies.join(' • '),
            size: 19,
            color: '334155',
          }),
        ],
      }),
    );
  }

  if (content.experiences?.length) {
    children.push(sectionHeading(docx, 'Experience'));
    for (const exp of content.experiences) {
      const meta = [exp.period, exp.location].filter(Boolean).join(' | ');
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 30 },
          children: [
            new TextRun({
              text: exp.organization.toUpperCase(),
              bold: true,
              size: 21,
              color: '0f172a',
            }),
            new TextRun({
              text: `  |  ${exp.role}`,
              bold: true,
              size: 20,
              color: '334155',
            }),
            ...(meta
              ? [
                  new TextRun({
                    text: `   (${meta})`,
                    size: 18,
                    color: '64748b',
                  }),
                ]
              : []),
          ],
        }),
      );
      for (const h of exp.highlights || []) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 35 },
            children: richTextRuns(docx, h, 19),
          }),
        );
      }
    }
  }

  if (content.engagements?.length) {
    children.push(sectionHeading(docx, 'Selected Projects & Mandates'));
    for (const proj of content.engagements) {
      const meta = [proj.period, proj.linkUrl].filter(Boolean).join(' | ');
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 30 },
          children: [
            new TextRun({
              text: proj.title.toUpperCase(),
              bold: true,
              size: 21,
              color: '0f172a',
            }),
            new TextRun({
              text: `  |  ${proj.scope}`,
              bold: true,
              size: 20,
              color: '334155',
            }),
            ...(meta
              ? [
                  new TextRun({
                    text: `   (${meta})`,
                    size: 18,
                    color: '64748b',
                  }),
                ]
              : []),
          ],
        }),
      );
      const bullets =
        proj.highlights && proj.highlights.length > 0
          ? proj.highlights
          : proj.impact
            ? [proj.impact]
            : [];
      for (const b of bullets) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 35 },
            children: richTextRuns(docx, b, 19),
          }),
        );
      }
    }
  }

  if (content.educations?.length) {
    children.push(sectionHeading(docx, 'Education'));
    for (const ed of content.educations) {
      children.push(
        new Paragraph({
          spacing: { after: 50 },
          children: [
            new TextRun({
              text: ed.institution.toUpperCase(),
              bold: true,
              size: 20,
              color: '0f172a',
            }),
            new TextRun({
              text: ` — ${ed.qualification}`,
              size: 19,
              color: '334155',
            }),
            new TextRun({
              text: ` (${ed.period}${ed.details ? ` · ${ed.details}` : ''})`,
              size: 18,
              color: '64748b',
            }),
          ],
        }),
      );
    }
  }

  if (content.certifications?.length) {
    children.push(sectionHeading(docx, 'Certifications & Licenses'));
    for (const c of content.certifications) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 30 },
          children: [new TextRun({ text: c, size: 19, color: '334155' })],
        }),
      );
    }
  }

  if (content.softSkills?.length) {
    children.push(sectionHeading(docx, 'Soft Skills'));
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: content.softSkills.join(' • '),
            size: 19,
            color: '334155',
          }),
        ],
      }),
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,
              right: 720,
              bottom: 720,
              left: 720,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${fileBase}.docx`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
