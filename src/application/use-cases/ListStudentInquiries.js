'use strict';
class ListStudentInquiries {
  constructor(repository) { this.repository = repository; }
  execute(studentId) { return this.repository.listStudentInquiries(studentId); }
}
module.exports = ListStudentInquiries;
