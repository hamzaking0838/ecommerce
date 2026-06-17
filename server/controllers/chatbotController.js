const pool = require('../config/db');

const processMessage = async (req, res) => {
  const { message } = req.body;
  
  if (!message) {
    return res.status(400).json({ reply: "Please say something!" });
  }

  const text = message.toLowerCase();

  // Handle generic FAQs
  if (text.includes('shipping') || text.includes('delivery')) {
    return res.json({ reply: "We offer free standard shipping on orders over $50! Standard shipping takes 3-5 business days." });
  }
  if (text.includes('return') || text.includes('refund')) {
    return res.json({ reply: "You can return any unused item within 30 days for a full refund. Check out our Returns Policy for more details." });
  }
  if (text.includes('order') || text.includes('status')) {
    return res.json({ reply: "You can check your order status by logging into your account and clicking 'My Orders' in the top menu." });
  }
  
  // Clean up punctuation and stop words for better searching
  const keywords = text.replace(/[^a-zA-Z0-9\s]/g, '')
                       .split(/\s+/)
                       .filter(w => !['show', 'me', 'i', 'want', 'to', 'buy', 'do', 'you', 'have', 'any', 'the', 'a', 'price', 'of', 'what', 'is', 'for', 'in', 'stock'].includes(w) && w.length > 2);

  if (keywords.length > 0) {
    try {
      // Build a simple query to match keywords against product name or category
      let sql = 'SELECT id, name, price, stock FROM products WHERE ';
      const conditions = [];
      const params = [];
      
      keywords.forEach(kw => {
        conditions.push('(name LIKE ? OR category LIKE ?)');
        params.push(`%${kw}%`, `%${kw}%`);
      });
      
      sql += conditions.join(' OR ') + ' LIMIT 3';
      
      const [products] = await pool.promise().query(sql, params);
      
      if (products.length > 0) {
        let reply = "I found these products for you:<br><br>";
        products.forEach(p => {
          let stockText = p.stock > 0 ? `In Stock (${p.stock})` : "Out of Stock";
          reply += `<strong><a href="/product.html?id=${p.id}" style="color:var(--primary)">${p.name}</a></strong><br>`;
          reply += `Price: $${p.price} | ${stockText}<br><br>`;
        });
        reply += "Click the links above to see more details!";
        return res.json({ reply });
      }
    } catch (err) {
      console.error("Chatbot DB error:", err);
      return res.json({ reply: "I'm having trouble searching the database right now. Please try again later." });
    }
  }

  // Fallback
  return res.json({ reply: "I'm still learning! You can ask me about specific products like 'laptops' or 'headphones', or ask about 'shipping'." });
};

module.exports = { processMessage };
