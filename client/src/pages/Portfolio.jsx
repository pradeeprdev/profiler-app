import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const Portfolio = () => {
  const { username } = useParams();
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`http://localhost:5000/api/portfolio/username/${username}`)
      .then(res => {
        setPortfolio(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching portfolio:", err);
        setLoading(false);
      });
  }, [username]);

  if (loading) return <p>Loading...</p>;
  if (!portfolio) return <p>Portfolio not found</p>;

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">{portfolio.first_name}'s Portfolio</h1>
    </div>
  );
};

export default Portfolio;
