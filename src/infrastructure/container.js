'use strict';
/** Composition root: concrete adapters are selected here and injected into use cases. */
const { SQLiteDormReadRepository } = require('../adapters/output/database/SQLiteDormReadRepository');
const GetPublishedDorms = require('../application/use-cases/GetPublishedDorms');
const GetDormDetails = require('../application/use-cases/GetDormDetails');
const GetMarketAnalytics = require('../application/use-cases/GetMarketAnalytics');
const SQLiteReviewRepository = require('../adapters/output/database/SQLiteReviewRepository');
const ListStudentInquiries = require('../application/use-cases/ListStudentInquiries');
const ListDormReviews = require('../application/use-cases/ListDormReviews');
const SubmitReview = require('../application/use-cases/SubmitReview');
const UpdateInquiryStatus = require('../application/use-cases/UpdateInquiryStatus');
const dormReadRepository = new SQLiteDormReadRepository();
const reviewRepository = new SQLiteReviewRepository();
module.exports = {
  getPublishedDorms: new GetPublishedDorms(dormReadRepository),
  getDormDetails: new GetDormDetails(dormReadRepository),
  getMarketAnalytics: new GetMarketAnalytics(dormReadRepository),
  listStudentInquiries: new ListStudentInquiries(reviewRepository),
  listDormReviews: new ListDormReviews(reviewRepository),
  submitReview: new SubmitReview(reviewRepository),
  updateInquiryStatus: new UpdateInquiryStatus(reviewRepository)
};
