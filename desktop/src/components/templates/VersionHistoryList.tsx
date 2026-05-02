import type { InspectionTemplateVersionDto } from '@ssm/shared';
import { formatDateTime } from '@/lib/utils';
import { Card, Badge, Button } from '@/components/ui';
import { History, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface VersionHistoryListProps {
  versions: InspectionTemplateVersionDto[];
  onRollback?: (version: InspectionTemplateVersionDto) => void;
}

export function VersionHistoryList({ versions, onRollback }: VersionHistoryListProps) {
  const [expandedVersion, setExpandedVersion] = useState<number | null>(null);

  if (versions.length === 0) {
    return <p className="text-sm text-gray-500">Nicio versiune publicată.</p>;
  }

  return (
    <div className="space-y-2">
      {versions.map((v) => {
        const isExpanded = expandedVersion === v.versionNumber;
        const totalQuestions = v.structure.sections.reduce((s, sec) => s + sec.questions.length, 0);

        return (
          <Card key={v.versionNumber} className="!p-0 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-950 flex items-center justify-center">
                <History size={16} className="text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">v{v.versionNumber}</span>
                  {v.publishedAt ? (
                    <Badge label="Publicat" color="text-success-600" bgColor="bg-success-50" />
                  ) : (
                    <Badge label="Ciornă" color="text-gray-500" bgColor="bg-gray-100" />
                  )}
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-xs text-gray-400">
                    {v.publishedAt ? formatDateTime(v.publishedAt) : formatDateTime(v.createdAt)}
                  </span>
                  <span className="text-xs text-gray-400">
                    {v.structure.sections.length} secțiuni, {totalQuestions} întrebări
                  </span>
                </div>
                {v.changeNotes && (
                  <p className="text-xs text-gray-500 mt-1">{v.changeNotes}</p>
                )}
              </div>

              <div className="flex items-center gap-1">
                {onRollback && (
                  <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => onRollback(v)}>
                    Restaurează
                  </Button>
                )}
                <button
                  type="button"
                  onClick={() => setExpandedVersion(isExpanded ? null : v.versionNumber)}
                  className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Detalii versiune"
                >
                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              </div>
            </div>

            {isExpanded && (
              <div className="px-4 pb-4 border-t border-gray-100 dark:border-gray-800 pt-3">
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Conținut versiune</h4>
                <div className="space-y-2">
                  {v.structure.sections.map((section) => (
                    <div key={section.id} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-2.5">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{section.title || '(fără titlu)'}</p>
                      <ul className="mt-1 space-y-0.5">
                        {section.questions.map((q) => (
                          <li key={q.id} className="text-xs text-gray-500 flex items-center gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-gray-400 shrink-0" />
                            {q.text || '(fără text)'} — <span className="text-gray-400">{q.type}</span>
                            {q.required && <span className="text-danger">*</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
