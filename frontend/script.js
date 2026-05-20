const API = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const u = localStorage.getItem('user');
  return u ? JSON.parse(u) : null;
}

function isAuth() {
  return !!getToken();
}

async function api(path, opts = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...opts.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...opts, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

function truncate(t, n) {
  return t.length > n ? t.slice(0, n) + '...' : t;
}

// ─── Navbar ──────────────────────────────────────────

function updateNav() {
  const user = getUser();
  const loginLinks = document.querySelectorAll('#navLogin');
  const regLinks = document.querySelectorAll('#navRegister');
  const dashLinks = document.querySelectorAll('#navDashboard');
  const logoutLinks = document.querySelectorAll('#navLogout, #navLogout2');

  if (user) {
    loginLinks.forEach(e => e.style.display = 'none');
    regLinks.forEach(e => e.style.display = 'none');
    dashLinks.forEach(e => e.style.display = 'inline-block');
    logoutLinks.forEach(e => e.style.display = 'inline-block');
    logoutLinks.forEach(e => {
      e.onclick = (ev) => {
        ev.preventDefault();
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'index.html';
      };
    });
  } else {
    loginLinks.forEach(e => e.style.display = 'inline-block');
    regLinks.forEach(e => e.style.display = 'inline-block');
    dashLinks.forEach(e => e.style.display = 'none');
    logoutLinks.forEach(e => e.style.display = 'none');
  }
}

document.addEventListener('DOMContentLoaded', updateNav);

// ─── Home Page (index.html) ─────────────────────────

function renderPostCard(post) {
  const card = document.createElement('div');
  card.className = 'post-card';
  card.onclick = () => window.location.href = `post.html?id=${post.id}`;
  card.innerHTML = `
    <h3>${post.title}</h3>
    <div class="post-meta">
      <span class="author">@${post.username}</span>
      <span>${formatDate(post.created_at)}</span>
    </div>
    <div class="post-excerpt">${truncate(post.content, 200)}</div>
    <div class="post-stats">
      <span>💬 ${post.comment_count || 0} comments</span>
    </div>
  `;
  return card;
}

async function loadPosts(page = 1) {
  const container = document.getElementById('postsContainer');
  const pagination = document.getElementById('pagination');
  if (!container) return;

  container.innerHTML = '<div class="loading">Loading posts...</div>';

  try {
    const data = await api(`/posts?page=${page}&limit=9`);
    container.innerHTML = '';

    if (data.posts.length === 0) {
      container.innerHTML = '<div class="empty-state"><p>No posts yet. Be the first to write!</p></div>';
      pagination.innerHTML = '';
      return;
    }

    data.posts.forEach(p => container.appendChild(renderPostCard(p)));

    pagination.innerHTML = '';
    for (let i = 1; i <= data.totalPages; i++) {
      const btn = document.createElement('button');
      btn.className = `page-btn${i === data.page ? ' active' : ''}`;
      btn.textContent = i;
      btn.onclick = () => loadPosts(i);
      pagination.appendChild(btn);
    }
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>Failed to load posts: ${err.message}</p></div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('postsContainer')) loadPosts();
});

// ─── Auth Pages ─────────────────────────────────────

if (document.getElementById('loginForm')) {
  document.getElementById('loginForm').onsubmit = async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('loginError');
    errorEl.textContent = '';

    try {
      const data = await api('/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = 'dashboard.html';
    } catch (err) {
      errorEl.textContent = err.message;
    }
  };
}

if (document.getElementById('registerForm')) {
  document.getElementById('registerForm').onsubmit = async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const errorEl = document.getElementById('registerError');
    errorEl.textContent = '';

    try {
      const data = await api('/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, password })
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = 'dashboard.html';
    } catch (err) {
      errorEl.textContent = err.message;
    }
  };
}

// ─── Dashboard ──────────────────────────────────────

