# N+1 query checklist

Work on one method at a time. Before each code change, show the proposed code and wait for explicit approval.
Update this checklist after completing each step.

- [x] **1. Review the comment-like schema**
  Check how comments and likes relate and confirm the response fields to preserve: `likeCount` and `isLiked`.

- [x] **2. Fix `listComments()`**
  Fetch like information for the returned comments together, removing `getCommentLikeState()` from the loop. Preserve pagination, authors, reply counts, and total count.

- [ ] **3. Verify `listComments()`**
  Check empty results, comments without likes, and comments liked by the viewer. Confirm that query count does not grow per comment.
  TypeScript compatibility passed with `tsc --noEmit`. Runtime behavior and query-count verification remain pending.

- [ ] **4. Fix `listReplies()`**
  Apply the same approach while preserving its existing response.

- [ ] **5. Verify `listReplies()`**
  Check reply data and confirm that additional replies do not trigger individual like queries.

- [ ] **6. Review hashtag writes separately**
  In `createPost()` and `updatePost()`, propose batching hashtag creation, lookup, and post associations. These are related query-in-loop inefficiencies.

- [ ] **7. Fix and verify hashtag writes, one method at a time**
  Preserve duplicate handling, existing hashtags, post associations, and transaction behavior.

Next step: verify `listComments()` runtime behavior and query counts.
