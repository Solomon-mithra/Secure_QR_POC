const axios = require('axios');

// Submits a URL for scanning and returns the submission result (including the UUID).
const submitScan = async (urlToScan) => {
  const apiKey = process.env.URLSCAN_API_KEY;
  if (!apiKey) {
    throw new Error('urlscan.io API key is not set');
  }

  const scanUrl = 'https://urlscan.io/api/v1/scan/';
  const data = {
    url: urlToScan,
    visibility: 'public',
  };

  try {
    const response = await axios.post(scanUrl, data, {
      headers: {
        'Content-Type': 'application/json',
        'API-Key': apiKey,
      }
    });
    return response.data;
  } catch (error) {
    // Forward the error from urlscan.io or axios
    throw new Error(error.response ? JSON.stringify(error.response.data) : error.message);
  }
};

module.exports = submitScan;