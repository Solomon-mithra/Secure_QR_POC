const function1 = (url) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      resolve(`Function 1 processed: ${url}`);
    }, 1000);
  });
};

module.exports = function1;
