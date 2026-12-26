# Requirements Checklist — كل متطلب واتأكد منه إزاي

Audit run: `qa/requirements-audit.mjs` → **22/22 checks passed** (browser, real API, no mocks)

| # | المتطلب | الحالة | الدليل من التست | الكود | Endpoint |
| --- | --- | --- | --- | --- | --- |
| 1 | **Sign-up page** | ✅ | كل الحقول موجودة · ٦ أخطاء validation منعت الإرسال · التسجيل نجح ودخل على الهوم | `pages/Signup.jsx` | `POST /users/signup` |
| 2 | **Login page** | ✅ | باسورد غلط → رسالة من الـ API · باسورد صح → هوم | `pages/Login.jsx` | `POST /users/signin` |
| 3 | **Home page with all posts** | ✅ | ١٠ بوستات ظهرت من الـ API + "Load more posts" · إنشاء بوست من الهوم | `pages/Home.jsx` | `GET /posts` |
| 4 | **Post details with all comments** | ✅ | نص البوست ظاهر · ٣ كومنتات ظهروا كلهم · العدّاد `Comments (2)` بعد الحذف | `pages/PostDetails.jsx` · `CommentSection.jsx` | `GET /posts/:id` · `GET /posts/:id/comments` |
| 5 | **Profile page** | ✅ | الاسم والإيميل وبوستاتي ظهروا من الـ API | `pages/Profile.jsx` | `GET /users/profile-data` · `GET /posts/feed?only=me` |
| 6 | **Post create / update / delete** | ✅ | إنشاء · تعديل ظهر على السيرفر بعد reload · حذف البوست اختفى | `PostForm.jsx` · `PostCard.jsx` | `POST` · `PUT` · `DELETE /posts/:id` |
| 7 | **Comment create / update / delete** | ✅ | إنشاء · تعديل · حذف + العدّاد اتزامن | `CommentSection.jsx` · `CommentItem.jsx` | `POST` · `PUT` · `DELETE /posts/:id/comments/:cid` |
| 8 | **Change user password** | ✅ | الباسورد اتغير + التوكن الجديد اتخزن · الباسورد القديم رفض الدخول · الجديد نجح | `pages/ChangePassword.jsx` | `PATCH /users/change-password` |

Extra: **no JavaScript runtime errors** على أي صفحة أثناء الـ audit.

---

## تفاصيل لازم تكون واضحة (مش نواقص — قواعد الـ API)

1. **الكومنتات بتتحمّل ٢٠ في المرة** مع زرار "Load more" — لأن البوست ممكن يكون فيه آلاف الكومنتات، والعدّاد بيعرض الإجمالي الحقيقي من `meta.pagination`. لو حابب تحمّلهم كلهم مرة واحدة قول وأغيّر الـ limit.
2. **تعديل الكومنت لصاحبه بس**، أما **الحذف** فمسموح لصاحب الكومنت **أو صاحب البوست** — دي قاعدة السيرفر نفسه، والـ UI بيعرض الأزرار على الأساس ده.
3. **بروفايل الصفحة الأساسية = بروفايلي** (المطلوب)، وزيادة عليها `/user/:id` بيفتح بروفايل أي عضو.
4. **الصورة في البوست اختيارية**، والخصوصية محدودة بـ `public | following | only_me` (الـ enum بتاع الـ API).
5. **الباسورد** لازم يطابق ريجيكس الـ API (٨ حروف + كابيتال + سمول + رقم + رمز) — متطبق في الفرونت قبل الإرسال.

## اللي زياده عن المطلوب (كل الـ API)

likes · likes list · bookmarks + تبويب Saved · repost · comment likes · replies · notifications + badge · صورة البروفايل · suggestions — كلهم متأكدين في `qa/e2e-features.mjs` (**19/19**) و `qa/verify/api-coverage.mjs` (**31/31 endpoints**).

## إعادة التشغيل

```bash
cd posts-app && npm run dev            # في تيرمنال
cd qa && node requirements-audit.mjs   # 22/22
cd qa && node e2e.mjs                  # 15/16 (الـ 400 المتعمد)
cd qa && node e2e-features.mjs         # 19/19
cd qa/verify && node api-coverage.mjs  # 31/31
```
