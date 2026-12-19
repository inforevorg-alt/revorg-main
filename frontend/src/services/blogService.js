import { apiFetch } from './apiClient';

export const blogService = {
  // Public
  async getPublicBlogs() {
    try {
      const res = await apiFetch('/blogs');
      return res?.data || [];
    } catch (err) {
      console.warn('[blogService] Falling back to local storage or empty blogs:', err.message);
      return this.getLocalBlogs();
    }
  },

  async getBlogBySlug(slug) {
    try {
      const res = await apiFetch(`/blogs/slug/${slug}`);
      return res?.data || null;
    } catch (err) {
      console.warn('[blogService] Fetch by slug error:', err.message);
      const all = this.getLocalBlogs();
      return all.find((b) => b.slug === slug) || null;
    }
  },

  // Admin
  async getAllBlogsAdmin() {
    try {
      const res = await apiFetch('/blogs/admin/all');
      return res?.data || [];
    } catch (err) {
      console.warn('[blogService] Admin fetch error:', err.message);
      return this.getLocalBlogs();
    }
  },

  async createBlog(data) {
    try {
      const res = await apiFetch('/blogs', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      return res?.data;
    } catch (err) {
      // Offline fallback
      const current = this.getLocalBlogs();
      const fallback = {
        _id: `blog-${Date.now()}`,
        slug: data.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w\-]+/g, ''),
        createdAt: new Date().toISOString(),
        ...data,
      };
      const updated = [fallback, ...current];
      this.saveLocalBlogs(updated);
      return fallback;
    }
  },

  async updateBlog(id, data) {
    try {
      const res = await apiFetch(`/blogs/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      });
      return res?.data;
    } catch (err) {
      const current = this.getLocalBlogs();
      const idx = current.findIndex((b) => b._id === id || b.slug === id);
      if (idx !== -1) {
        current[idx] = { ...current[idx], ...data, updatedAt: new Date().toISOString() };
        this.saveLocalBlogs(current);
        return current[idx];
      }
      throw err;
    }
  },

  async deleteBlog(id) {
    try {
      await apiFetch(`/blogs/${id}`, {
        method: 'DELETE',
      });
      return true;
    } catch (err) {
      const current = this.getLocalBlogs();
      const updated = current.filter((b) => b._id !== id && b.slug !== id);
      this.saveLocalBlogs(updated);
      return true;
    }
  },

  // Local storage helpers
  getLocalBlogs() {
    if (typeof window === 'undefined') return [];
    try {
      const stored = localStorage.getItem('revorg_blogs');
      if (stored) return JSON.parse(stored);
    } catch {}
    return [];
  },

  saveLocalBlogs(list) {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('revorg_blogs', JSON.stringify(list));
    } catch {}
  },
};
