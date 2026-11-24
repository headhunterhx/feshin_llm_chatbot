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

// Function to display results in a formatted way
function displayResults(word, counts) {
    console.log(`\nLetter count for "${word}":`);
    console.log('------------------------');

    if (Object.keys(counts).length === 0) {
        console.log("No alphabetic characters found.");
        return;
    }

    // Sort letters alphabetically
    const sortedLetters = Object.keys(counts).sort();

    sortedLetters.forEach(letter => {
        console.log(`${letter}: ${counts[letter]}`);
    });

    console.log('------------------------');
    console.log(`Total letters: ${Object.values(counts).reduce((sum, count) => sum + count, 0)}`);
}

// Example usage:
const testWords = ["hello", "programming", "Hello World", "aabbcc", ""];

testWords.forEach(word => {
    const counts = countLetters(word);
    displayResults(word, counts);
});

// Export for use in other modules
module.exports = { countLetters, displayResults };