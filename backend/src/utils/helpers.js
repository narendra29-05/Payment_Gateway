const crypto = require('crypto');

// Generate ID with prefix (e.g., order_... or pay_...)
const generateId = (prefix) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 16; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `${prefix}${result}`;
};

// VPA Validation Regex
const validateVPA = (vpa) => {
    const vpaRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
    return vpaRegex.test(vpa);
};

// Luhn Algorithm for Card Validation
const validateLuhn = (number) => {
    let digits = number.replace(/\D/g, '').split('').map(Number);
    for (let i = digits.length - 2; i >= 0; i -= 2) {
        digits[i] *= 2;
        if (digits[i] > 9) digits[i] -= 9;
    }
    return digits.reduce((a, b) => a + b, 0) % 10 === 0;
};

module.exports = { generateId, validateVPA, validateLuhn };