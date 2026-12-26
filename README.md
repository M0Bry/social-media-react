# Route Posts — Social Posts App

A LinkedIn-style social app built on the **Route Academy Posts API** (`https://route-posts.routemisr.com`).

**React 19 + Vite + Tailwind CSS 4 + React Router 7 + Axios**

---

## تشغيل المشروع

```bash
cd posts-app
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # production build في فولدر dist
npm run preview  # معاينة الـ build
```

### حساب جاهز للتجربة

| Email | Password |
| --- | --- |
| `demo.route@example.com` | `Route@2026` |

أو اعمل حساب جديد من صفحة **Sign up** (الباسورد لازم ٨ حروف على الأقل + حرف كبير + حرف صغير + رقم + رمز زي `@`).

---

## المطلوب في التاسك ← اتحقق إزاي

| # | Requirement | Where | API |
| --- | --- | --- | --- |
| 1 | **Sign-up page** | `src/pages/Signup.jsx` | `POST /users/signup` |
| 2 | **Login page** | `src/pages/Login.jsx` | `POST /users/signin` |
| 3 | **Home page with all posts** | `src/pages/Home.jsx` | `GET /posts?page=&limit=` |
| 4 | **Post details + all comments** | `src/pages/PostDetails.jsx` + `CommentSection.jsx` | `GET /posts/:postId` · `GET /posts/:postId/comments` |
| 5 | **Profile page** | `src/pages/Profile.jsx` | `GET /users/profile-data` · `GET /posts/feed?only=me` |
| 6 | **Create / Update / Delete post** | `PostForm.jsx` + `PostCard.jsx` | `POST` · `PUT` · `DELETE /posts/:postId` |
| 7 | **Create / Update / Delete comment** | `CommentSection.jsx` + `CommentItem.jsx` | `POST` · `PUT` · `DELETE /posts/:postId/comments/:commentId` |
| 8 | **Change user password** | `src/pages/ChangePassword.jsx` | `PATCH /users/change-password` |

## كل الـ API مغطّى كمان

| Feature | Where | API |
| --- | --- | --- |
| Like / unlike + مين عمل لايك | `PostCard.jsx` · `LikesDialog.jsx` | `PUT /posts/:id/like` · `GET /posts/:id/likes` |
| Bookmark + تبويب Saved | `PostCard.jsx` · `Profile.jsx` | `PUT /posts/:id/bookmark` |
| Repost (share) مع تعليق اختياري | `ShareDialog.jsx` + nested card | `POST /posts/:id/share` |
| Like على الكومنتات | `CommentItem.jsx` | `PUT .../comments/:commentId/like` |
| Replies + عرضها بالتدريج | `Replies.jsx` | `GET/POST .../comments/:commentId/replies` |
| Notifications + عدّاد غير المقروء | `pages/Notifications.jsx` · `Navbar.jsx` | `GET /notifications` · `unread-count` · `:id/read` · `read-all` |
| تغيير صورة البروفايل | `Profile.jsx` (زرار الكاميرا) | `PUT /users/upload-photo` |
| اقتراحات "People you may know" | `SuggestionsCard.jsx` | `GET /users/suggestions` |

تفاصيل الـ contract والتحقق endpoint-by-endpoint في [`API-COMPATIBILITY.md`](./API-COMPATIBILITY.md).

Features إضافية صغيرة: pagination للكل، حماية الراوتس + logout تلقائي على 401، toasts، confirm dialogs، loading / error / empty states، وبروفايل لأي عضو من `/user/:id`.

---

## Project structure

```
posts-app/
├── index.html
├── vite.config.js           # Vite + Tailwind + dev proxy → Route API
├── API-COMPATIBILITY.md
└── src/
    ├── main.jsx             # Router + AuthProvider + ToastProvider
    ├── App.jsx              # Route table (public / protected)
    ├── index.css            # Tailwind theme + .card/.btn/.field
    ├── api/
    │   ├── client.js        # axios instance, token, error normalisation
    │   └── index.js         # usersApi / postsApi / commentsApi / notificationsApi
    ├── context/
    │   ├── AuthContext.jsx  # session, login, signup, logout, refreshUser
    │   └── ToastContext.jsx
    ├── components/
    │   ├── Layout.jsx · Navbar.jsx (bell + badge) · ProtectedRoute.jsx
    │   ├── PostForm.jsx · PostCard.jsx (like · comment · repost · bookmark)
    │   ├── CommentSection.jsx · CommentItem.jsx · Replies.jsx
    │   ├── LikesDialog.jsx · ShareDialog.jsx · Modal.jsx · ConfirmDialog.jsx
    │   ├── SuggestionsCard.jsx · AuthShell.jsx · PasswordField.jsx
    │   └── Avatar.jsx · Spinner.jsx · Icons.jsx
    ├── pages/
    │   ├── Login.jsx · Signup.jsx
    │   ├── Home.jsx · PostDetails.jsx · Profile.jsx
    │   ├── ChangePassword.jsx · Notifications.jsx · NotFound.jsx
    └── utils/format.js      # timeAgo, formatDate, initials, password rule
```

---

## How the API is wired

- كل الـ requests بتعدي على `src/api/client.js`:
  - بيضيف `Authorization: Bearer <token>` أوتوماتيك من `localStorage`.
  - بيفك غلاف الـ API `{ success, message, data, meta }` وبيرجع `data`.
  - أي `401` بيشيل التوكن ويطلّق event → رجوع لصفحة الـ login.
- في التطوير الـ requests بتروح على `/route-api` والـ **Vite dev server** بيعمل proxy للـ API الحقيقي، فمفيش CORS ولا مشاكل في الـ preview.
- في الـ production: إما تنشر على نفس الـ domain، أو تحدد المتغير:

```bash
# .env
VITE_API_BASE_URL=https://route-posts.routemisr.com
```

- الباسورد لازم يطابق ريجيكس الـ API:
  `/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/`

---

## Tested flows

E2E بـ Playwright على الـ dev server، وتقارير حقيقية:

**`qa/e2e.mjs` — 15/16** (الفشل الوحيد = الـ 400 المتعمد من باسورد غلط):
signup → home → create post → edit post → details → create/edit/delete comment → profile → change password → logout → login (error + success) → delete post → protected-route redirect.

**`qa/e2e-features.mjs` — 19/19**:
like (وبيفضل محفوظ بعد reload) → likes dialog → bookmark → تبويب Saved → repost → comment → like comment → reply → edit reply → delete reply → unread badge → notifications list (بين حسابين) → mark all as read → صورة بروفايل → suggestions.

**`qa/verify/api-coverage.mjs` — 31/31 endpoints** على الـ API الحقيقي.

```bash
cd qa && node e2e.mjs && node e2e-features.mjs
cd qa/verify && node api-coverage.mjs
```

## Known API limitations
- مفيش endpoint للمتابعة (follow/unfollow) — `POST /users/:id/follow` بيرجع 404، فالاقتراحات بتفتح البروفايل بس.
- مفيش endpoint لتعديل بيانات البروفايل غير الصورة.
- `PUT /users/upload-photo` بيعمل بوست تلقائي "updated profile picture." في الفيد (سلوك الـ API نفسه).
