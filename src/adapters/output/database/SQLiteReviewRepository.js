'use strict';
const ReviewRepository = require('../../../application/ports/ReviewRepository');
const { db, tx } = require('./sqlite-connection');

class SQLiteReviewRepository extends ReviewRepository {
  listStudentInquiries(studentId) {
    return db.prepare(`SELECT i.id, i.message, i.status, i.created_at AS createdAt, i.accepted_at AS acceptedAt,
        d.id AS dormId, d.name AS dormName,
        r.id AS reviewId, r.rating AS reviewRating, r.comment AS reviewComment,
        r.created_at AS reviewedAt
      FROM inquiries i JOIN dorms d ON d.id = i.dorm_id
      LEFT JOIN reviews r ON r.inquiry_id = i.id
      WHERE i.student_id = ? ORDER BY i.created_at DESC, i.id DESC`).all(studentId)
      .map(row => ({ ...row, canReview: Boolean(row.acceptedAt) && !row.reviewId }));
  }

  listDormReviews(dormId) {
    return db.prepare(`SELECT r.id, r.rating, r.comment, r.created_at AS createdAt, u.name AS studentName
      FROM reviews r JOIN users u ON u.id = r.student_id
      WHERE r.dorm_id = ? ORDER BY r.created_at DESC, r.id DESC`).all(dormId);
  }

  updateOwnedInquiryStatus(ownerId, inquiryId, status) {
    const row = db.prepare(`SELECT i.id FROM inquiries i JOIN dorms d ON d.id = i.dorm_id
      WHERE i.id = ? AND d.owner_id = ?`).get(inquiryId, ownerId);
    if (!row) return false;
    db.prepare(`UPDATE inquiries SET status = ?,
      accepted_at = CASE WHEN ? = 'accepted' THEN COALESCE(accepted_at, CURRENT_TIMESTAMP) ELSE accepted_at END
      WHERE id = ?`).run(status, status, row.id);
    return true;
  }

  submitForAcceptedInquiry(studentId, inquiryId, rating, comment) {
    return tx(() => {
      const inquiry = db.prepare(`SELECT i.id, i.dorm_id AS dormId FROM inquiries i
        JOIN dorms d ON d.id = i.dorm_id
        WHERE i.id = ? AND i.student_id = ? AND i.accepted_at IS NOT NULL`).get(inquiryId, studentId);
      if (!inquiry) {
        const error = new Error('A review is available only after the dorm owner accepts your inquiry.'); error.status = 403; throw error;
      }
      if (db.prepare('SELECT 1 FROM reviews WHERE inquiry_id = ?').get(inquiryId)) {
        const error = new Error('You have already reviewed this accepted inquiry.'); error.status = 409; throw error;
      }
      const result = db.prepare(`INSERT INTO reviews (dorm_id, student_id, inquiry_id, rating, comment)
        VALUES (?, ?, ?, ?, ?)`).run(inquiry.dormId, studentId, inquiryId, rating, comment);
      const average = db.prepare('SELECT AVG(rating) AS rating FROM reviews WHERE dorm_id = ?').get(inquiry.dormId).rating;
      db.prepare('UPDATE dorms SET rating = ? WHERE id = ?').run(average, inquiry.dormId);
      return { id: Number(result.lastInsertRowid), dormId: inquiry.dormId, rating, comment };
    });
  }
}
module.exports = SQLiteReviewRepository;
