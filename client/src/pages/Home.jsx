import React, { useState } from 'react';
import axios from 'axios';

const Home = () => {
  const [userData, setUserData] = useState({
    user_name: '',
    first_name: '',
    last_name: '',
  });

  // Handle input changes for each field
  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((prevData) => ({
      ...prevData,
      [name]: value, // Dynamically update the property
    }));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    // For now, log the userData to console or send it to the backend
    console.log('User data submitted:', userData);
    
    // You can call the API here to save the data to your backend
    // Example:
    axios.post('http://localhost:5000/api/create-portfolio', userData)
};

  return (
    <>
      <div className="container">
        <h1 className="text-center mb-4">Create Your Portfolio</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <h3>Please Enter Your Basic Details</h3>

          <div>
            <label className="block font-semibold">User Name</label>
            <input
              type="text"
              name="user_name"
              value={userData.user_name}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter your username"
              required
            />
          </div>

          <div>
            <label className="block font-semibold">First Name</label>
            <input
              type="text"
              name="first_name"
              value={userData.first_name}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter your first name"
              required
            />
          </div>

          <div>
            <label className="block font-semibold">Last Name</label>
            <input
              type="text"
              name="last_name"
              value={userData.last_name}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter your last name"
              required
            />
          </div>

          <div className="text-center">
            <button type="submit" className="submit-btn">
              Create Portfolio
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default Home;
