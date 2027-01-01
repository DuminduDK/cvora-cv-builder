import React, { useMemo } from 'react';
import { CheckCircle2, AlertCircle, ShieldCheck, ArrowRight } from 'lucide-react';
import type { CVTemplateMeta } from '../../types/template';
import { createSampleCV } from '../../data/sampleCV';
import { CVTemplateRenderer } from '../../templates/cv/CVTemplateRenderer';

interface TemplatePreviewCardProps {
  template: CVTemplateMeta;
  onSelect: (template: CVTemplateMeta) => void;
  selected?: boolean;
}

export const TemplatePreviewCard: React.FC<TemplatePreviewCardProps> = ({
  template,
  onSelect,
  selected = false,
}) => {
  const sample = useMemo(() => {
    const base = createSampleCV();
    return {
      ...base,
      settings: {
        ...base.settings,
        templateId: template.id,
        primaryColor: template.defaultColor,
        fontFamily: template.defaultFont,
      },
    };
  }, [template.id, template.defaultColor, template.defaultFont]);

  return (
    <div
      className={`group rounded-2xl bg-white border transition-all duration-200 overflow-hidden flex flex-col ${
        selected
          ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-md'
          : 'border-[#E2E8F0] hover:border-[#60A5FA] hover:shadow-lg'
      }`}
    >
      {/* Scaled Live Document Thumbnail */}
      <div
        onClick={() => onSelect(template)}
        className="relative bg-slate-100 h-[270px] overflow-hidden cursor-pointer flex justify-center pt-3"
      >
        <div
          className="origin-top pointer-events-none select-none transition-transform duration-300 group-hover:scale-[0.295]"
          style={{ width: '210mm', transform: 'scale(0.28)' }}
        >
          <CVTemplateRenderer cv={sample} templateIdOverride={template.id} />
        </div>

        {/* ATS Badge */}
        <div className="absolute top-2.5 right-2.5">
          {template.atsLevel === 'optimal' ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm">
              <ShieldCheck className="w-3 h-3" />
              ATS Friendly
            </span>
          ) : template.atsLevel === 'good' ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 shadow-sm">
              <CheckCircle2 className="w-3 h-3" />
              Sidebar Layout
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 shadow-sm">
              <AlertCircle className="w-3 h-3" />
              Visual Layout
            </span>
          )}
        </div>
      </div>

      {/* Meta Footer */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-bold text-[#14243A] text-sm">{template.name}</h3>
          <span
            className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10 mt-0.5"
            style={{ backgroundColor: template.defaultColor }}
            title={`Default accent ${template.defaultColor}`}
          />
        </div>
        <p className="text-xs text-[#64748B] line-clamp-2 mb-3 flex-1">{template.description}</p>
        <div className="flex flex-wrap gap-1 mb-3">
          {template.bestFor.slice(0, 3).map((b) => (
            <span
              key={b}
              className="text-[10px] font-medium bg-slate-100 text-[#64748B] px-2 py-0.5 rounded-md"
            >
              {b}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onSelect(template)}
          className={`w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold py-2 px-3 rounded-xl transition-colors ${
            selected
              ? 'bg-[#14243A] text-white'
              : 'bg-blue-50 text-[#2563EB] hover:bg-[#2563EB] hover:text-white'
          }`}
        >
          {selected ? 'Selected Template' : 'Use Template'}
          {!selected && <ArrowRight className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
};
