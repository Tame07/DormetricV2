'use strict';
class ListDormReviews {
  constructor(repository) { this.repository = repository; }
  execute(dormId) { return this.repository.listDormReviews(dormId); }
}
module.exports = ListDormReviews;
