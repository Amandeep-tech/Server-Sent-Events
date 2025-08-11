const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());

const dummyResponses = [
  "Building a real-time AI chat experience in a React application requires a blend of frontend and backend skills, especially when working with streamed data like OpenAI’s text/event-stream responses.",
  "Using the fetch API with streaming capabilities, you can read and decode data chunks progressively as they arrive from the server, creating a fluid typing effect similar to ChatGPT.",
  "On the backend, you’ll need an API that forwards client messages to the AI provider and streams back responses in real time."
];

// Simple tokenizer: split by spaces but keep punctuation attached
const tokenize = (text) => text.split(/(\s+)/).filter(Boolean);

app.get("/dummy-response", (_req, res) => {
  res.set({
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Content-Type": "text/event-stream",
  });
  res.flushHeaders();

  let msgIndex = 0;

  const streamNextMessage = () => {
    if (msgIndex >= dummyResponses.length) {
      res.write(`event: end\n`);
      res.write(`data: [DONE]\n\n`);
      return res.end();
    }

    const tokens = tokenize(dummyResponses[msgIndex]);
    let tokenIndex = 0;

    const streamTokens = () => {
      if (tokenIndex < tokens.length) {
        // Send each token chunk like GPT does
        res.write(`event: delta\n`);
        res.write(`data: ${JSON.stringify({ token: tokens[tokenIndex] })}\n\n`);
        tokenIndex++;
        setTimeout(streamTokens, 80); // ~80ms per token
      } else {
        msgIndex++;
        setTimeout(streamNextMessage, 1200); // Wait before next sentence
      }
    };

    streamTokens();
  };

  streamNextMessage();
});

app.listen(4001, "localhost", () => {
  console.log("SSE server running at http://localhost:4001");
});
