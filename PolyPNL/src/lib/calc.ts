// ============================================
// PNL Calculation Logic for Prediction Markets
// ============================================

import type { Trade, Position, MarketOption } from '../types';

/**
 * Calculate profit for a prediction market trade
 * For prediction markets, prices are in [0, 1] range
 * 
 * profit = (currentPrice - entryPrice) * shares
 */
export function calculateProfit(trade: Trade): number {
  const exitPrice = trade.exitPrice ?? trade.currentPrice ?? trade.entryPrice;
  
  // Handle resolved markets
  if (trade.resolved && trade.resolvedValue !== undefined) {
    return (trade.resolvedValue - trade.entryPrice) * trade.shares;
  }
  
  return (exitPrice - trade.entryPrice) * trade.shares;
}

/**
 * Calculate ROI percentage
 * ROI% = profit / (entryPrice * shares) * 100
 */
export function calculateROI(trade: Trade): number {
  const cost = trade.entryPrice * trade.shares;
  if (cost === 0) return 0;
  
  const profit = calculateProfit(trade);
  return (profit / cost) * 100;
}

/**
 * Calculate position data including profit and ROI
 */
export function calculatePosition(trade: Trade, option: MarketOption): Position {
  const profit = calculateProfit(trade);
  const roi = calculateROI(trade);
  const isResolved = trade.resolved ?? false;
  
  return {
    trade,
    option,
    profit,
    roi,
    isResolved,
  };
}

/**
 * Calculate total profit from multiple trades
 */
export function calculateTotalProfit(trades: Trade[]): number {
  return trades.reduce((total, trade) => total + calculateProfit(trade), 0);
}

/**
 * Calculate total cost (investment) from multiple trades
 */
export function calculateTotalCost(trades: Trade[]): number {
  return trades.reduce((total, trade) => total + trade.entryPrice * trade.shares, 0);
}

/**
 * Calculate aggregate ROI for multiple trades
 */
export function calculateAggregateROI(trades: Trade[]): number {
  const totalCost = calculateTotalCost(trades);
  if (totalCost === 0) return 0;
  
  const totalProfit = calculateTotalProfit(trades);
  return (totalProfit / totalCost) * 100;
}

/**
 * Format profit as currency string
 */
export function formatProfit(profit: number, currency: string = '$'): string {
  const sign = profit >= 0 ? '+' : '';
  return `${sign}${currency}${Math.abs(profit).toFixed(2)}`;
}

/**
 * Format ROI as percentage string
 */
export function formatROI(roi: number): string {
  const sign = roi >= 0 ? '+' : '';
  return `${sign}${roi.toFixed(2)}%`;
}

/**
 * Format price as probability percentage
 */
export function formatProbability(price: number): string {
  return `${(price * 100).toFixed(1)}%`;
}

/**
 * Calculate probability change
 */
export function calculateProbabilityChange(entryPrice: number, currentPrice: number): number {
  return (currentPrice - entryPrice) * 100;
}

/**
 * Validate trade data
 */
export function validateTrade(trade: Partial<Trade>): string[] {
  const errors: string[] = [];
  
  if (trade.entryPrice !== undefined) {
    if (trade.entryPrice < 0 || trade.entryPrice > 1) {
      errors.push('Entry price must be between 0 and 1');
    }
  }
  
  if (trade.currentPrice !== undefined) {
    if (trade.currentPrice < 0 || trade.currentPrice > 1) {
      errors.push('Current price must be between 0 and 1');
    }
  }
  
  if (trade.shares !== undefined && trade.shares <= 0) {
    errors.push('Shares must be greater than 0');
  }
  
  return errors;
}

