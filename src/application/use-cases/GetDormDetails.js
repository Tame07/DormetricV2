'use strict';
class GetDormDetails {
  constructor(dormRepository) { this.dormRepository = dormRepository; }
  execute(id) {
    const row = this.dormRepository.getDormRow(id);
    if (!row || !row.is_published) return null;
    return this.dormRepository.toDorm ? this.dormRepository.toDorm(row) : null;
  }
}
module.exports = GetDormDetails;
