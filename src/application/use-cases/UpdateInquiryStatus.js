'use strict';
class UpdateInquiryStatus {
  constructor(repository) { this.repository = repository; }
  execute(ownerId, inquiryId, status) {
    return this.repository.updateOwnedInquiryStatus(ownerId, inquiryId, status);
  }
}
module.exports = UpdateInquiryStatus;
