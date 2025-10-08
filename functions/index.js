const function1 = require('./function1');

// This array is the registry for all SECONDARY functions to be run in parallel
// with the main scan submission.
// To add or remove a parallel function, you just need to modify this array.
const parallelFunctions = [
  {
    name: 'function1Result',
    fn: function1,
    paramType: 'url' // This function needs the full URL
  }
];

module.exports = parallelFunctions;