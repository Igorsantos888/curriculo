import React from 'react';
import { Crown, Lock } from 'lucide-react';
import { TEMPLATE_METADATA } from '../data/starterTemplates';
import { TemplateId } from '../types/document';
import { Entitlements } from '../types/subscription';

interface TemplateSwitcherProps {
  activeTemplate: TemplateId;
  entitlements: Entitlements;
  onSelect: (templateId: TemplateId) => void;
  onOpenPaywall: () => void;
}

export const TemplateSwitcher: React.FC<TemplateSwitcherProps> = ({
  activeTemplate,
  entitlements,
  onSelect,
}) => {
  return (
    <div className="no-print flex flex-wrap items-center gap-1.5 bg-surface-card border border-surface-border rounded-xl p-1.5 shadow-sm">
      {TEMPLATE_METADATA.map((tpl) => {
        const isSelected = activeTemplate === tpl.id;
        const isLocked = tpl.isPro && !entitlements.isPro && !tpl.previewFree;

        return (
          <button
            key={tpl.id}
            type="button"
            onClick={() => onSelect(tpl.id)}
            title={tpl.description}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              isSelected
                ? 'bg-brand-navy text-white shadow-sm'
                : 'text-text-muted hover:text-text-primary hover:bg-neutral-light'
            }`}
          >
            <span>{tpl.name}</span>
            {tpl.isPro && !entitlements.isPro && (
              <span
                className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  isSelected
                    ? 'bg-amber-400/20 text-amber-200'
                    : 'bg-amber-100 text-accent-amber'
                }`}
              >
                {isLocked ? <Lock className="w-2.5 h-2.5" /> : <Crown className="w-2.5 h-2.5" />}
                {tpl.previewFree ? 'Preview' : 'Pro'}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
