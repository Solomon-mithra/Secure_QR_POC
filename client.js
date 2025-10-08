const axios = require('axios');
const readline = require('readline');

const API_BASE_URL = 'http://localhost:3000';

// Helper function to wait for a specified amount of time
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const runScanProcess = async (urlToScan) => {
  console.log(`Requesting scan for: ${urlToScan}`);

  try {
    // 1. Submit the URL for scanning
    const submitResponse = await axios.post(`${API_BASE_URL}/check`, {
      url: urlToScan
    });

    console.log('\n--- Initial Response ---');
    // Print all initial results, including parallel function results
    console.log(JSON.stringify(submitResponse.data, null, 2));

    const { scanId, resultEndpoint } = submitResponse.data;
    console.log('\nWaiting for scan to complete...');

    // 2. Poll for the result
    let result;
    const maxAttempts = 10;
    const pollInterval = 5000; // 5 seconds

    for (let i = 0; i < maxAttempts; i++) {
      await sleep(pollInterval);
      console.log(`Polling for result... (Attempt ${i + 1}/${maxAttempts})`);
      
      const resultResponse = await axios.get(`${API_BASE_URL}${resultEndpoint}`);
      
      if (resultResponse.status === 200) {
        result = resultResponse.data;
        break;
      }
    }

    // 3. Print the final result
    console.log('\n--- SCAN COMPLETE ---');
    if (result) {
      console.log(JSON.stringify(result.verdicts, null, 2));
    } else {
      console.log('Scan did not complete in time. You can check the result later at:');
      console.log(`${API_BASE_URL}${resultEndpoint}`);
    }

  } catch (error) {
    console.error('\nAn error occurred:');
    if (error.response) {
      console.error(JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(error.message);
    }
  }
};

const main = () => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  rl.question('Please enter a URL to scan: ', async (url) => {
    if (!url) {
      console.error('No URL provided.');
      rl.close();
      return;
    }
    
    await runScanProcess(url);
    rl.close();
  });
};

main();