// ============================================
// Options Manager - Multi-Option Market Editor
// ============================================

import { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { Plus, Trash2, GripVertical, Edit2, Check, X } from 'lucide-react';
import { clsx } from 'clsx';
import { useStore } from '../../store';
import { ColorPicker } from '../UI/ColorPicker';
import type { MarketOption } from '../../types';

const DEFAULT_COLORS = [
  '#10B981', '#EF4444', '#3B82F6', '#F59E0B', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1',
];

export function OptionsManager() {
  const { market, updateMarketQuestion, addOption, updateOption, removeOption, reorderOptions } = useStore();
  const [editingQuestion, setEditingQuestion] = useState(false);
  const [questionDraft, setQuestionDraft] = useState(market.question);
  const [editingOptionId, setEditingOptionId] = useState<string | null>(null);
  
  const handleSaveQuestion = () => {
    updateMarketQuestion(questionDraft);
    setEditingQuestion(false);
  };
  
  const handleAddOption = () => {
    const colorIndex = market.options.length % DEFAULT_COLORS.length;
    addOption({
      label: `Option ${market.options.length + 1}`,
      code: `OPT${market.options.length + 1}`,
      color: DEFAULT_COLORS[colorIndex],
    });
  };
  
  const handleReorder = (newOrder: MarketOption[]) => {
    const startIndex = market.options.findIndex(
      (opt, i) => opt.id !== newOrder[i]?.id
    );
    if (startIndex !== -1) {
      const endIndex = newOrder.findIndex(
        (opt) => opt.id === market.options[startIndex].id
      );
      if (endIndex !== -1) {
        reorderOptions(startIndex, endIndex);
      }
    }
  };
  
  return (
    <div className="space-y-4">
      {/* Market Question */}
      <div className="bg-white rounded-xl p-4 border border-gray-100">
        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
          Market Question
        </label>
        
        {editingQuestion ? (
          <div className="flex items-start gap-2">
            <textarea
              value={questionDraft}
              onChange={(e) => setQuestionDraft(e.target.value)}
              className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 
                       rounded-lg resize-none focus:outline-none focus:ring-2 
                       focus:ring-blue-500"
              rows={2}
              autoFocus
            />
            <div className="flex flex-col gap-1">
              <button
                onClick={handleSaveQuestion}
                className="p-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setQuestionDraft(market.question);
                  setEditingQuestion(false);
                }}
                className="p-1.5 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setEditingQuestion(true)}
            className="w-full text-left px-3 py-2 text-sm text-gray-900 bg-gray-50 
                     rounded-lg hover:bg-gray-100 transition-colors group"
          >
            <span className="line-clamp-2">{market.question}</span>
            <Edit2 className="w-3.5 h-3.5 text-gray-400 inline ml-2 opacity-0 
                           group-hover:opacity-100 transition-opacity" />
          </button>
        )}
      </div>
      
      {/* Options List */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Options ({market.options.length})
          </label>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAddOption}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium 
                     text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </motion.button>
        </div>
        
        <Reorder.Group
          axis="y"
          values={market.options}
          onReorder={handleReorder}
          className="divide-y divide-gray-50"
        >
          <AnimatePresence>
            {market.options.map((option) => (
              <OptionItem
                key={option.id}
                option={option}
                isEditing={editingOptionId === option.id}
                onEdit={() => setEditingOptionId(option.id)}
                onSave={() => setEditingOptionId(null)}
                onUpdate={(updates) => updateOption(option.id, updates)}
                onRemove={() => removeOption(option.id)}
                canRemove={market.options.length > 1}
              />
            ))}
          </AnimatePresence>
        </Reorder.Group>
      </div>
    </div>
  );
}

// Individual Option Item
interface OptionItemProps {
  option: MarketOption;
  isEditing: boolean;
  onEdit: () => void;
  onSave: () => void;
  onUpdate: (updates: Partial<MarketOption>) => void;
  onRemove: () => void;
  canRemove: boolean;
}

function OptionItem({
  option,
  isEditing,
  onEdit,
  onSave,
  onUpdate,
  onRemove,
  canRemove,
}: OptionItemProps) {
  const [labelDraft, setLabelDraft] = useState(option.label);
  const [codeDraft, setCodeDraft] = useState(option.code || '');
  
  const handleSave = () => {
    onUpdate({ label: labelDraft, code: codeDraft });
    onSave();
  };
  
  return (
    <Reorder.Item
      value={option}
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="bg-white"
    >
      <div className="px-4 py-3 flex items-center gap-3">
        {/* Drag Handle */}
        <div className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-400">
          <GripVertical className="w-4 h-4" />
        </div>
        
        {/* Color indicator */}
        <div
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: option.color || '#6B7280' }}
        />
        
        {isEditing ? (
          <div className="flex-1 flex items-center gap-2">
            <input
              value={labelDraft}
              onChange={(e) => setLabelDraft(e.target.value)}
              placeholder="Label"
              className="flex-1 px-2 py-1 text-sm bg-gray-50 border border-gray-200 
                       rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
              autoFocus
            />
            <input
              value={codeDraft}
              onChange={(e) => setCodeDraft(e.target.value)}
              placeholder="Code"
              className="w-16 px-2 py-1 text-xs font-mono bg-gray-50 border 
                       border-gray-200 rounded-md focus:outline-none focus:ring-1 
                       focus:ring-blue-500"
            />
            <ColorPicker
              color={option.color || '#6B7280'}
              onChange={(color) => onUpdate({ color })}
              className="w-8"
            />
            <button
              onClick={handleSave}
              className="p-1 bg-green-500 text-white rounded hover:bg-green-600"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 truncate">
                {option.label}
              </div>
              {option.code && (
                <div className="text-xs text-gray-400 font-mono">
                  {option.code}
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-1">
              <button
                onClick={onEdit}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 
                         rounded transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              {canRemove && (
                <button
                  onClick={onRemove}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 
                           rounded transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </Reorder.Item>
  );
}

