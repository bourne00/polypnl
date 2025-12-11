// ============================================
// PNL Card Preview Component
// ============================================

import { forwardRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useStore } from '../../store';
import { 
  calculateProfit, 
  calculateROI, 
  formatProfit, 
  formatROI, 
  formatProbability,
  calculateTotalProfit,
  calculateAggregateROI
} from '../../lib/calc';

interface PnlCardProps {
  className?: string;
  previewScale?: number;
}

export const PnlCard = forwardRef<HTMLDivElement, PnlCardProps>(
  ({ className, previewScale = 1 }, ref) => {
    const { market, trades, cardConfig, backgroundImage } = useStore();
    
    // Calculate totals
    const totals = useMemo(() => ({
      profit: calculateTotalProfit(trades),
      roi: calculateAggregateROI(trades),
      totalShares: trades.reduce((sum, t) => sum + t.shares, 0),
    }), [trades]);
    
    const isPositive = totals.profit >= 0;
    
    // Get shadow style
    const shadowStyles = {
      none: 'none',
      soft: '0 2px 8px rgba(0, 0, 0, 0.08)',
      medium: '0 4px 16px rgba(0, 0, 0, 0.12)',
      strong: '0 8px 32px rgba(0, 0, 0, 0.16)',
    };
    
    // Build text shadow
    const textShadow = cardConfig.textShadow.enabled
      ? `${cardConfig.textShadow.offsetX}px ${cardConfig.textShadow.offsetY}px ${cardConfig.textShadow.blur}px ${cardConfig.textShadow.color}`
      : 'none';
    
    return (
      <div
        ref={ref}
        className={clsx('pnl-card relative overflow-hidden', className)}
        style={{
          width: cardConfig.width,
          height: cardConfig.height,
          borderRadius: cardConfig.style.borderRadius,
          boxShadow: shadowStyles[cardConfig.style.shadow],
          backgroundColor: cardConfig.background.color,
          transform: `scale(${previewScale})`,
          transformOrigin: 'top left',
        }}
      >
        {/* Background Image */}
        {backgroundImage && (
          <div
            className="absolute inset-0 pnl-card-bg"
            style={{
              backgroundImage: `url(${backgroundImage.dataUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: `${cardConfig.background.position.x}% ${cardConfig.background.position.y}%`,
              opacity: cardConfig.background.opacity,
              filter: cardConfig.background.blur > 0 
                ? `blur(${cardConfig.background.blur}px)` 
                : 'none',
              transform: `scale(${cardConfig.background.scale})`,
            }}
          />
        )}
        
        {/* Overlay */}
        {cardConfig.overlay.enabled && (
          <div
            className="absolute inset-0 pnl-card-overlay"
            style={{
              backgroundColor: cardConfig.overlay.color,
              opacity: cardConfig.overlay.alpha,
            }}
          />
        )}
        
        {/* Content */}
        <div
          className="relative z-10 h-full flex flex-col"
          style={{ padding: cardConfig.style.padding }}
        >
          {/* Header - Market Question */}
          {cardConfig.visibility.marketQuestion && (
            <div className="mb-4">
              <h2
                style={{
                  fontFamily: cardConfig.titleFont.family,
                  fontSize: cardConfig.titleFont.size,
                  fontWeight: cardConfig.titleFont.weight,
                  color: cardConfig.titleFont.color,
                  letterSpacing: cardConfig.titleFont.letterSpacing,
                  textShadow,
                }}
                className="leading-tight"
              >
                {market.question}
              </h2>
            </div>
          )}
          
          {/* Main P&L Display */}
          <div className="flex-1 flex flex-col justify-center">
            {cardConfig.visibility.profit && (
              <motion.div
                key={totals.profit}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="flex items-center gap-3"
              >
                <span
                  style={{
                    fontFamily: cardConfig.numberFont.family,
                    fontSize: cardConfig.numberFont.size,
                    fontWeight: cardConfig.numberFont.weight,
                    letterSpacing: cardConfig.numberFont.letterSpacing,
                    color: isPositive ? '#10B981' : '#EF4444',
                    textShadow,
                  }}
                >
                  {formatProfit(totals.profit)}
                </span>
                
                {isPositive ? (
                  <TrendingUp 
                    className="text-green-500" 
                    style={{ width: cardConfig.numberFont.size * 0.6, height: cardConfig.numberFont.size * 0.6 }}
                  />
                ) : (
                  <TrendingDown 
                    className="text-red-500" 
                    style={{ width: cardConfig.numberFont.size * 0.6, height: cardConfig.numberFont.size * 0.6 }}
                  />
                )}
              </motion.div>
            )}
            
            {cardConfig.visibility.roi && (
              <motion.div
                key={totals.roi}
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                style={{
                  fontFamily: cardConfig.bodyFont.family,
                  fontSize: cardConfig.bodyFont.size * 1.2,
                  fontWeight: 600,
                  color: isPositive ? '#10B981' : '#EF4444',
                  textShadow,
                }}
              >
                {formatROI(totals.roi)}
              </motion.div>
            )}
          </div>
          
          {/* Positions List */}
          {trades.length > 0 && (
            <div className="space-y-2 mb-4">
              {trades.map((trade) => {
                const option = market.options.find(o => o.id === trade.optionId);
                const profit = calculateProfit(trade);
                const isProfitable = profit >= 0;
                
                return (
                  <div 
                    key={trade.id}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg"
                    style={{ 
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    {/* Option color dot */}
                    {cardConfig.visibility.icons && (
                      <div
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: option?.color || '#6B7280' }}
                      />
                    )}
                    
                    {/* Option label */}
                    <span
                      style={{
                        fontFamily: cardConfig.bodyFont.family,
                        fontSize: cardConfig.bodyFont.size * 0.9,
                        color: cardConfig.bodyFont.color,
                        textShadow,
                      }}
                      className="flex-1 truncate"
                    >
                      {option?.label || 'Unknown'}
                    </span>
                    
                    {/* Price change */}
                    {cardConfig.visibility.probabilityBar && (
                      <div className="flex items-center gap-1 text-xs" style={{ color: cardConfig.bodyFont.color }}>
                        <span>{formatProbability(trade.entryPrice)}</span>
                        <ArrowRight className="w-3 h-3" />
                        <span>{formatProbability(trade.currentPrice || trade.entryPrice)}</span>
                      </div>
                    )}
                    
                    {/* Shares */}
                    {cardConfig.visibility.shares && (
                      <span
                        style={{
                          fontFamily: cardConfig.bodyFont.family,
                          fontSize: cardConfig.bodyFont.size * 0.8,
                          color: cardConfig.bodyFont.color,
                          opacity: 0.7,
                          textShadow,
                        }}
                      >
                        {trade.shares} shares
                      </span>
                    )}
                    
                    {/* P&L */}
                    <span
                      style={{
                        fontFamily: cardConfig.numberFont.family,
                        fontSize: cardConfig.bodyFont.size,
                        fontWeight: 600,
                        color: isProfitable ? '#10B981' : '#EF4444',
                        textShadow,
                      }}
                    >
                      {formatProfit(profit)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          
          {/* Footer */}
          <div className="flex items-end justify-between mt-auto pt-4">
            {/* Custom Label */}
            {cardConfig.visibility.customLabel && cardConfig.customLabel && (
              <div
                style={{
                  fontFamily: cardConfig.bodyFont.family,
                  fontSize: cardConfig.bodyFont.size * 0.9,
                  color: cardConfig.bodyFont.color,
                  textShadow,
                }}
              >
                {cardConfig.customLabel}
              </div>
            )}
            
            {/* Spacer */}
            <div className="flex-1" />
            
            {/* Username */}
            {cardConfig.visibility.username && (
              <div
                style={{
                  fontFamily: cardConfig.bodyFont.family,
                  fontSize: cardConfig.bodyFont.size,
                  fontWeight: 500,
                  color: cardConfig.accentColor,
                  textShadow,
                }}
                className="flex-shrink-0"
              >
                {cardConfig.username}
              </div>
            )}
          </div>
          
          {/* Timestamp */}
          {cardConfig.visibility.timestamp && (
            <div
              className="absolute bottom-2 left-1/2 -translate-x-1/2"
              style={{
                fontFamily: cardConfig.bodyFont.family,
                fontSize: 10,
                color: cardConfig.bodyFont.color,
                opacity: 0.5,
              }}
            >
              {new Date().toLocaleDateString()}
            </div>
          )}
        </div>
        
        {/* Badges */}
        {cardConfig.visibility.badges && (
          <div 
            className="absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: cardConfig.accentColor,
              color: '#FFFFFF',
            }}
          >
            PolyPNL
          </div>
        )}
      </div>
    );
  }
);

PnlCard.displayName = 'PnlCard';

