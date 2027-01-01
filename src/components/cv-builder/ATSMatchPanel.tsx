import React, { useMemo } from 'react';
import { CheckCircle2, AlertCircle, Sparkles, Plus } from 'lucide-react';
import { useCV } from '../../context/CVContext';
import { analyzeJobDescription, flattenCVText } from '../../services/ai/aiService';
import { evaluateCVChecklist } from '../../utils/atsChecklist';

export const ATSMatchPanel: React.FC = () => {
  const { cv, updateCV, showToast } = useCV();

  const checklist = useMemo(() => evaluateCVChecklist(cv), [cv]);
  const analysis = useMemo(() => {
    if (!cv.targetJobDescription?.trim()) return null;
    return analyzeJobDescription(cv.targetJobDescription, flattenCVText(cv));
  }, [cv]);

  const handleAddSkill = (skill: string) => {
    updateCV((prev) => {
      if (prev.skills.technical.includes(skill)) return prev;
      return {
        ...prev,
        skills: {
          ...prev.skills,
          technical: [...prev.skills.technical, skill],
        },
      };
    });
    showToast(`Added "${skill}" to Technical Skills`, 'success');
  };

  return (
    <div className="space-y-5">
      {/* Job Description Matcher */}
      <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#14243A]">
          <Sparkles className="w-4 h-4 text-[#2563EB]" />
          Job Description Keyword Analyzer
        </div>
        <p className="text-xs text-[#64748B]">
          Paste a target job description to identify relevant keywords and skills. Only add skills you genuinely possess—never fabricate experience.
        </p>
        <textarea
          rows={4}
          value={cv.targetJobDescription || ''}
          onChange={(e) => updateCV((prev) => ({ ...prev, targetJobDescription: e.target.value }))}
          placeholder="Paste the job posting description here..."
          className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
        />

        {analysis && (
          <div className="space-y-3 pt-1">
            {analysis.presentInCV.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-emerald-700 mb-1.5">
                  Already in your CV ({analysis.presentInCV.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.presentInCV.map((kw) => (
                    <span key={kw} className="text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-md font-medium">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {analysis.missingKeywords.length > 0 && (
              <div>
                <div className="text-[11px] font-semibold text-amber-800 mb-1.5">
                  Missing terms (click to add if truthful)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missingKeywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => handleAddSkill(kw)}
                      className="inline-flex items-center gap-1 text-[11px] bg-white hover:bg-blue-50 text-[#14243A] border border-amber-200 px-2 py-0.5 rounded-md font-medium transition-colors"
                    >
                      <Plus className="w-3 h-3 text-[#2563EB]" />
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl p-3 border border-blue-100 space-y-1.5">
              <div className="text-[11px] font-bold text-[#14243A]">Suggested Improvements</div>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-[#64748B]">
                {analysis.improvements.map((imp, i) => <li key={i}>{imp}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Honest Quality Checklist */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-[#14243A]">CV Quality &amp; ATS Checklist</h3>
          <p className="text-[11px] text-[#64748B] mt-0.5">
            Actionable checks for clarity and parsing. No score can guarantee selection.
          </p>
        </div>

        <div className="space-y-2">
          {checklist.map((item) => (
            <div key={item.id} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-100">
              {item.status === 'pass' ? (
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#14243A]">
                  {item.category}: <span className="font-normal text-[#64748B]">{item.label}</span>
                </div>
                <p className="text-[11px] text-[#64748B] mt-0.5">{item.suggestion}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
