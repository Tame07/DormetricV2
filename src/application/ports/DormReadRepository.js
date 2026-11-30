'use strict';
/** Output port: application code depends on this contract, not SQLite. */
class DormReadRepository {
  getPublishedDorms() { throw new Error('getPublishedDorms() must be implemented'); }
  getDormRow(_id) { throw new Error('getDormRow() must be implemented'); }
  marketAnalytics() { throw new Error('marketAnalytics() must be implemented'); }
}
module.exports = DormReadRepository;
