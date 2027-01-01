import React, { useState } from 'react';
import { X, Plus, Copy, Trash2, Download, Upload, FileText, AlertCircle, CheckCircle2, FolderOpen } from 'lucide-react';
import { useCV } from '../../context/CVContext';
import { exportCVBackupJson } from '../../services/storage/storageService';
import { parseUploadedCVFile, extractFieldsFromText, type ParsedCVImport } from '../../services/import/importService';
import { getCountryByCode } from '../../data/countries/countries';
import { CountryFlag } from '../common/CountryFlag';

interface DraftsAndImportModalProps {
  initialTab?: 'drafts' | 'import';
  onClose: () => void;
}

export const DraftsAndImportModal: React.FC<DraftsAndImportModalProps> = ({
  initialTab = 'drafts',
  onClose,
}) => {
  const {
    cv,
    updateCV,
    drafts,
    loadDraft,
    createNewDraft,
    duplicateCurrentDraft,
    deleteDraft,
    clearEverything,
    showToast,
  } = useCV();

  const [tab, setTab] = useState<'drafts' | 'import'>(initialTab);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Import state
  const [parsed, setParsed] = useState<ParsedCVImport | null>(null);
  const [pasteText, setPasteText] = useState('');
  const [loadingFile, setLoadingFile] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoadingFile(true);
    try {
      const result = await parseUploadedCVFile(file);
      setParsed(result);
    } catch {
      showToast('Could not read file. Try pasting your CV text instead.', 'warning');
    } finally {
      setLoadingFile(false);
    }
  };

  const handleApplyImport = () => {
    if (!parsed) return;
    if (parsed.jsonCV) {
      updateCV({ ...parsed.jsonCV, id: cv.id, updatedAt: new Date().toISOString() });
      showToast('Restored full CV from JSON backup', 'success');
      onClose();
      return;
    }

    updateCV((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        fullName: parsed.fullName || prev.personal.fullName,
        email: parsed.email || prev.personal.email,
        phone: parsed.phone || prev.personal.phone,
        linkedin: parsed.linkedin || prev.personal.linkedin,
        github: parsed.github || prev.personal.github,
      },
      summary: parsed.summary || prev.summary,
    }));
    showToast('Imported extracted fields into your CV editor', 'success');
    onClose();
  };

  return (
    <div className="no-print fixed inset-0 z-[90] bg-[#14243A]/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('drafts')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
                tab === 'drafts' ? 'bg-blue-50 text-[#2563EB]' : 'text-[#64748B] hover:bg-slate-100'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              Local Drafts ({drafts.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('import')}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
                tab === 'import' ? 'bg-blue-50 text-[#2563EB]' : 'text-[#64748B] hover:bg-slate-100'
              }`}
            >
              <Upload className="w-4 h-4" />
              Import Existing CV
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-5">
          {tab === 'drafts' ? (
            <>
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 text-xs text-[#172033]">
                <strong>Privacy notice:</strong> Drafts are stored locally in your browser’s storage. Clearing browser data removes them, so export a PDF or JSON backup for permanent copies.
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => { createNewDraft(cv.countryCode, cv.settings.templateId, false); onClose(); }}
                  className="inline-flex items-center gap-1.5 bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Blank CV
                </button>
                <button
                  type="button"
                  onClick={() => { duplicateCurrentDraft(); onClose(); }}
                  className="inline-flex items-center gap-1.5 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-[#14243A] text-xs font-semibold px-3.5 py-2 rounded-xl"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Duplicate Current
                </button>
                <button
                  type="button"
                  onClick={() => { exportCVBackupJson(cv); showToast('Exported JSON backup', 'success'); }}
                  className="inline-flex items-center gap-1.5 bg-white border border-[#E2E8F0] hover:bg-slate-50 text-[#14243A] text-xs font-semibold px-3.5 py-2 rounded-xl"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download JSON Backup
                </button>
              </div>

              <div className="space-y-2.5">
                {drafts.length === 0 ? (
                  <p className="text-sm text-[#64748B] text-center py-6">No saved drafts found yet.</p>
                ) : (
                  drafts.map((d) => {
                    const isActive = d.id === cv.id;
                    const country = getCountryByCode(d.countryCode);
                    return (
                      <div
                        key={d.id}
                        className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${
                          isActive ? 'border-[#2563EB] bg-blue-50/40' : 'border-[#E2E8F0] bg-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-[#14243A] truncate">{d.title}</span>
                            {isActive && (
                              <span className="text-[10px] font-bold bg-[#2563EB] text-white px-1.5 py-0.5 rounded">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#64748B] mt-0.5 truncate flex items-center gap-1.5">
                            <CountryFlag code={country.code} size="xs" />
                            <span>
                              {country.name} • {d.fullName || 'No name yet'} • Updated{' '}
                              {new Date(d.updatedAt).toLocaleString()}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {!isActive && (
                            <button
                              type="button"
                              onClick={() => { loadDraft(d.id); onClose(); }}
                              className="text-xs font-semibold text-[#2563EB] bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg"
                            >
                              Open
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteDraft(d.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                            title="Delete draft"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                {!confirmClearAll ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Delete all local CV &amp; cover letter data
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-red-700">Erase everything in this browser?</span>
                    <button
                      type="button"
                      onClick={() => { clearEverything(); setConfirmClearAll(false); onClose(); }}
                      className="text-xs font-semibold bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700"
                    >
                      Yes, Clear All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="text-xs font-medium text-[#64748B]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              {!parsed ? (
                <>
                  <label className="block border-2 border-dashed border-[#CBD5E1] hover:border-[#2563EB] rounded-2xl p-8 text-center cursor-pointer transition-colors bg-[#F8FAFC]">
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt,.md,.json"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <FileText className="w-8 h-8 text-[#2563EB] mx-auto mb-2" />
                    <div className="text-sm font-semibold text-[#14243A]">
                      {loadingFile ? 'Reading file locally...' : 'Upload PDF, DOCX, TXT, or CVora JSON backup'}
                    </div>
                    <p className="text-xs text-[#64748B] mt-1">
                      Processed locally in your browser. Scanned PDFs may require manual editing after upload.
                    </p>
                  </label>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#14243A]">Or paste your existing CV text</label>
                    <textarea
                      rows={5}
                      value={pasteText}
                      onChange={(e) => setPasteText(e.target.value)}
                      placeholder="Paste text from your old CV here to extract contact info and summary..."
                      className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25"
                    />
                    <button
                      type="button"
                      disabled={!pasteText.trim()}
                      onClick={() => setParsed(extractFieldsFromText(pasteText))}
                      className="bg-[#14243A] disabled:opacity-40 text-white text-xs font-semibold px-4 py-2 rounded-xl"
                    >
                      Extract Fields &amp; Preview
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  {parsed.warning && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{parsed.warning}</span>
                    </div>
                  )}

                  {parsed.jsonCV ? (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-4 flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                      <div>
                        <strong>Valid CVora Backup Detected:</strong> {parsed.fullName || parsed.jsonCV.title}. Importing will restore all sections, settings, and styling.
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-[#64748B]">Confirm or edit extracted fields before importing:</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#14243A] mb-1">Full Name</label>
                          <input
                            value={parsed.fullName}
                            onChange={(e) => setParsed({ ...parsed, fullName: e.target.value })}
                            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#14243A] mb-1">Email</label>
                          <input
                            value={parsed.email}
                            onChange={(e) => setParsed({ ...parsed, email: e.target.value })}
                            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#14243A] mb-1">Phone</label>
                          <input
                            value={parsed.phone}
                            onChange={(e) => setParsed({ ...parsed, phone: e.target.value })}
                            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#14243A] mb-1">LinkedIn</label>
                          <input
                            value={parsed.linkedin}
                            onChange={(e) => setParsed({ ...parsed, linkedin: e.target.value })}
                            className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#14243A] mb-1">Summary Candidate</label>
                        <textarea
                          rows={3}
                          value={parsed.summary}
                          onChange={(e) => setParsed({ ...parsed, summary: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setParsed(null)}
                      className="text-xs font-semibold text-[#64748B] px-4 py-2 rounded-xl hover:bg-slate-100"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyImport}
                      className="bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2.5 rounded-xl"
                    >
                      Confirm &amp; Import to Editor
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
