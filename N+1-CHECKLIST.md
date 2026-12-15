# N+1 query checklist

Work on one method at a time. Before each code change, show the proposed code and wait for explicit approval.
Update this checklist after completing each step.

- [x] **1. Review the comment-like schema**
  Check how comments and likes relate and confirm the response fields to preserve: `likeCount` and `isLiked`.

- [x] **2. Fix `listComments()`**
  Fetch like information for the returned comments together, removing `getCommentLikeState()` from the loop. Preserve pagination, authors, reply counts, and total count.

- [x] **3. Verify `listComments()`**
  Check empty results, comments without likes, and comments liked by the viewer. Confirm that query count does not grow per comment.
  TypeScript compatibility passed with `tsc --noEmit`. User reported completing runtime behavior and query-count verification; results were not independently inspected.

- [x] **4. Fix `listReplies()`**
  Apply the same approach while preserving its existing response.

- [x] **4a. Add backend pagination to `listReplies()`**
  Controller validates `page` and `limit` using the existing query schema (default page 1, default limit 20, maximum limit 50). Service calculates the offset. Repository fetches one page and counts all direct replies. Response includes `page`, `limit`, and the full `totalCount`.
  TypeScript compatibility passed with `tsc --noEmit` after all three backend changes. Frontend pagination support is outside this change.

- [ ] **5. Verify `listReplies()`**
  Check reply data and confirm that additional replies do not trigger individual like queries.
  Verify pagination defaults, invalid inputs, page ordering, empty and out-of-range pages, and total count across pages.
  TypeScript compatibility passed with `tsc --noEmit`. User reported testing with 100 replies successfully. Specific edge-case results and SQL query counts were not provided; query-count verification remains pending.

- [x] **6. Review hashtag writes separately**
  In `createPost()` and `updatePost()`, propose batching hashtag creation, lookup, and post associations. These are related query-in-loop inefficiencies.
  Reviewed both loops and schema constraints. Proposed bulk hashtag creation with duplicate skipping, one lookup for hashtag IDs, and bulk post associations within the existing transaction.

- [ ] **7. Fix and verify hashtag writes, one method at a time**
  Preserve duplicate handling, existing hashtags, post associations, and transaction behavior.

- [x] **7a. Apply approved hashtag batching to `createPost()`**
  Replaced the per-hashtag loop with bulk creation, ID lookup, and bulk association creation inside the existing transaction. Empty hashtag lists skip these operations. TypeScript compatibility passed with `tsc --noEmit`.

- [ ] **7b. Verify `createPost()` hashtag batching**
  Check empty, duplicate, existing, new, and mixed hashtags; correct post associations; transaction rollback; and actual SQL query counts.
  User reported successful manual testing after receiving the create-post curl example. Full edge-case coverage, rollback behavior, and SQL query counts have not been confirmed.

- [x] **7c. Apply approved hashtag batching to `updatePost()`**
  Preserved deletion of the post's old hashtag associations, then replaced the per-hashtag loop with bulk creation, ID lookup, and bulk association creation inside the existing transaction. Empty hashtag lists remove all associations for the post. TypeScript compatibility passed with `tsc --noEmit`.

- [ ] **7d. Verify `updatePost()` hashtag batching**
  Check replacement of old associations, empty lists, duplicate names, existing and new hashtags, transaction rollback, and SQL query counts.

Next step: verify `updatePost()` hashtag batching. Remaining runtime and query-count checks above are still outstanding.
