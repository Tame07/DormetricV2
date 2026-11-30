'use strict';
class GetPublishedDorms {
  constructor(dormRepository) { this.dormRepository = dormRepository; }
  execute() { return this.dormRepository.getPublishedDorms(); }
}
module.exports = GetPublishedDorms;
