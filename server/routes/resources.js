const express = require('express');
const router = express.Router();
const resourceScraper = require('../services/resourceScraper');

// GET /api/resources/top10
router.get('/top10', async (req, res) => {
  try {
    const filter = req.query.type;
    let items;
    
    if (filter) {
      items = await resourceScraper.getResourceTopicsByType(filter);
    } else {
      items = await resourceScraper.fetchTopResourceTopics();
    }
    
    res.json(items);
  } catch (error) {
    console.error('Error fetching top resources:', error);
    res.status(500).json({ error: 'Failed to fetch resources' });
  }
});

// GET /api/resources/:id
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    
    const item = await resourceScraper.getResourceTopicById(id);
    if (!item) {
      return res.status(404).json({ error: 'Resource not found' });
    }
    
    res.json(item);
  } catch (error) {
    console.error(`Error fetching resource ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch resource' });
  }
});

module.exports = router;