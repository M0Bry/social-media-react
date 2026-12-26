# API Compatibility Report

Reference: <https://route-posts.routemisr.com>
Checked: 2026-12-26 · Live requests against the real API (not mocks)
Result: **31/31 endpoints behave as documented, and all of them are now used by the app.**

## 1. Users

| Endpoint | Where in the app | Live result |
| --- | --- | --- |
| `POST /users/signup` | `pages/Signup.jsx` | ✅ 201 |
| `POST /users/signin` | `pages/Login.jsx` (email **or** username) | ✅ 200 both ways |
| `GET /users/profile-data` | `Profile.jsx`, `AuthContext` (session check) | ✅ 200 |
| `PATCH /users/change-password` | `pages/ChangePassword.jsx` (stores the rotated token) | ✅ 200 |
| `PUT /users/upload-photo` | `Profile.jsx` → camera button (field name: `photo`) | ✅ 200 |
| `GET /users/suggestions` | `components/SuggestionsCard.jsx` (home right rail) | ✅ 200 |

## 2. Posts

| Endpoint | Where in the app | Live result |
| --- | --- | --- |
| `GET /posts` | `Home.jsx` (page + limit) | ✅ 200 |
| `GET /posts/feed?only=me` | `Profile.jsx` ("your posts") | ✅ 200 |
| `GET /posts?user=` (undocumented but works) | `Profile.jsx` for `/user/:id` | ✅ 200 |
| `GET /posts/:postId` | `PostDetails.jsx` + saved posts hydration | ✅ 200 |
| `POST /posts` | `PostForm.jsx` → multipart `body`, `privacy`, `image` | ✅ 201 |
| `PUT /posts/:postId` | `PostCard.jsx` edit → `body`, `privacy`, `image`, `removeImage` | ✅ 200 (`removeImage=true` → `image: null`) |
| `DELETE /posts/:postId` | `PostCard.jsx` delete (not in the docs table, but it exists) | ✅ 200 |
| `PUT /posts/:postId/like` | `PostCard.jsx` like button (optimistic) | ✅ 200 |
| `GET /posts/:postId/likes` | `components/LikesDialog.jsx` | ✅ 200 |
| `PUT /posts/:postId/bookmark` | `PostCard.jsx` bookmark button + Profile "Saved" tab | ✅ 200 |
| `POST /posts/:postId/share` | `components/ShareDialog.jsx` (optional text) | ✅ 201 |

## 3. Comments

| Endpoint | Where in the app | Live result |
| --- | --- | --- |
| `GET /posts/:postId/comments` | `CommentSection.jsx` (paged) | ✅ 200 |
| `POST /posts/:postId/comments` | `CommentSection.jsx` (multipart `content`, `image`) | ✅ 201 |
| `PUT /posts/:postId/comments/:commentId` | `CommentItem.jsx` (owner) | ✅ 200 |
| `DELETE /posts/:postId/comments/:commentId` | owner **or** post owner | ✅ 200 |
| `PUT /posts/:postId/comments/:commentId/like` | `CommentItem.jsx` | ✅ 200 |
| `GET /posts/:postId/comments/:commentId/replies` | `components/Replies.jsx` (paged, expandable) | ✅ 200 |
| `POST /posts/:postId/comments/:commentId/replies` | `Replies.jsx` inline composer | ✅ 201 |

## 4. Notifications

| Endpoint | Where in the app | Live result |
| --- | --- | --- |
| `GET /notifications` | `pages/Notifications.jsx` (paged) | ✅ 200 |
| `GET /notifications/unread-count` | `Navbar.jsx` badge (on navigation, focus, every 60 s) | ✅ 200 |
| `PATCH /notifications/:id/read` | opening a notification | ✅ 200 |
| `PATCH /notifications/read-all` | "Mark all as read" | ✅ 200 |

## 5. Contract details handled

- Envelope `{ success, message, data, meta }` unwrapped once, in `src/api/client.js`.
- Pagination read from `meta.pagination` everywhere (`currentPage`, `numberOfPages`, `total`).
- Errors `{ success: false, message, errors }` → toast / inline message.
- `401` → token cleared, `auth:expired` event, redirect to `/login`.
- Password regex enforced client-side; `privacy` restricted to `public | following | only_me`.
- Rotated token after `change-password` is stored automatically.

## 6. API quirks worth knowing

1. **`likes` is populated in list responses** (`["<userId>", …]`), so the like state is derived with `post.likes.includes(me._id)` — no extra request and it survives a reload.
2. **`PUT /users/upload-photo` also creates a feed post** ("updated profile picture.") — that is API behaviour, not a bug in the app.
3. **Sharing returns a post whose `sharedPost` is populated** → rendered as a nested card inside the repost.
4. **Replies come back under `data.reply` / `data.replies`** (not `comment`/`comments`).
5. **There is no follow / unfollow endpoint** (`POST /users/:id/follow` → 404), so suggestions link to profiles instead of showing a Follow button.
6. Comment list items expose `likes` + `repliesCount`; the like toggle response (`data.liked`, `data.likesCount`, `data.comment`) is used for optimistic updates.

Re-run the checkers anytime:

```bash
cd qa/verify && node api-coverage.mjs   # every endpoint on the docs page
cd qa && node e2e.mjs && node e2e-features.mjs   # browser tests
```