if (document.getElementById('myPostsContainer')) {
  if (!isAuth()) {
    window.location.href = 'login.html';
  }

  const user = getUser();
  const greeting = document.getElementById('userGreeting');
  if (greeting && user) greeting.textContent = `Welcome back, ${user.username}!`;

  // Toggle new post form
  const newPostBtn = document.getElementById('newPostBtn');
  const newPostForm = document.getElementById('newPostForm');
  const cancelPostBtn = document.getElementById('cancelPostBtn');

  if (newPostBtn) {
    newPostBtn.onclick = () => {
      newPostForm.style.display = newPostForm.style.display === 'none' ? 'block' : 'none';
    };
  }
  if (cancelPostBtn) {
    cancelPostBtn.onclick = () => {
      newPostForm.style.display = 'none';
      document.getElementById('postForm').reset();
    };
  }

  // Create post
  document.getElementById('postForm').onsubmit = async (e) => {
    e.preventDefault();
    const title = document.getElementById('postTitle').value;
    const content = document.getElementById('postContent').value;
    const image = document.getElementById('postImage').value;

    try {
      await api('/posts', {
        method: 'POST',
        body: JSON.stringify({ title, content, image })
      });
      document.getElementById('postForm').reset();
      newPostForm.style.display = 'none';
      loadMyPosts();
    } catch (err) {
      alert('Failed to create post: ' + err.message);
    }
  };

  async function loadMyPosts() {
    const container = document.getElementById('myPostsContainer');
    container.innerHTML = '<div class="loading">Loading your posts...</div>';

    try {
      const user = getUser();
      const posts = await api(`/posts/user/${user.id}`);
      container.innerHTML = '';

      if (posts.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>You haven\'t written any posts yet.</p></div>';
        return;
      }

      posts.forEach(post => {
        const card = document.createElement('div');
        card.className = 'post-card';
        card.innerHTML = `
          <h3>${post.title}</h3>
          <div class="post-meta">
            <span>${formatDate(post.created_at)}</span>
            <span>💬 ${post.comment_count || 0}</span>
          </div>
          <div class="post-excerpt">${truncate(post.content, 150)}</div>
          <div class="post-actions" style="border:none;padding:0;margin-top:1rem;">
            <button class="btn btn-primary btn-sm edit-post-btn" data-id="${post.id}">Edit</button>
            <button class="btn btn-danger btn-sm delete-post-btn" data-id="${post.id}">Delete</button>
          </div>
        `;

        card.querySelector('.edit-post-btn').onclick = (e) => {
          e.stopPropagation();
          editPost(post);
        };
        card.querySelector('.delete-post-btn').onclick = (e) => {
          e.stopPropagation();
          deletePost(post.id);
        };
        card.onclick = () => window.location.href = `post.html?id=${post.id}`;

        container.appendChild(card);
      });
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><p>Failed to load posts: ${err.message}</p></div>`;
    }
  }

  function editPost(post) {
    newPostForm.style.display = 'block';
    document.getElementById('postTitle').value = post.title;
    document.getElementById('postContent').value = post.content;
    document.getElementById('postImage').value = post.image || '';

    const form = document.getElementById('postForm');
    form.onsubmit = async (e) => {
      e.preventDefault();
      const title = document.getElementById('postTitle').value;
      const content = document.getElementById('postContent').value;
      const image = document.getElementById('postImage').value;

      try {
        await api(`/posts/${post.id}`, {
          method: 'PUT',
          body: JSON.stringify({ title, content, image })
        });
        form.reset();
        newPostForm.style.display = 'none';
        form.onsubmit = null;
        document.getElementById('newPostBtn').onclick = () => {
          newPostForm.style.display = newPostForm.style.display === 'none' ? 'block' : 'none';
        };
        loadMyPosts();
      } catch (err) {
        alert('Failed to update post: ' + err.message);
      }
    };
  }

  async function deletePost(id) {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      await api(`/posts/${id}`, { method: 'DELETE' });
      loadMyPosts();
    } catch (err) {
      alert('Failed to delete post: ' + err.message);
    }
  }

  loadMyPosts();
}

// ─── Post Page (post.html) ─────────────────────────

if (document.getElementById('postContainer')) {
  const params = new URLSearchParams(window.location.search);
  const postId = params.get('id');

  if (!postId) {
    document.getElementById('postContainer').innerHTML = '<div class="empty-state"><p>Post not found.</p></div>';
  } else {
    loadPost(postId);
    loadComments(postId);
  }

  async function loadPost(id) {
    const container = document.getElementById('postContainer');
    container.innerHTML = '<div class="loading">Loading post...</div>';

    try {
      const post = await api(`/posts/${id}`);
      const user = getUser();

      container.innerHTML = `
        <article class="post-full">
          <h1>${post.title}</h1>
          <div class="post-meta">
            <span class="author">@${post.username}</span>
            <span>${formatDate(post.created_at)}</span>
            ${post.updated_at !== post.created_at ? `<span>Updated ${formatDate(post.updated_at)}</span>` : ''}
            <span>💬 ${post.comment_count || 0} comments</span>
          </div>
          ${post.image ? `<img src="${post.image}" alt="${post.title}" style="max-width:100%;border-radius:12px;margin-bottom:1.5rem;">` : ''}
          <div class="post-content">${post.content.replace(/\n/g, '<br>')}</div>
          ${user && (user.id === post.user_id) ? `
            <div class="post-actions">
              <button class="btn btn-primary btn-sm" id="editPostBtn">Edit</button>
              <button class="btn btn-danger btn-sm" id="deletePostBtn">Delete</button>
            </div>
          ` : ''}
        </article>
      `;

      if (user && user.id === post.user_id) {
        document.getElementById('editPostBtn').onclick = () => enableInlineEdit(post);
        document.getElementById('deletePostBtn').onclick = async () => {
          if (!confirm('Delete this post forever?')) return;
          try {
            await api(`/posts/${id}`, { method: 'DELETE' });
            window.location.href = 'dashboard.html';
          } catch (err) {
            alert('Delete failed: ' + err.message);
          }
        };
      }
    } catch (err) {
      container.innerHTML = `<div class="empty-state"><p>Failed to load post: ${err.message}</p></div>`;
    }
  }

  function enableInlineEdit(post) {
    const container = document.getElementById('postContainer');
    container.innerHTML = `
      <div class="post-full">
        <div class="form-group">
          <label>Title</label>
          <input class="edit-title-input" id="editTitle" value="${post.title}">
        </div>
        <div class="form-group">
          <label>Content</label>
          <textarea class="edit-content-textarea" id="editContent" rows="12">${post.content}</textarea>
        </div>
        <div class="form-group">
          <label>Image URL</label>
          <input class="edit-title-input" id="editImage" value="${post.image || ''}">
        </div>
        <div class="form-actions">
          <button class="btn btn-primary" id="saveEditBtn">Save Changes</button>
          <button class="btn btn-secondary" id="cancelEditBtn">Cancel</button>
        </div>
      </div>
    `;

    document.getElementById('saveEditBtn').onclick = async () => {
      const title = document.getElementById('editTitle').value;
      const content = document.getElementById('editContent').value;
      const image = document.getElementById('editImage').value;
      try {
        await api(`/posts/${post.id}`, {
          method: 'PUT',
          body: JSON.stringify({ title, content, image })
        });
        loadPost(post.id);
        loadComments(post.id);
      } catch (err) {
        alert('Update failed: ' + err.message);
      }
    };

    document.getElementById('cancelEditBtn').onclick = () => {
      loadPost(post.id);
      loadComments(post.id);
    };
  }

  async function loadComments(postId) {
    const section = document.getElementById('commentsSection');
    const container = document.getElementById('commentsContainer');
    const formContainer = document.getElementById('commentFormContainer');
    const loginPrompt = document.getElementById('commentLoginPrompt');

    if (!container) return;
    section.style.display = 'block';
    container.innerHTML = '<div class="loading">Loading comments...</div>';

    try {
      const comments = await api(`/posts/${postId}/comments`);
      container.innerHTML = '';

      if (comments.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#a0aec0;padding:1.5rem;">No comments yet. Be the first to share your thoughts!</p>';
      } else {
        comments.forEach(c => {
          const div = document.createElement('div');
          div.className = 'comment';
          const user = getUser();
          const canDelete = user && user.id === c.user_id;
          div.innerHTML = `
            <div class="comment-header">
              <span class="comment-author">@${c.username}</span>
              <span>
                <span class="comment-date">${formatDate(c.created_at)}</span>
                ${canDelete ? `<button class="delete-comment-btn" data-id="${c.id}">Delete</button>` : ''}
              </span>
            </div>
            <div class="comment-content">${c.content}</div>
          `;
          if (canDelete) {
            div.querySelector('.delete-comment-btn').onclick = async () => {
              if (!confirm('Delete this comment?')) return;
              try {
                await api(`/comments/${c.id}`, { method: 'DELETE' });
                loadComments(postId);
              } catch (err) {
                alert('Delete failed: ' + err.message);
              }
            };
          }
          container.appendChild(div);
        });
      }

      if (isAuth()) {
        formContainer.style.display = 'block';
        loginPrompt.style.display = 'none';
      } else {
        formContainer.style.display = 'none';
        loginPrompt.style.display = 'block';
      }
    } catch (err) {
      container.innerHTML = `<p style="text-align:center;color:#e53e3e;">Failed to load comments.</p>`;
    }
  }

  if (document.getElementById('commentForm')) {
    document.getElementById('commentForm').onsubmit = async (e) => {
      e.preventDefault();
      const content = document.getElementById('commentContent').value;
      const btn = e.target.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Posting...';

      try {
        await api(`/posts/${postId}/comments`, {
          method: 'POST',
          body: JSON.stringify({ content })
        });
        document.getElementById('commentContent').value = '';
        loadComments(postId);
        loadPost(postId);
      } catch (err) {
        alert('Failed to post comment: ' + err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Post Comment';
      }
    };
  }
}
