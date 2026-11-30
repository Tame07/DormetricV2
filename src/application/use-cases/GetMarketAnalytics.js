'use strict';
class GetMarketAnalytics {
  constructor(dormRepository) { this.dormRepository = dormRepository; }
  execute() { return this.dormRepository.marketAnalytics(); }
}
module.exports = GetMarketAnalytics;
