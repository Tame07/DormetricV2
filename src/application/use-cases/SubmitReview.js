'use strict';
class SubmitReview {
  constructor(repository) { this.repository = repository; }
  execute(studentId, inquiryId, rating, comment) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      const error = new Error('Please choose a rating from 1 to 5 stars.'); error.status = 400; throw error;
    }
    if (typeof comment !== 'string' || comment.trim().length < 5 || comment.trim().length > 1000) {
      const error = new Error('Review must be 5-1,000 characters.'); error.status = 400; throw error;
    }
    return this.repository.submitForAcceptedInquiry(studentId, inquiryId, rating, comment.trim());
  }
}
module.exports = SubmitReview;
