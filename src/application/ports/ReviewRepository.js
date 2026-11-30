'use strict';
/** Output port for student inquiry/review persistence. */
class ReviewRepository {
  listStudentInquiries(_studentId) { throw new Error('listStudentInquiries() must be implemented'); }
  listDormReviews(_dormId) { throw new Error('listDormReviews() must be implemented'); }
  updateOwnedInquiryStatus(_ownerId, _inquiryId, _status) { throw new Error('updateOwnedInquiryStatus() must be implemented'); }
  submitForAcceptedInquiry(_studentId, _inquiryId, _rating, _comment) { throw new Error('submitForAcceptedInquiry() must be implemented'); }
}
module.exports = ReviewRepository;
