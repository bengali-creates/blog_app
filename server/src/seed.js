require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Post } = require('./models');

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Post.deleteMany({});

    // Create demo user
    const password = await bcrypt.hash('demo123', 12);
    const user = await User.create({
      username: 'demo_user',
      email: 'demo@example.com',
      password
    });

    console.log('Created demo user:', {
      username: user.username,
      email: user.email
    });

    // Create sample posts
    const posts = await Post.insertMany([
      {
        title: 'Getting Started with the MERN Stack',
        content: 'The MERN stack consists of MongoDB, Express.js, React, and Node.js. This powerful combination allows developers to build full-stack applications using JavaScript throughout the entire stack. In this post, we will explore how to get started with MERN stack development...',
        username: user.username,
        authorId: user._id
      },
      {
        title: 'Understanding JWT Authentication',
        content: 'JSON Web Tokens (JWT) provide a secure way to authenticate users and transmit information between parties. In this comprehensive guide, we will dive deep into how JWT works and best practices for implementation...',
        username: user.username,
        authorId: user._id
      },
      {
        title: 'React Hooks in Practice',
        content: 'React Hooks have revolutionized how we write React components. They allow us to use state and other React features without writing class components. Let us explore some common use cases and best practices...',
        username: user.username,
        authorId: user._id
      }
    ]);

    console.log(`Created ${posts.length} sample posts`);
    console.log('\nDemo Credentials:');
    console.log('Email: demo@example.com');
    console.log('Password: demo123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();