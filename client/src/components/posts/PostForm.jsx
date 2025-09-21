import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../utils/api';
import toast from 'react-hot-toast';

export default function PostForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    imageURL: ''
  });

  useEffect(() => {
    if (id) {
      const fetchPost = async () => {
        try {
          const { post } = await api.getPost(id);
          setFormData({
            title: post.title,
            content: post.content,
            imageURL: post.imageURL || ''
          });
        } catch (error) {
          toast.error('Failed to fetch post');
          navigate('/');
        }
      };
      fetchPost();
    }
  }, [id, navigate]);

  const validateForm = () => {
    const errors = [];

    if (formData.title.length < 5 || formData.title.length > 120) {
      errors.push(`Title must be between 5 and 120 characters (currently ${formData.title.length})`);
    }

    if (formData.content.length < 50) {
      errors.push(`Content must be at least 50 characters (currently ${formData.content.length})`);
    }

    if (formData.imageURL && !isValidUrl(formData.imageURL)) {
      errors.push('Please enter a valid image URL');
    }

    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
      return false;
    }

    return true;
  };

  const getCharacterCount = (text) => {
    return text.length;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      if (id) {
        const response = await api.updatePost(id, formData, token);
        if (response.message === 'Not authorized') {
          toast.error('You can only edit your own posts');
          navigate('/');
          return;
        }
        toast.success('Post updated successfully');
      } else {
        await api.createPost(formData, token);
        toast.success('Post created successfully');
      }
      navigate('/');
    } catch (error) {
      console.error('Submit error:', error);
      if (error.response?.status === 403) {
        toast.error('You can only edit your own posts');
        navigate('/');
      } else if (error.response?.data?.details) {
        // Show specific validation errors
        const details = error.response.data.details;
        Object.values(details).forEach(message => {
          if (message) toast.error(message);
        });
      } else {
        toast.error(id ? 'Failed to update post' : 'Failed to create post');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">
        {id ? 'Edit Post' : 'Create New Post'}
      </h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title
          </label>
          <div className="relative">
            <input
              type="text"
              required
              className="input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter post title"
            />
            <div className={`text-sm mt-1 ${
              getCharacterCount(formData.title) < 5 || getCharacterCount(formData.title) > 120
                ? 'text-red-500'
                : 'text-gray-500'
            }`}>
              {getCharacterCount(formData.title)} / 120 characters (min: 5)
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Content
          </label>
          <div className="relative">
            <textarea
              required
              className="input min-h-[200px]"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Write your post content here..."
            />
            <div className={`text-sm mt-1 ${
              getCharacterCount(formData.content) < 50
                ? 'text-red-500'
                : 'text-gray-500'
            }`}>
              {getCharacterCount(formData.content)} characters (min: 50)
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Image URL (optional)
          </label>
          <input
            type="url"
            className="input"
            value={formData.imageURL}
            onChange={(e) => setFormData({ ...formData, imageURL: e.target.value })}
            placeholder="Enter image URL"
          />
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? 'Saving...' : (id ? 'Update Post' : 'Create Post')}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}