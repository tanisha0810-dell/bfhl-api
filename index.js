const express = require("express");
const dotenv = require("dotenv");
const axios = require("axios");

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

/**
 * GET /health
 */
app.get("/health", (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: "tanisha2463.be23@chitkara.edu.in"
  });
});

/**
 * POST /bfhl
 */
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;

    // Validate exactly one key
    const keys = Object.keys(body);
    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        error: "Request must contain exactly one key"
      });
    }

    const key = keys[0];
    const value = body[key];
    let result;

    /* ---------- Fibonacci ---------- */
    if (key === "fibonacci") {
      if (!Number.isInteger(value) || value < 0) {
        return res.status(400).json({
          is_success: false,
          error: "Fibonacci value must be a non-negative integer"
        });
      }

      let fib = [];
      let a = 0, b = 1;
      for (let i = 0; i < value; i++) {
        fib.push(a);
        [a, b] = [b, a + b];
      }
      result = fib;
    }

    /* ---------- Prime ---------- */
    else if (key === "prime") {
      if (!Array.isArray(value)) {
        return res.status(400).json({
          is_success: false,
          error: "Prime input must be an array"
        });
      }

      const isPrime = (n) => {
        if (!Number.isInteger(n) || n <= 1) return false;
        for (let i = 2; i <= Math.sqrt(n); i++) {
          if (n % i === 0) return false;
        }
        return true;
      };

      result = value.filter(isPrime);
    }

    /* ---------- HCF ---------- */
    else if (key === "hcf") {
      if (!Array.isArray(value) || value.length === 0) {
        return res.status(400).json({
          is_success: false,
          error: "HCF input must be a non-empty array"
        });
      }

      const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
      result = value.reduce((a, b) => gcd(a, b));
    }

    /* ---------- LCM ---------- */
    else if (key === "lcm") {
      if (!Array.isArray(value) || value.length === 0) {
        return res.status(400).json({
          is_success: false,
          error: "LCM input must be a non-empty array"
        });
      }

      const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
      const lcm = (a, b) => (a * b) / gcd(a, b);
      result = value.reduce((a, b) => lcm(a, b));
    }

    /* ---------- AI ---------- */
    else if (key === "AI") {
      if (typeof value !== "string" || value.trim().length === 0) {
        return res.status(400).json({
          is_success: false,
          error: "AI input must be a non-empty string"
        });
      }

      try {
        const geminiResponse = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            contents: [
              {
                parts: [
                  {
                    text: `Answer in ONE WORD only: ${value}`
                  }
                ]
              }
            ]
          }
        );

        const aiText =
          geminiResponse.data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!aiText) {
          return res.status(500).json({
            is_success: false,
            error: "AI response could not be generated"
          });
        }

        result = aiText.trim().split(/\s+/)[0];
      } catch (aiError) {
        console.error(
          "Gemini API Error:",
          aiError.response?.data || aiError.message
        );

        return res.status(500).json({
          is_success: false,
          error: "AI service failed"
        });
      }
    }

    /* ---------- Invalid Key ---------- */
    else {
      return res.status(400).json({
        is_success: false,
        error: "Invalid key. Must be one of: fibonacci, prime, hcf, lcm, AI"
      });
    }

    /* ---------- Final Response ---------- */
    return res.status(200).json({
      is_success: true,
      result
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      is_success: false,
      error: "Internal server error"
    });
  }
});

/**
 * Start Server
 */
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
