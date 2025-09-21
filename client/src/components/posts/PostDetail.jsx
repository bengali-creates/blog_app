import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../utils/api';
import toast from 'react-hot-toast';

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) {
        setLoading(false);
        navigate('/');
        return;
      }

      try {
        const { post } = await api.getPost(id);
        if (!post) {
          throw new Error('Post not found');
        }
        console.log('Fetched post:', post); // Debug log
        setPost(post);
      } catch (error) {
        console.error('Error fetching post:', error);
        toast.error(error.response?.data?.message || 'Failed to fetch post');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id, navigate]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) {
      return;
    }

    try {
      await api.deletePost(id, token);
      toast.success('Post deleted successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to delete post');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (!post) {
    return <div className="text-center py-8">Post not found</div>;
  }

  console.log('Auth Check:', {
    userId: user?.id,
    postAuthorId: post?.authorId,
    isAuthor: user?.id?.toString() === post?.authorId?.toString()
  });

  const isAuthor = user && user.id && post.authorId && user.id.toString() === post.authorId.toString();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <article className="prose lg:prose-xl max-w-none">
        <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
        
        <div className="flex items-center justify-between mb-8 text-gray-600">
          <div>
            By{' '}
            <span className="font-medium text-gray-800">
              {post.username}
            </span>
            {' · '}
            {new Date(post.createdAt).toLocaleDateString()}
            {post.updatedAt !== post.createdAt && (
              <span className="text-sm text-gray-500">
                {' · '}(edited {new Date(post.updatedAt).toLocaleDateString()})
              </span>
            )}
          </div>
          {isAuthor ? (
            <div className="flex gap-4">
              <button
                onClick={() => navigate(`/posts/edit/${id}`)}
                className="btn btn-secondary flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                  <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                </svg>
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="btn bg-red-600 text-white hover:bg-red-700 flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                Delete
              </button>
            </div>
          ) : (
            <div className="text-sm text-gray-500 italic">
              Only the author can edit this post
            </div>
          )}
        </div>

        {post.imageURL && (
          <img
            src={post.imageURL}
            alt={post.title}
            className="w-full max-h-[500px] object-cover rounded-lg mb-8"
          />
        )}

        <div className="whitespace-pre-wrap">{post.content}</div>
      </article>
    </div>
  );
}