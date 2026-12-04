import React from 'react';
import { CurriculoDocument } from '../types/document';

interface TemplateExecutiveProps {
  document: CurriculoDocument;
}

export const TemplateExecutive: React.FC<TemplateExecutiveProps> = ({ document }) => {
  const { payload, type } = document;
  const accent = payload.accentColor || '#1E3A8A';

  if (type === 'cover_letter') {
    return (
      <div className="font-editorial text-text-primary text-[10pt] leading-relaxed space-y-5">
        <header
          className="rounded-md p-5 text-white"
          style={{ backgroundColor: accent }}
        >
          <h1 className="text-[18pt] font-bold tracking-tight">
            {payload.fullName || 'Seu Nome Completo'}
          </h1>
          <p className="font-ats text-[10.5pt] opacity-90 mt-0.5">
            {payload.targetRole}
          </p>
          <p className="font-ats text-[8.5pt] opacity-85 mt-2">
            {[payload.city, payload.phone, payload.email, payload.linkedin]
              .filter(Boolean)
              .join('  •  ')}
          </p>
        </header>

        <div className="font-ats text-[9.5pt] text-gray-600 border-l-2 pl-3 space-y-0.5" style={{ borderColor: accent }}>
          {payload.recipientName && <p>A/C: {payload.recipientName}</p>}
          {payload.companyName && <p className="font-semibold text-gray-900">{payload.companyName}</p>}
          {payload.jobTitle && <p>Ref.: {payload.jobTitle}</p>}
        </div>

        <div className="space-y-4 text-gray-800 whitespace-pre-line text-[10pt]">
          <p>{payload.letterOpening}</p>
          <p>{payload.letterBody}</p>
          <p>{payload.letterClosing}</p>
        </div>

        <footer className="pt-4 border-t border-gray-200 font-ats">
          <p className="font-bold text-gray-900">{payload.fullName}</p>
          <p className="text-[9pt] text-gray-600">{payload.phone} • {payload.email}</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="font-ats text-text-primary text-[9.8pt] leading-snug space-y-4">
      <header
        className="rounded-md px-5 py-4 text-white"
        style={{ backgroundColor: accent }}
      >
        <h1 className="font-editorial text-[18pt] font-bold tracking-tight">
          {payload.fullName || 'Seu Nome Completo'}
        </h1>
        {payload.targetRole && (
          <p className="text-[10.5pt] font-medium opacity-95 mt-0.5">
            {payload.targetRole}
          </p>
        )}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[8.5pt] opacity-85 mt-2">
          {[payload.city, payload.phone, payload.email, payload.linkedin, payload.website]
            .filter(Boolean)
            .map((item, idx) => (
              <span key={idx}>{item}</span>
            ))}
        </div>
      </header>

      {payload.summary && (
        <section>
          <h2
            className="font-editorial text-[10.5pt] font-bold pb-1 mb-2 border-b"
            style={{ color: accent, borderColor: `${accent}33` }}
          >
            Perfil Executivo
          </h2>
          <p className="text-[9.5pt] text-gray-700 leading-relaxed">{payload.summary}</p>
        </section>
      )}

      {payload.skills.length > 0 && (
        <section>
          <h2
            className="font-editorial text-[10.5pt] font-bold pb-1 mb-2 border-b"
            style={{ color: accent, borderColor: `${accent}33` }}
          >
            Competências Estratégicas
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {payload.skills.map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded text-[8.5pt] font-medium border"
                style={{
                  borderColor: `${accent}40`,
                  backgroundColor: `${accent}0D`,
                  color: accent,
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {payload.experiences.length > 0 && (
        <section>
          <h2
            className="font-editorial text-[10.5pt] font-bold pb-1 mb-2.5 border-b"
            style={{ color: accent, borderColor: `${accent}33` }}
          >
            Trajetória Profissional
          </h2>
          <div className="space-y-3.5">
            {payload.experiences.map((exp) => (
              <div key={exp.id} className="pl-3 border-l-2" style={{ borderColor: `${accent}40` }}>
                <div className="flex justify-between items-baseline gap-2">
                  <h3 className="font-bold text-[10.2pt] text-gray-900">{exp.role}</h3>
                  <span className="text-[8.5pt] font-mono tabular-nums text-gray-500 shrink-0">
                    {exp.period}
                  </span>
                </div>
                {exp.company && (
                  <p className="text-[9.2pt] font-semibold" style={{ color: accent }}>
                    {exp.company}
                  </p>
                )}
                {exp.achievements && (
                  <div className="text-[9.2pt] text-gray-700 mt-1 whitespace-pre-line leading-relaxed">
                    {exp.achievements}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-3">
        {payload.education.length > 0 && (
          <section>
            <h2
              className="font-editorial text-[10.5pt] font-bold pb-1 mb-2 border-b"
              style={{ color: accent, borderColor: `${accent}33` }}
            >
              Formação Acadêmica
            </h2>
            <div className="space-y-2">
              {payload.education.map((edu) => (
                <div key={edu.id} className="flex justify-between items-baseline gap-2">
                  <div>
                    <p className="font-semibold text-[9.5pt] text-gray-900">{edu.degree}</p>
                    <p className="text-[9pt] text-gray-600">{edu.institution}</p>
                  </div>
                  <span className="text-[8.5pt] font-mono tabular-nums text-gray-500 shrink-0">
                    {edu.period}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
