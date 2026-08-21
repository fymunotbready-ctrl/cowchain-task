const fs = require('fs');
let c = fs.readFileSync('contracts/BettingMarket.sol', 'utf8');

const resolveCode = `    if (marketInfo.status == MarketStatus.Resolved) revert MarketAlreadyResolved();
    if (winningOutcome >= 3) revert InvalidOutcome(winningOutcome);

    if (marketInfo.status == MarketStatus.Open) {
        if (block.timestamp < marketInfo.lockTime) revert MarketNotOpen();
        marketInfo.status = MarketStatus.Locked;
        emit MarketLocked(marketInfo.lockTime);
    }

    if (marketInfo.status != MarketStatus.Locked) revert MarketNotOpen();
    if (block.timestamp < marketInfo.resolveTime) revert MarketNotResolved();

    marketInfo.status = MarketStatus.Resolved;
    marketInfo.winningOutcome = winningOutcome;
    emit MarketResolved(winningOutcome, marketInfo.totalPool);`;

const claimCode = `    if (marketInfo.status != MarketStatus.Resolved) revert MarketNotResolved();

    uint256 totalNetPayout = 0;
    uint256 totalFee = 0;
    uint256[] storage betIds = _bettorBetIds[msg.sender];

    for (uint256 i = 0; i < betIds.length; i++) {
        uint256 betId = betIds[i];
        Bet storage bet = _bets[betId];
        
        if (bet.claimed) continue;
        if (bet.outcome != marketInfo.winningOutcome) continue;
        
        uint256 gross = OddsMath.calculatePayout(
            bet.amount,
            marketInfo.totalPool,
            _outcomePools[marketInfo.winningOutcome]
        );
        
        (uint256 net, uint256 fee) = OddsMath.applyFee(gross, treasury.getFeeRate());
        
        totalNetPayout += net;
        totalFee += fee;
        bet.claimed = true;
    }

    if (totalNetPayout == 0) revert NotWinner();

    if (totalFee > 0) {
        bettingToken.approve(address(treasury), totalFee);
        treasury.collectFee(totalFee);
    }

    bettingToken.safeTransfer(msg.sender, totalNetPayout);
    emit WinningsClaimed(msg.sender, totalNetPayout);`;

c = c.replace(
  /function resolveMarket\(uint8 winningOutcome\) external onlyResolver nonReentrant \{[\s\S]*?revert\("Not implemented"\);[\s\S]*?\n    \}/,
  `function resolveMarket(uint8 winningOutcome) external onlyResolver nonReentrant {\n${resolveCode}\n    }`
);

c = c.replace(
  /function claimWinnings\(\) external nonReentrant \{[\s\S]*?revert\("Not implemented"\);[\s\S]*?\n    \}/,
  `function claimWinnings() external nonReentrant {\n${claimCode}\n    }`
);

fs.writeFileSync('contracts/BettingMarket.sol', c);
console.log('Done! Both functions replaced.');
