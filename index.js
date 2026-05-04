
```javascript
import Anthropic from "@anthropic-ai/sdk";
import * as fs from "fs";
import * as readline from "readline";

const client = new Anthropic();

// Function to count words in text
function countWords(text) {
  return text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
}

// Function to count characters
function countCharacters(text) {
  return text.length;
}

// Function to count sentences
function countSentences(text) {
  const sentences = text.match(/[.!?]+/g);
  return sentences ? sentences.length : 0;
}

// Function to count paragraphs
function countParagraphs(text) {
  return text
    .split(/\n\n+/)
    .filter((para) => para.trim().length > 0).length;
}

// Function to get top words
function getTopWords(text, limit = 10) {
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((word) => word.length > 3); // Filter out short words

  const wordFreq = {};
  words.forEach((word) => {
    wordFreq[word] = (wordFreq[word] || 0) + 1;
  });

  return Object.entries(wordFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

// Function to calculate average word length
function getAverageWordLength(text) {
  const words = text
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);
  if (words.length === 0) return 0;
  const totalLength = words.reduce((sum, word) => sum + word.length, 0);
  return (totalLength / words.length).toFixed(2);
}

// Function to get reading time estimate
function getReadingTimeEstimate(text) {
  const words = countWords(text);
  const wordsPerMinute = 200;
  const minutes = Math.ceil(words / wordsPerMinute);
  return minutes;
}

// Function to analyze text with Claude
async function analyzeTextWithClaude(text) {
  const message = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Analyze the following text and provide insights about its tone, style, and main themes. Be concise:\n\n${text}`,
      },
    ],
  });

  const responseText = message.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");

  return responseText;
}

// Main analysis function
async function analyzeText(text) {
  console.log("\n" + "=".repeat(60));
  console.log("TEXT ANALYSIS REPORT");
  console.log("=".repeat(60) + "\n");

  // Basic statistics
  const wordCount = countWords(text);
  const charCount = countCharacters(text);
  const sentenceCount = countSentences(text);
  const paragraphCount = countParagraphs(text);
  const avgWordLength = getAverageWordLength(text);
  const readingTime = getReadingTimeEstimate(text);

  console.log("BASIC STATISTICS:");
  console.log(`  Words: ${wordCount}`);
  console.log(`  Characters: ${charCount}`);
  console.log(`  Sentences: ${sentenceCount}`);
  console.log(`  Paragraphs: ${paragraphCount}`);
  console.log(`  Average word length: ${avgWordLength} characters`);
  console.log(`  Estimated reading time: ${readingTime} minute(s)`);

  // Top words
  const topWords = getTopWords(text);
  console.log("\nTOP 10 MOST FREQUENT WORDS:");
  topWords.forEach((item, index) => {
    console.log(`  ${index + 1}. "${item.word}" (${item.count} times)`);
  });

  // AI Analysis
  console.log("\nAI-POWERED ANALYSIS:");
  console.log(
    "Analyzing text with Claude for tone, style, and themes...\n"
  );

  try {
    const aiAnalysis = await analyzeTextWithClaude(text);
    console.log(aiAnalysis);
  } catch (error) {
    console.log("Error during AI analysis:", error.message);
  }

  console.log("\n" + "=".repeat(60) + "\n");
}

// Main execution
async function main() {
  // Check if text file is provided as argument
  let inputText = "";

  if (process.argv[2]) {
    // Read from file if argument provided
    try {
      inputText = fs.readFileSync(process.argv[2], "utf-8");
      console.log(`Reading from file: ${process.argv[2]}\n`);
    } catch (error) {
      console.error(`Error reading file: ${error.message}`);
      process.exit(1);
    }
  } else {
    // Use sample text for demonstration
    inputText = `Artificial intelligence is transforming the world in unprecedented ways. 
    From healthcare to education, finance to entertainment, AI technologies are revolutionizing 
    how we live and work. Machine learning algorithms can now process vast amounts of data, 
    identify patterns, and make predictions with remarkable accuracy. Natural language processing 
    enables computers to understand and generate human language. Computer vision allows machines 
    to interpret visual information from images and videos. These advancements are creating new 
    opportunities for innovation and efficiency. However, they also raise important questions about 
    privacy, security, and the ethical use of technology