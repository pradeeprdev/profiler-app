// server/index.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const User = require('./models/User'); // Import the User model
require('dotenv').config(); // Load environment variables from .env file
const mongoURI = process.env.MONGO_URI;

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
mongoose.connect(mongoURI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log(err));

// POST endpoint to save user data to MongoDB
app.post('/api/create-portfolio', async (req, res) => {
  const { user_name, first_name, last_name } = req.body;

  if (!user_name || !first_name || !last_name) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  try {
    // Create new user entry in MongoDB
    const newUser = new User({ user_name, first_name, last_name });
    await newUser.save();

    return res.status(201).json({
      message: 'Portfolio created successfully!',
      data: newUser,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Error saving user data.', error: err });
  }
});

app.get('/api/portfolio/username/:username', async (req, res) => {
    try {
      const portfolio = await User.findOne({ user_name: req.params.username });
      if (!portfolio) return res.status(404).send('Portfolio not found');
      res.json(portfolio);
    } catch (error) {
      console.error(error);
      res.status(500).send('Server error');
    }
  });  

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
