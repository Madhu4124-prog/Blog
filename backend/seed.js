const bcrypt = require('bcryptjs');
const db = require('./db');

async function seed() {
  console.log('Seeding database...');

  const existingUsers = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (existingUsers > 0) {
    console.log('Database already has data, skipping seed.');
    return;
  }

  const hash = await bcrypt.hash('password123', 10);

  const insertUser = db.prepare('INSERT INTO users (username, email, password) VALUES (?, ?, ?)');
  insertUser.run('demo_user', 'demo@example.com', hash);
  insertUser.run('tech_writer', 'tech@example.com', hash);
  insertUser.run('blogger_ann', 'ann@example.com', hash);

  const insertPost = db.prepare('INSERT INTO posts (user_id, title, content, image) VALUES (?, ?, ?, ?)');
  insertPost.run(1, 'Getting Started with Web Development',
    'Web development is an exciting journey that combines creativity with technical skills. In this post, we will explore the fundamentals of HTML, CSS, and JavaScript, and how they work together to create amazing websites. Whether you are a complete beginner or looking to refresh your knowledge, this guide will help you understand the building blocks of the web.',
    '');
  insertPost.run(2, 'Understanding RESTful APIs',
    'RESTful APIs are the backbone of modern web applications. They allow different systems to communicate with each other over HTTP. In this article, we will dive deep into REST principles, HTTP methods, status codes, and best practices for designing robust APIs that scale.',
    '');
  insertPost.run(3, 'Why You Should Learn SQL',
    'Databases power the digital world. From social media to e-commerce, structured data storage is everywhere. SQL is the language that lets you talk to databases. This post covers why SQL remains one of the most valuable skills for any developer, with practical examples you can start using today.',
    '');
  insertPost.run(1, 'CSS Grid vs Flexbox: When to Use What',
    'CSS layout has come a long way. With Grid and Flexbox, we now have powerful tools for creating complex layouts without hacks. But when should you use Grid over Flexbox? This comprehensive comparison will help you make the right choice for your next project.',
    '');
  insertPost.run(2, 'Introduction to Node.js for Beginners',
    'Node.js has revolutionized server-side JavaScript. If you already know JavaScript, picking up Node.js is a natural progression. This beginner-friendly guide walks through setting up your first Node.js server, handling routes, and connecting to a database.',
    '');

  const insertComment = db.prepare('INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)');
  insertComment.run(1, 2, 'Great post! I especially liked the part about semantic HTML. Keep it up!');
  insertComment.run(1, 3, 'This is very helpful for beginners. Would love to see a follow-up on responsive design.');
  insertComment.run(2, 1, 'Excellent explanation of REST principles. The examples really clarified things for me.');
  insertComment.run(2, 3, 'I have been using REST APIs for years and still learned something new. Thanks!');
  insertComment.run(3, 1, 'SQL is definitely a must-learn. Good breakdown of joins and subqueries.');
  insertComment.run(3, 2, 'Could you do a follow-up on NoSQL databases as a comparison?');
  insertComment.run(4, 3, 'Finally someone explained this clearly! The visual examples make all the difference.');
  insertComment.run(5, 1, 'Perfect timing! I was just looking for a Node.js tutorial. Very clear and concise.');

  console.log('Seed complete! 3 users, 5 posts, 8 comments created.');
  console.log('Demo accounts: demo@example.com / password123');
}

seed().catch(console.error);
