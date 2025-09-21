const mongoose = require('mongoose');
const { Post } = require('../models');

// Get all posts with pagination and search
const getPosts = async (req, res) => {
  try {
    // Default values and type conversion
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit) || 10));
    const search = (req.query.search || '').trim();

    // Build query
    let query = {};
    if (search) {
      query = { 
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { content: { $regex: search, $options: 'i' } },
          { username: { $regex: search, $options: 'i' } }
        ]
      };
    }

    // Execute query with pagination
    const [posts, total] = await Promise.all([
      Post.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Post.countDocuments(query)
    ]);

    // Format posts
    const formattedPosts = posts.map(post => ({
      ...post,
      id: post._id.toString(),
      authorId: post.authorId.toString(),
      _id: undefined,
      __v: undefined
    }));

    // Send response
    res.json({
      posts: formattedPosts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(400).json({
      message: 'Error fetching posts',
      details: error.message
    });
  }
};

// Get single post by ID
const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ID format
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ 
        message: 'Invalid post ID',
        details: 'Post ID is required and must be a string'
      });
    }

    // Clean the ID and validate it's a valid MongoDB ObjectId
    const cleanId = id.trim();
    if (!mongoose.Types.ObjectId.isValid(cleanId)) {
      return res.status(400).json({ 
        message: 'Invalid post ID format',
        details: 'The provided ID is not in a valid format'
      });
    }

    // Fetch the post
    const post = await Post.findById(cleanId).lean();
    
    // Check if post exists
    if (!post) {
      return res.status(404).json({ 
        message: 'Post not found',
        details: 'The requested post does not exist'
      });
    }

    // Format the post data
    const formattedPost = {
      ...post,
      id: post._id.toString(),
      authorId: post.authorId.toString(),
      _id: undefined,
      __v: undefined
    };

    // Send response
    res.json({ post: formattedPost });
  } catch (error) {
    console.error('Error fetching post:', error);
    res.status(500).json({
      message: 'Error fetching post',
      details: error.message
    });
  }
};

// Create new post
const createPost = async (req, res) => {
  try {
    const { title, content, imageURL } = req.body;

    // Validate required fields
    if (!title || !content) {
      return res.status(400).json({
        message: 'Validation error',
        details: {
          title: !title ? 'Title is required' : undefined,
          content: !content ? 'Content is required' : undefined
        }
      });
    }

    // Validate title length
    if (title.length < 5 || title.length > 120) {
      return res.status(400).json({
        message: 'Validation error',
        details: {
          title: 'Title must be between 5 and 120 characters'
        }
      });
    }

    // Validate content length
    if (content.length < 50) {
      return res.status(400).json({
        message: 'Validation error',
        details: {
          content: 'Content must be at least 50 characters'
        }
      });
    }

    // Validate imageURL if provided
    if (imageURL) {
      try {
        new URL(imageURL);
      } catch (error) {
        return res.status(400).json({
          message: 'Validation error',
          details: {
            imageURL: 'Invalid image URL'
          }
        });
      }
    }

    // Create the post
    const post = await Post.create({
      title,
      content,
      imageURL: imageURL || '',
      username: req.user.username,
      authorId: req.user.id
    });

    // Return the created post
    res.status(201).json({ post: post.toJSON() });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(400).json({
      message: 'Error creating post',
      details: error.errors || error.message
    });
  }
};

// Update post
const updatePost = async (req, res) => {
  try {
    const { title, content, imageURL } = req.body;
    
    // First validate the input
    if (title && (title.length < 5 || title.length > 120)) {
      return res.status(400).json({
        message: 'Validation error',
        details: { title: 'Title must be between 5 and 120 characters' }
      });
    }

    if (content && content.length < 50) {
      return res.status(400).json({
        message: 'Validation error',
        details: { content: 'Content must be at least 50 characters' }
      });
    }

    if (imageURL !== undefined && imageURL !== '') {
      try {
        new URL(imageURL);
      } catch (error) {
        return res.status(400).json({
          message: 'Validation error',
          details: { imageURL: 'Please provide a valid URL' }
        });
      }
    }

    // Find the post and check ownership in one query
    const post = await Post.findOne({
      _id: req.params.id
    });

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check ownership
    if (post.authorId.toString() !== req.user.id) {
      return res.status(403).json({
        message: 'Not authorized',
        details: 'You can only edit your own posts'
      });
    }

    // Update only provided fields
    if (title) post.title = title;
    if (content) post.content = content;
    if (imageURL !== undefined) post.imageURL = imageURL;

    const updatedPost = await post.save();
    res.json({
      message: 'Post updated successfully',
      post: updatedPost
    });
  } catch (error) {
    res.status(400).json({
      message: 'Error updating post',
      details: error.errors
    });
  }
};

// Delete post
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check ownership
    if (post.authorId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await post.deleteOne();
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(400).json({
      message: 'Error deleting post',
      details: error.message
    });
  }
};

// Get user's posts
const getUserPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const posts = await Post.find({ authorId: req.user.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Post.countDocuments({ authorId: req.user.id });

    res.json({
      posts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(400).json({
      message: 'Error fetching user posts',
      details: error.message
    });
  }
};

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  getUserPosts
};