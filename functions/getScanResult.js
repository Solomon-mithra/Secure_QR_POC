const axios = require('axios');

// Fetches the result for a given scan ID.
const getScanResult = async (scanId) => {
  const apiKey = process.env.URLSCAN_API_KEY;
  if (!apiKey) {
    throw new Error('urlscan.io API key is not set');
  }

  const resultUrl = `https://urlscan.io/api/v1/result/${scanId}/`;

  try {
    const response = await axios.get(resultUrl, {
      headers: { 'API-Key': apiKey }
    });
    return response.data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      // 404 is the expected response when a scan is not yet complete.
      return { status: 'pending', message: 'Scan is not yet complete.' };
    }
    // Forward other errors
    throw new Error(error.response ? JSON.stringify(error.response.data) : error.message);
  }
};

module.exports = getScanResult;
