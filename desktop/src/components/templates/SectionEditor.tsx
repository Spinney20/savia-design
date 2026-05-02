import { useState } from 'react';
import type { TemplateSection, TemplateQuestion } from '@ssm/shared';
import { QuestionEditor } from './QuestionEditor';
import { Card, Button, Input } from '@/components/ui';
import { ChevronDown, ChevronUp, Plus, Trash2, Copy, ArrowUp, ArrowDown, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SectionEditorProps {
  section: TemplateSection;
  index: number;
  totalSections: number;
  onChange: (section: TemplateSection) => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDuplicate: () => void;
  showValidation?: boolean;
}

export function SectionEditor({
  section, index, totalSections,
  onChange, onRemove, onMoveUp, onMoveDown, onDuplicate,
  showValidation = false,
}: SectionEditorProps) {
  const [expanded, setExpanded] = useState(true);

  const hasError = showValidation && (!section.title.trim() || section.questions.length === 0);

  const updateTitle = (title: string) => onChange({ ...section, title });

  const addQuestion = () => {
    const newQuestion: TemplateQuestion = {
      id: crypto.randomUUID().slice(0, 8),
      text: '',
      type: 'YES_NO',
      required: true,
      riskScore: 5,
      defaultSeverity: 'MEDIUM',
      photoRequired: false,
      order: section.questions.length,
    };
    onChange({ ...section, questions: [...section.questions, newQuestion] });
  };

  const updateQuestion = (i: number, question: TemplateQuestion) => {
    const questions = [...section.questions];
    questions[i] = question;
    onChange({ ...section, questions });
  };

  const removeQuestion = (i: number) => {
    onChange({
      ...section,
      questions: section.questions.filter((_, idx) => idx !== i).map((q, idx) => ({ ...q, order: idx })),
    });
  };

  const moveQuestion = (from: number, direction: 'up' | 'down') => {
    const to = direction === 'up' ? from - 1 : from + 1;
    if (to < 0 || to >= section.questions.length) return;
    const questions = [...section.questions];
    [questions[from], questions[to]] = [questions[to]!, questions[from]!];
    onChange({ ...section, questions: questions.map((q, i) => ({ ...q, order: i })) });
  };

  const duplicateQuestion = (i: number) => {
    const original = section.questions[i]!;
    const copy: TemplateQuestion = {
      ...original,
      id: crypto.randomUUID().slice(0, 8),
      text: `${original.text} (copie)`,
      order: section.questions.length,
    };
    onChange({ ...section, questions: [...section.questions, copy] });
  };

  return (
    <Card className={cn('!p-0 overflow-hidden', hasError && 'ring-2 ring-danger-200')}>
      <div className={cn(
        'flex items-center gap-2 px-4 py-3 border-b border-gray-100 dark:border-gray-800',
        hasError ? 'bg-danger-50 dark:bg-danger-950' : 'bg-gray-50 dark:bg-gray-800/50',
      )}>
        <div className="flex flex-col">
          <button type="button" onClick={onMoveUp} disabled={index === 0} className="p-0.5 text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"><ArrowUp size={12} /></button>
          <button type="button" onClick={onMoveDown} disabled={index === totalSections - 1} className="p-0.5 text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"><ArrowDown size={12} /></button>
        </div>
        <Input
          value={section.title}
          onChange={(e) => updateTitle(e.target.value)}
          placeholder="Titlu secțiune..."
          className="!rounded-lg !py-1.5 !text-sm font-semibold flex-1"
        />
        <span className="text-xs text-gray-400 whitespace-nowrap">{section.questions.length} întreb.</span>
        {hasError && <AlertCircle size={16} className="text-danger shrink-0" />}
        <button type="button" onClick={onDuplicate} className="p-1 text-gray-400 hover:text-primary transition-colors" title="Duplică secțiunea"><Copy size={14} /></button>
        <button type="button" onClick={() => setExpanded(!expanded)} className="p-1 text-gray-400 hover:text-gray-600">{expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button>
        <button type="button" onClick={onRemove} className="p-1 text-gray-400 hover:text-danger transition-colors"><Trash2 size={14} /></button>
      </div>

      {expanded && (
        <div className="p-4 space-y-3">
          {showValidation && !section.title.trim() && (
            <p className="text-xs text-danger">Titlul secțiunii este obligatoriu.</p>
          )}
          {showValidation && section.questions.length === 0 && (
            <p className="text-xs text-danger">Adăugați cel puțin o întrebare.</p>
          )}
          {section.questions.map((question, i) => (
            <QuestionEditor
              key={question.id}
              question={question}
              index={i}
              totalQuestions={section.questions.length}
              onChange={(q) => updateQuestion(i, q)}
              onRemove={() => removeQuestion(i)}
              onMoveUp={() => moveQuestion(i, 'up')}
              onMoveDown={() => moveQuestion(i, 'down')}
              onDuplicate={() => duplicateQuestion(i)}
              showValidation={showValidation}
            />
          ))}
          <Button variant="ghost" size="sm" icon={Plus} onClick={addQuestion} type="button">
            Adaugă întrebare
          </Button>
        </div>
      )}
    </Card>
  );
}
