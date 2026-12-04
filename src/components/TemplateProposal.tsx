import React from 'react';
import { CurriculoDocument } from '../types/document';

interface TemplateProposalProps {
  document: CurriculoDocument;
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export const TemplateProposal: React.FC<TemplateProposalProps> = ({ document }) => {
  const { payload } = document;
  const accent = payload.accentColor || '#1E3A8A';

  const subtotal = payload.proposalItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const discountPercent = Number(payload.discountPercent) || 0;
  const discountValue = subtotal * (discountPercent / 100);
  const total = Math.max(0, subtotal - discountValue);

  const today = new Date().toLocaleDateString('pt-BR');

  return (
    <div className="font-ats text-text-primary text-[9.5pt] leading-snug space-y-4">
      <header
        className="flex justify-between items-start border-b-2 pb-3"
        style={{ borderColor: accent }}
      >
        <div>
          <span
            className="text-[8pt] font-bold uppercase tracking-widest"
            style={{ color: accent }}
          >
            Proposta Comercial & Orçamento
          </span>
          <h1 className="font-editorial text-[16pt] font-bold text-gray-900 mt-0.5">
            {payload.proposalTitle || 'Proposta de Prestação de Serviços'}
          </h1>
          <p className="text-[9pt] text-gray-600 mt-1">
            Emitido por: <strong className="text-gray-900">{payload.fullName}</strong>
            {payload.targetRole ? ` • ${payload.targetRole}` : ''}
          </p>
        </div>
        <div className="text-right font-mono tabular-nums text-[8.5pt] text-gray-600 shrink-0">
          <p>Data: {today}</p>
          <p>Validade: {payload.validityDays || 15} dias</p>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded border border-gray-200 text-[9pt]">
        <div>
          <p className="text-[8pt] uppercase tracking-wider text-gray-500 font-semibold">
            Cliente / Contratante
          </p>
          <p className="font-bold text-gray-900 mt-0.5">
            {payload.clientName || 'Nome do Cliente'}
          </p>
          {payload.clientCompany && <p className="text-gray-700">{payload.clientCompany}</p>}
        </div>
        <div>
          <p className="text-[8pt] uppercase tracking-wider text-gray-500 font-semibold">
            Contato do Prestador
          </p>
          <p className="text-gray-800 mt-0.5">{payload.phone}</p>
          <p className="text-gray-800">{payload.email}</p>
        </div>
      </section>

      {payload.proposalScope && (
        <section>
          <h2
            className="text-[9.5pt] font-bold uppercase tracking-wider mb-1.5"
            style={{ color: accent }}
          >
            1. Escopo & Objetivo
          </h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {payload.proposalScope}
          </p>
        </section>
      )}

      {payload.deliverables.length > 0 && (
        <section>
          <h2
            className="text-[9.5pt] font-bold uppercase tracking-wider mb-1.5"
            style={{ color: accent }}
          >
            2. Entregáveis Inclusos
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-gray-700">
            {payload.deliverables.map((del, i) => (
              <li key={i}>{del}</li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2
          className="text-[9.5pt] font-bold uppercase tracking-wider mb-2"
          style={{ color: accent }}
        >
          3. Investimento Detalhado
        </h2>
        <table className="w-full border-collapse text-[9pt]">
          <thead>
            <tr
              className="text-white text-left"
              style={{ backgroundColor: accent }}
            >
              <th className="py-1.5 px-2.5 rounded-tl">Descrição</th>
              <th className="py-1.5 px-2 text-center w-14">Qtd</th>
              <th className="py-1.5 px-2 text-right w-24">Unitário</th>
              <th className="py-1.5 px-2.5 text-right rounded-tr w-28">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {payload.proposalItems.map((item, idx) => {
              const lineTotal = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
              return (
                <tr
                  key={item.id}
                  className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                >
                  <td className="py-1.5 px-2.5 border-b border-gray-200 text-gray-800">
                    {item.description || 'Item de serviço'}
                  </td>
                  <td className="py-1.5 px-2 border-b border-gray-200 text-center font-mono tabular-nums">
                    {item.quantity}
                  </td>
                  <td className="py-1.5 px-2 border-b border-gray-200 text-right font-mono tabular-nums">
                    {formatBRL(Number(item.unitPrice) || 0)}
                  </td>
                  <td className="py-1.5 px-2.5 border-b border-gray-200 text-right font-mono tabular-nums font-semibold">
                    {formatBRL(lineTotal)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="flex justify-end mt-2.5">
          <div className="w-64 space-y-1 text-[9pt] font-mono tabular-nums">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal:</span>
              <span>{formatBRL(subtotal)}</span>
            </div>
            {discountPercent > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Desconto ({discountPercent}%):</span>
                <span>-{formatBRL(discountValue)}</span>
              </div>
            )}
            <div
              className="flex justify-between text-[11pt] font-bold pt-1.5 border-t border-gray-300"
              style={{ color: accent }}
            >
              <span>TOTAL:</span>
              <span>{formatBRL(total)}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-200 text-[8.8pt]">
        <div>
          <p className="font-bold text-gray-900">Prazo & Pagamento</p>
          <p className="text-gray-700 mt-0.5">Prazo: {payload.timeline}</p>
          <p className="text-gray-700">Condições: {payload.paymentTerms}</p>
        </div>
        <div>
          <p className="font-bold text-gray-900">Dados para Pagamento (Pix)</p>
          <p className="font-mono text-gray-800 mt-0.5 break-all">
            {payload.pixKey || 'A combinar na aprovação'}
          </p>
        </div>
      </section>

      <footer className="pt-4 mt-2 border-t border-gray-200 text-[8.5pt] text-gray-600">
        <p className="mb-5">
          Declaro estar de acordo com o escopo, prazos e valores descritos nesta proposta comercial.
        </p>
        <div className="grid grid-cols-2 gap-8">
          <div className="border-t border-gray-400 pt-1 text-center">
            {payload.clientName || 'Assinatura do Contratante'}
          </div>
          <div className="border-t border-gray-400 pt-1 text-center">
            {payload.fullName || 'Assinatura do Prestador'}
          </div>
        </div>
      </footer>
    </div>
  );
};
