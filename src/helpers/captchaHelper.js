const svgCaptcha = require('svg-captcha');

const generateCaptcha = () => {
  const captcha = svgCaptcha.create({
    size: 5,
    noise: 2,
    color: true,
    background: '#f0f4f8',
    width: 150,
    height: 50,
  });
  return { text: captcha.text, data: captcha.data };
};

const validateCaptcha = (sessionText, userInput) => {
  if (!sessionText || !userInput) return false;
  return sessionText.toLowerCase() === userInput.toLowerCase();
};

module.exports = { generateCaptcha, validateCaptcha };
