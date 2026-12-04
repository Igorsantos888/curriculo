import React from 'react';
import { CurriculoDocument } from '../types/document';

interface TemplateClassicATSProps {
  document: CurriculoDocument;
  variant?: 'classic_ats' | 'first_job';
}

export const TemplateClassicATS: React.FC<TemplateClassicATSProps> = ({
  document,
  variant = 'classic_ats',
}) => {
  const { payload, type } = document;

  if (type === 'cover_letter') {
    return (
      <div className="font-ats text-text-primary leading-relaxed text-[10.5pt] space-y-5">
        <header className="border-b border-gray-300 pb-3">
          <h1 className="text-[18pt] font-bold tracking-tight text-gray-900">
            {payload.fullName || 'Seu Nome Completo'}
          </h1>
          <p className="text-[10.5pt] font-medium text-gray-700 mt-0.5">
            {payload.targetRole}
          </p>
          <p className="text-[9pt] text-gray-600 mt-1.5">
            {[payload.city, payload.phone, payload.email, payload.linkedin]
              .filter(Boolean)
              .join('  •  ')}
          </p>
        </header>

        <div className="text-[9.5pt] text-gray-600 space-y-0.5">
          {payload.recipientName && <p>Para: {payload.recipientName}</p>}
          {payload.companyName && <p className="font-semibold text-gray-800">{payload.companyName}</p>}
          {payload.jobTitle && <p>Vaga: {payload.jobTitle}</p>}
        </div>

        <div className="space-y-4 text-gray-800 whitespace-pre-line">
          <p>{payload.letterOpening}</p>
          <p>{payload.letterBody}</p>
          <p>{payload.letterClosing}</p>
        </div>

        <footer className="pt-4">
          <p className="font-semibold text-gray-900">{payload.fullName}</p>
          <p className="text-[9.5pt] text-gray-600">{payload.phone} | {payload.email}</p>
        </footer>
      </div>
    );
  }

  const isFirstJob = variant === 'first_job';

  const EducationSection = payload.education.length > 0 && (
    <section>
      <h2 className="text-[10.5pt] font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-1 mb-2">
        Formação Acadêmica
      </h2>
      <div className="space-y-2.5">
        {payload.education.map((edu) => (
          <div key={edu.id}>
            <div className="flex justify-between items-baseline gap-2">
              <h3 className="font-semibold text-[10.5pt] text-gray-900">{edu.degree}</h3>
              <span className="text-[9pt] text-gray-600 font-mono tabular-nums shrink-0">
                {edu.period}
              </span>
            </div>
            <p className="text-[9.5pt] text-gray-700">{edu.institution}</p>
            {edu.details && <p className="text-[9pt] text-gray-600 mt-0.5">{edu.details}</p>}
          </div>
        ))}
      </div>
    </section>
  );

  const SkillsSection = payload.skills.length > 0 && (
    <section>
      <h2 className="text-[10.5pt] font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-1 mb-2">
        Competências & Ferramentas
      </h2>
      <p className="text-[9.5pt] text-gray-800 leading-relaxed">
        {payload.skills.join('  •  ')}
      </p>
    </section>
  );

  const ProjectsSection = payload.projects.length > 0 && (
    <section>
      <h2 className="text-[10.5pt] font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-1 mb-2">
        {isFirstJob ? 'Projetos Acadêmicos & Atividades' : 'Projetos de Destaque'}
      </h2>
      <div className="space-y-2">
        {payload.projects.map((proj) => (
          <div key={proj.id}>
            <h3 className="font-semibold text-[10pt] text-gray-900">{proj.title}</h3>
            <p className="text-[9.5pt] text-gray-700">{proj.description}</p>
          </div>
        ))}
      </div>
    </section>
  );

  const ExperiencesSection = payload.experiences.length > 0 && (
    <section>
      <h2 className="text-[10.5pt] font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-1 mb-2">
        Experiência Profissional
      </h2>
      <div className="space-y-3.5">
        {payload.experiences.map((exp) => (
          <div key={exp.id}>
            <div className="flex justify-between items-baseline gap-2">
              <h3 className="font-semibold text-[10.5pt] text-gray-900">
                {exp.role}
                {exp.company ? ` — ${exp.company}` : ''}
              </h3>
              <span className="text-[9pt] text-gray-600 font-mono tabular-nums shrink-0">
                {exp.period}
              </span>
            </div>
            {exp.achievements && (
              <div className="text-[9.5pt] text-gray-800 mt-1 whitespace-pre-line leading-relaxed">
                {exp.achievements}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="font-ats text-text-primary text-[10pt] leading-snug space-y-4">
      <header className="border-b-2 border-gray-800 pb-3">
        <h1 className="text-[18pt] font-bold tracking-tight text-gray-900 uppercase">
          {payload.fullName || 'Seu Nome Completo'}
        </h1>
        {payload.targetRole && (
          <p className="text-[11pt] font-semibold text-gray-700 mt-0.5">
            {payload.targetRole}
          </p>
        )}
        <p className="text-[9pt] text-gray-600 mt-1.5">
          {[payload.city, payload.phone, payload.email, payload.linkedin, payload.website]
            .filter(Boolean)
            .join('  |  ')}
        </p>
      </header>

      {payload.summary && (
        <section>
          <h2 className="text-[10.5pt] font-bold uppercase tracking-wider text-gray-900 border-b border-gray-300 pb-1 mb-2">
            {isFirstJob ? 'Objetivo Profissional' : 'Resumo Profissional'}
          </h2>
          <p className="text-[9.5pt] text-gray-800 leading-relaxed">{payload.summary}</p>
        </section>
      )}

      {isFirstJob ? (
        <>
          {EducationSection}
          {SkillsSection}
          {ProjectsSection}
          {ExperiencesSection}
        </>
      ) : (
        <>
          {ExperiencesSection}
          {EducationSection}
          {SkillsSection}
          {ProjectsSection}
        </>
      )}
    </div>
  );
};
