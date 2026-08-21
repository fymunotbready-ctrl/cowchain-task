# Solution

## OddsMath.calculatePayout
Implemented parimutuel formula: (betAmount * totalPool) / winningPool.
Reverts on DivisionByZero and InsufficientPool.

## Treasury.collectFee
Added approvedCollectors mapping and approveCollector function.
Uses safeTransferFrom to pull fees from BettingMarket.

## BettingMarket.placeBet
Validates market is Open and before lockTime. Transfers tokens,
stores Bet struct, updates outcome pools and totalPool, emits BetPlaced.

## BettingMarket.resolveMarket
Auto-locks Open markets past lockTime. Validates resolveTime and
winningOutcome, sets status to Resolved, emits MarketResolved.

## BettingMarket.claimWinnings
Iterates bettor's bets, calculates gross/net payouts via OddsMath,
approves treasury, collects fees, transfers net payout, marks bets claimed.

## Trade-offs
- Did not implement bonus tasks due to time constraints.
- claimWinnings uses a simple loop; could be gas-optimized.

## Improvements with more time
- Add refundBets for cancelled markets
- Batch claim operations for gas efficiency
