require('dotenv').config();

const express = require('express');
const { URL } = require('url');
const app = express();
const port = 3000;

// Import the primary functions
const submitScan = require('./functions/urlscan');
const getScanResult = require('./functions/getScanResult');

// Import the registry of parallel functions
const parallelFunctions = require('./functions');

// Middleware to parse JSON bodies
app.use(express.json());

// Endpoint to submit a URL for scanning
app.post('/check', async (req, res) => {
  if (!req.body || !req.body.url) {
    return res.status(400).json({ message: 'Request body must be JSON with a \'url\' property.' });
  }

  try {
    let url = req.body.url;

    // ** FIX: Automatically prepend https:// if no protocol is present **
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    const params = { url, domain: new URL(url).hostname };

    // Dynamically build the array of promises to execute
    const promises = [
      submitScan(url), // The primary task is always first
      ...parallelFunctions.map(func => func.fn(params[func.paramType]))
    ];

    const results = await Promise.all(promises);

    // The result of the primary task is the first one
    const submission = results[0];
    const secondaryResults = results.slice(1);

    // Start building the response with the primary task's info
    const responseJson = {
      message: 'Scan submitted successfully. Poll the result endpoint to get the full report.',
      scanId: submission.uuid,
      resultEndpoint: `/result/${submission.uuid}`,
    };

    // Dynamically add the results from the parallel functions
    parallelFunctions.forEach((func, index) => {
      responseJson[func.name] = secondaryResults[index];
    });

    res.status(202).json(responseJson);

  } catch (error) {
    res.status(500).json({ message: 'Error processing request', error: error.message });
  }
});

// Endpoint to poll for scan results
app.get('/result/:scanId', async (req, res) => {
  const { scanId } = req.params;
  try {
    const result = await getScanResult(scanId);
    if (result.status === 'pending') {
      res.status(202).json(result);
    } else {
      res.status(200).json(result);
    }
  } catch (error) {
    res.status(500).json({ message: 'Error fetching scan result', error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});