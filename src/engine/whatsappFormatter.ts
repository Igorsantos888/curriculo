import { CurriculoDocument } from '../types/document';

export type ShareChannel = 'whatsapp' | 'email' | 'linkedin';

function formatCurrencyBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatDocumentForChannel(
  doc: CurriculoDocument,
  channel: ShareChannel
): string {
  const { payload, type } = doc;
  const bold = (text: string) =>
    channel === 'whatsapp' ? `*${text}*` : text.toUpperCase();

  if (type === 'proposal') {
    const subtotal = payload.proposalItems.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const discount = subtotal * ((payload.discountPercent || 0) / 100);
    const total = Math.max(0, subtotal - discount);

    const itemsLines = payload.proposalItems
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.description} (${item.quantity}x ${formatCurrencyBRL(
            item.unitPrice
          )}) = ${formatCurrencyBRL(item.quantity * item.unitPrice)}`
      )
      .join('\n');

    return [
      `${bold(payload.proposalTitle || 'PROPOSTA COMERCIAL')}`,
      `Para: ${payload.clientName}${payload.clientCompany ? ` (${payload.clientCompany})` : ''}`,
      `De: ${payload.fullName} | ${payload.phone} | ${payload.email}`,
      '',
      `${bold('Escopo:')}`,
      payload.proposalScope,
      '',
      `${bold('Investimento:')}`,
      itemsLines,
      payload.discountPercent > 0
        ? `Desconto (${payload.discountPercent}%): -${formatCurrencyBRL(discount)}`
        : '',
      `${bold(`Total: ${formatCurrencyBRL(total)}`)}`,
      '',
      `Prazo: ${payload.timeline}`,
      `Condições: ${payload.paymentTerms}`,
      payload.pixKey ? `Chave Pix: ${payload.pixKey}` : '',
      `Validade: ${payload.validityDays} dias`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (type === 'cover_letter') {
    return [
      `${bold(`Candidatura: ${payload.jobTitle || payload.targetRole}`)}`,
      payload.companyName ? `Empresa: ${payload.companyName}` : '',
      '',
      payload.letterOpening,
      '',
      payload.letterBody,
      '',
      payload.letterClosing,
      `${payload.fullName}`,
      `${payload.phone} | ${payload.email}`,
      payload.linkedin ? `LinkedIn: ${payload.linkedin}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  // Resume
  const experiencesText = payload.experiences
    .map(
      (exp) =>
        `• ${bold(exp.role)} — ${exp.company} (${exp.period})\n${exp.achievements}`
    )
    .join('\n\n');

  const educationText = payload.education
    .map((edu) => `• ${edu.degree} — ${edu.institution} (${edu.period})`)
    .join('\n');

  return [
    `${bold(payload.fullName)}`,
    `${payload.targetRole}`,
    `${[payload.city, payload.phone, payload.email].filter(Boolean).join(' | ')}`,
    payload.linkedin ? `LinkedIn: ${payload.linkedin}` : '',
    '',
    payload.summary ? `${bold('Resumo Profissional')}\n${payload.summary}` : '',
    '',
    experiencesText ? `${bold('Experiência Profissional')}\n${experiencesText}` : '',
    '',
    educationText ? `${bold('Formação')}\n${educationText}` : '',
    '',
    payload.skills.length > 0
      ? `${bold('Competências')}\n${payload.skills.join(' • ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');
}
