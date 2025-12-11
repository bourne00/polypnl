// ============================================
// Trade Form - Add/Edit Trades with PNL Preview
// ============================================

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, TrendingUp, TrendingDown, Edit2, Check, X } from 'lucide-react';
import { clsx } from 'clsx';
import { useStore } from '../../store';
import { calculateProfit, calculateROI, formatProfit, formatROI, formatProbability } from '../../lib/calc';
import type { Trade } from '../../types';

export function TradeForm() {
  const { market, trades, addTrade, updateTrade, removeTrade } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [editingTradeId, setEditingTradeId] = useState<string | null>(null);
  
  // New trade form state
  const [newTrade, setNewTrade] = useState({
    optionId: market.options[0]?.id || '',
    entryPrice: 0.5,
    currentPrice: 0.5,
    shares: 100,
  });
  
  const handleAddTrade = () => {
    if (!newTrade.optionId) return;
    
    addTrade({
      marketId: market.id,
      optionId: newTrade.optionId,
      entryPrice: newTrade.entryPrice,
      currentPrice: newTrade.currentPrice,
      shares: newTrade.shares,
    });
    
    setIsAdding(false);
    setNewTrade({
      optionId: market.options[0]?.id || '',
      entryPrice: 0.5,
      currentPrice: 0.5,
      shares: 100,
    });
  };
  
  // Calculate totals
  const totals = useMemo(() => {
    const totalProfit = trades.reduce((sum, t) => sum + calculateProfit(t), 0);
    const totalCost = trades.reduce((sum, t) => sum + t.entryPrice * t.shares, 0);
    const totalROI = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;
    return { totalProfit, totalCost, totalROI };
  }, [trades]);
  
  return (
    <div className="space-y-4">
      {/* Summary Card */}
      {trades.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-4 text-white"
        >
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">
            Total P&L
          </div>
          <div className="flex items-baseline gap-3">
            <motion.span
              key={totals.totalProfit}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={clsx(
                'text-2xl font-bold',
                totals.totalProfit >= 0 ? 'text-green-400' : 'text-red-400'
              )}
            >
              {formatProfit(totals.totalProfit)}
            </motion.span>
            <span
              className={clsx(
                'text-sm font-medium',
                totals.totalROI >= 0 ? 'text-green-400' : 'text-red-400'
              )}
            >
              {formatROI(totals.totalROI)}
            </span>
          </div>
          <div className="text-xs text-gray-400 mt-2">
            {trades.length} position{trades.length !== 1 ? 's' : ''} • 
            Cost: ${totals.totalCost.toFixed(2)}
          </div>
        </motion.div>
      )}
      
      {/* Trades List */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            Positions ({trades.length})
          </label>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium 
                     text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Position
          </motion.button>
        </div>
        
        <div className="divide-y divide-gray-50">
          {/* Add Trade Form */}
          <AnimatePresence>
            {isAdding && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 bg-blue-50/50"
              >
                <TradeInputForm
                  options={market.options}
                  value={newTrade}
                  onChange={setNewTrade}
                  onSave={handleAddTrade}
                  onCancel={() => setIsAdding(false)}
                />
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Existing Trades */}
          <AnimatePresence>
            {trades.map((trade) => (
              <TradeItem
                key={trade.id}
                trade={trade}
                option={market.options.find((o) => o.id === trade.optionId)}
                isEditing={editingTradeId === trade.id}
                onEdit={() => setEditingTradeId(trade.id)}
                onSave={() => setEditingTradeId(null)}
                onUpdate={(updates) => updateTrade(trade.id, updates)}
                onRemove={() => removeTrade(trade.id)}
              />
            ))}
          </AnimatePresence>
          
          {trades.length === 0 && !isAdding && (
            <div className="p-8 text-center text-gray-400">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No positions yet</p>
              <p className="text-xs mt-1">Add your first trade to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Trade Input Form
interface TradeInputFormProps {
  options: { id: string; label: string; color?: string }[];
  value: {
    optionId: string;
    entryPrice: number;
    currentPrice: number;
    shares: number;
  };
  onChange: (value: TradeInputFormProps['value']) => void;
  onSave: () => void;
  onCancel: () => void;
}

function TradeInputForm({ options, value, onChange, onSave, onCancel }: TradeInputFormProps) {
  const previewProfit = (value.currentPrice - value.entryPrice) * value.shares;
  const previewROI = value.entryPrice > 0 
    ? (previewProfit / (value.entryPrice * value.shares)) * 100 
    : 0;
  
  return (
    <div className="space-y-3">
      {/* Option Select */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">Option</label>
        <select
          value={value.optionId}
          onChange={(e) => onChange({ ...value, optionId: e.target.value })}
          className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {options.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      
      {/* Price Inputs */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Entry Price
          </label>
          <input
            type="number"
            min="0"
            max="1"
            step="0.01"
            value={value.entryPrice}
            onChange={(e) => onChange({ ...value, entryPrice: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-xs text-gray-400 mt-0.5">
            {formatProbability(value.entryPrice)}
          </span>
        </div>
        
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Current Price
          </label>
          <input
            type="number"
            min="0"
            max="1"
            step="0.01"
            value={value.currentPrice}
            onChange={(e) => onChange({ ...value, currentPrice: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-xs text-gray-400 mt-0.5">
            {formatProbability(value.currentPrice)}
          </span>
        </div>
        
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Shares
          </label>
          <input
            type="number"
            min="1"
            step="1"
            value={value.shares}
            onChange={(e) => onChange({ ...value, shares: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      {/* Preview */}
      <div className="flex items-center justify-between py-2 px-3 bg-white rounded-lg">
        <span className="text-xs text-gray-500">Preview P&L:</span>
        <div className="flex items-center gap-2">
          <span className={clsx(
            'text-sm font-semibold',
            previewProfit >= 0 ? 'text-green-600' : 'text-red-600'
          )}>
            {formatProfit(previewProfit)}
          </span>
          <span className={clsx(
            'text-xs',
            previewROI >= 0 ? 'text-green-600' : 'text-red-600'
          )}>
            ({formatROI(previewROI)})
          </span>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex justify-end gap-2">
        <button
          onClick={onCancel}
          className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          className="px-3 py-1.5 text-sm font-medium text-white bg-blue-500 
                   rounded-lg hover:bg-blue-600 transition-colors"
        >
          Add Position
        </button>
      </div>
    </div>
  );
}

// Trade Item
interface TradeItemProps {
  trade: Trade;
  option?: { id: string; label: string; color?: string };
  isEditing: boolean;
  onEdit: () => void;
  onSave: () => void;
  onUpdate: (updates: Partial<Trade>) => void;
  onRemove: () => void;
}

function TradeItem({ trade, option, isEditing, onEdit, onSave, onUpdate, onRemove }: TradeItemProps) {
  const profit = calculateProfit(trade);
  const roi = calculateROI(trade);
  const isPositive = profit >= 0;
  
  const [editValues, setEditValues] = useState({
    entryPrice: trade.entryPrice,
    currentPrice: trade.currentPrice || trade.entryPrice,
    shares: trade.shares,
  });
  
  const handleSave = () => {
    onUpdate(editValues);
    onSave();
  };
  
  if (isEditing) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-4 bg-yellow-50/50"
      >
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <label className="block text-xs text-gray-500 mb-1">Entry</label>
            <input
              type="number"
              min="0"
              max="1"
              step="0.01"
              value={editValues.entryPrice}
              onChange={(e) => setEditValues({ ...editValues, entryPrice: Number(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Current</label>
            <input
              type="number"
              min="0"
              max="1"
              step="0.01"
              value={editValues.currentPrice}
              onChange={(e) => setEditValues({ ...editValues, currentPrice: Number(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Shares</label>
            <input
              type="number"
              min="1"
              value={editValues.shares}
              onChange={(e) => setEditValues({ ...editValues, shares: Number(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded-lg"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onSave} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded">
            <X className="w-4 h-4" />
          </button>
          <button onClick={handleSave} className="p-1.5 text-green-600 hover:bg-green-50 rounded">
            <Check className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    );
  }
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors group"
    >
      {/* Option indicator */}
      <div
        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
        style={{ backgroundColor: option?.color || '#6B7280' }}
      />
      
      {/* Option name & prices */}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-gray-900 truncate">
          {option?.label || 'Unknown Option'}
        </div>
        <div className="text-xs text-gray-400">
          {formatProbability(trade.entryPrice)} → {formatProbability(trade.currentPrice || trade.entryPrice)}
          <span className="mx-1">•</span>
          {trade.shares} shares
        </div>
      </div>
      
      {/* P&L */}
      <div className="text-right">
        <div className={clsx(
          'text-sm font-semibold flex items-center gap-1',
          isPositive ? 'text-green-600' : 'text-red-600'
        )}>
          {isPositive ? (
            <TrendingUp className="w-3.5 h-3.5" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5" />
          )}
          {formatProfit(profit)}
        </div>
        <div className={clsx(
          'text-xs',
          isPositive ? 'text-green-500' : 'text-red-500'
        )}>
          {formatROI(roi)}
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onEdit}
          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded"
        >
          <Edit2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onRemove}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

