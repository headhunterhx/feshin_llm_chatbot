/**
 * Counts the occurrences of each letter in a given word
 * @param {string} word - The input word to analyze
 * @returns {Object} An object with letter counts
 */
function countLetters(word) {
    // Convert to lowercase to handle case-insensitivity
    const lowerWord = word.toLowerCase();
    const letterCount = {};

    // Iterate through each character in the word
    for (let i = 0; i < lowerWord.length; i++) {
        const char = lowerWord[i];

        // Only count alphabetic characters
        if (/[a-z]/.test(char)) {
            letterCount[char] = (letterCount[char] || 0) + 1;
        }
    }

    return letterCount;
}

// Example usage:
console.log(countLetters("hello")); // { h: 1, e: 1, l: 2, o: 1 }
console.log(countLetters("programming")); // { p: 1, r: 2, o: 1, g: 2, a: 1, m: 2, i: 1, n: 1 }
console.log(countLetters("Hello World")); // { h: 1, e: 1, l: 3, o: 2, w: 1, r: 1, d: 1 }

module.exports = countLetters;