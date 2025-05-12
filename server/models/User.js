// server/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  user_name: { type: String, required: true, unique: true },
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
});

const User = mongoose.model('User', userSchema);

module.exports = User;
