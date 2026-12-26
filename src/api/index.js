import api from './client'

/* ------------------------------- Users ------------------------------- */
export const usersApi = {
  /** POST /users/signup */
  signup: (payload) => api.post('/users/signup', payload),

  /** POST /users/signin — accepts { email | login, password } */
  signin: (payload) => api.post('/users/signin', payload),

  /** GET /users/profile-data */
  profile: () => api.get('/users/profile-data'),

  /** PATCH /users/change-password — { password, newPassword } */
  changePassword: (payload) => api.patch('/users/change-password', payload),

  /** PUT /users/upload-photo — multipart with a `photo` field */
  uploadPhoto: (formData) => api.put('/users/upload-photo', formData),

  /** GET /users/suggestions?page=&limit= */
  suggestions: (params = {}) => api.get('/users/suggestions', { params }),
}

/* ------------------------------- Posts ------------------------------- */
export const postsApi = {
  /** GET /posts?page=&limit=&user= */
  list: (params = {}) => api.get('/posts', { params }),

  /** GET /posts/feed?only=me|all|following&page=&limit= */
  feed: (params = {}) => api.get('/posts/feed', { params }),

  /** GET /posts/:postId */
  byId: (postId) => api.get(`/posts/${encodeURIComponent(postId)}`),

  /** POST /posts — multipart: body, privacy, image */
  create: (formData) => api.post('/posts', formData),

  /** PUT /posts/:postId — multipart: body, privacy, image, removeImage */
  update: (postId, formData) => api.put(`/posts/${encodeURIComponent(postId)}`, formData),

  /** DELETE /posts/:postId */
  remove: (postId) => api.delete(`/posts/${encodeURIComponent(postId)}`),

  /** PUT /posts/:postId/like — toggles like */
  toggleLike: (postId) => api.put(`/posts/${encodeURIComponent(postId)}/like`),

  /** GET /posts/:postId/likes?page=&limit= */
  likes: (postId, params = {}) =>
    api.get(`/posts/${encodeURIComponent(postId)}/likes`, { params }),

  /** PUT /posts/:postId/bookmark — toggles bookmark */
  toggleBookmark: (postId) => api.put(`/posts/${encodeURIComponent(postId)}/bookmark`),

  /** POST /posts/:postId/share — { body? } */
  share: (postId, payload = {}) => api.post(`/posts/${encodeURIComponent(postId)}/share`, payload),
}

/* ----------------------------- Comments ------------------------------ */
export const commentsApi = {
  /** GET /posts/:postId/comments?page=&limit= */
  list: (postId, params = {}) =>
    api.get(`/posts/${encodeURIComponent(postId)}/comments`, { params }),

  /** POST /posts/:postId/comments — multipart: content, image */
  create: (postId, formData) => api.post(`/posts/${encodeURIComponent(postId)}/comments`, formData),

  /** PUT /posts/:postId/comments/:commentId — { content } */
  update: (postId, commentId, payload) =>
    api.put(
      `/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`,
      payload,
    ),

  /** DELETE /posts/:postId/comments/:commentId */
  remove: (postId, commentId) =>
    api.delete(
      `/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`,
    ),

  /** PUT /posts/:postId/comments/:commentId/like — toggles like */
  toggleLike: (postId, commentId) =>
    api.put(
      `/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}/like`,
    ),

  /** GET /posts/:postId/comments/:commentId/replies?page=&limit= */
  replies: (postId, commentId, params = {}) =>
    api.get(
      `/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}/replies`,
      { params },
    ),

  /** POST /posts/:postId/comments/:commentId/replies — { content } */
  createReply: (postId, commentId, payload) =>
    api.post(
      `/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}/replies`,
      payload,
    ),
}

/* --------------------------- Notifications --------------------------- */
export const notificationsApi = {
  /** GET /notifications?page=&limit= */
  list: (params = {}) => api.get('/notifications', { params }),

  /** GET /notifications/unread-count */
  unreadCount: () => api.get('/notifications/unread-count'),

  /** PATCH /notifications/:notificationId/read */
  markRead: (notificationId) =>
    api.patch(`/notifications/${encodeURIComponent(notificationId)}/read`),

  /** PATCH /notifications/read-all */
  markAllRead: () => api.patch('/notifications/read-all'),
}
