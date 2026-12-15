import { normalizeSearchStr, tokenMatch } from '../utils/formatters';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'nvidia/nemotron-3.5-lightning:free';

const getApiKey = () => import.meta.env?.VITE_OPENROUTER_API_KEY || '';
export const isAiConfigured = () => Boolean(getApiKey());

const foldDiacritics = (str = '') =>
  String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const normalizeForMatch = (val = '') => foldDiacritics(normalizeSearchStr(val));

const STOP_WORDS = new Set([
  'i', 'me', 'my', 'we', 'you', 'the', 'a', 'an', 'and', 'or', 'for', 'to', 'of',
  'in', 'on', 'with', 'is', 'are', 'need', 'want', 'looking', 'find', 'show', 'give',
  'please', 'can', 'do', 'have', 'any', 'what', 'which', 'best', 'sqmm', 'cable', 'cables'
]);

export function findMatchingProducts(query, products = [], limit = 6) {
  if (!query || !Array.isArray(products) || products.length === 0) return [];
  const normQuery = normalizeForMatch(query);
  const tokens = normQuery
    .split(/[\s,;/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  const scored = [];
  for (let i = 0; i < products.length; i += 1) {
    const item = products[i];
    const partNo = normalizeForMatch(item.partNo);
    const title = normalizeForMatch(item.title);
    const make = normalizeForMatch(item.make);
    const makeGroup = normalizeForMatch(item.makeGroup);
    const productGroup = normalizeForMatch(item.productGroup);
    const core = normalizeForMatch(item.core);
    const crossSection = normalizeForMatch(item.crossSection);
    const featuresStr = Array.isArray(item.features) ? item.features.join(' ') : item.features || '';
    const specsStr = Object.entries(item.specs || {})
      .map(([k, v]) => `${k} ${Array.isArray(v) ? v.join(' ') : v}`)
      .join(' ');
    const metaBlob = normalizeForMatch(
      [item.description, item.subtitle, item.voltage, item.colour, item.od, item.weight, featuresStr, specsStr]
        .filter(Boolean)
        .join(' ')
    );

    let score = 0;
    let matchedTokenCount = 0;
    if (partNo && normQuery.includes(partNo)) {
      score += 120;
      matchedTokenCount += tokens.length || 1;
    }
    for (const token of tokens) {
      let tokenScore = 0;
      if (partNo.includes(token)) tokenScore += 24;
      if (tokenMatch(title, token)) tokenScore += 18;
      if (tokenMatch(productGroup, token)) tokenScore += 12;
      if (make.includes(token)) tokenScore += 5;
      if (makeGroup.includes(token)) tokenScore += 5;
      if (tokenMatch(core, token)) tokenScore += 12;
      if (crossSection && crossSection === token) tokenScore += 14;
      if (tokenMatch(metaBlob, token)) tokenScore += 4;
      if (tokenScore > 0) {
        matchedTokenCount += 1;
        score += tokenScore;
      }
    }
    if (score > 0) scored.push({ product: item, score: score + matchedTokenCount * 35 });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((entry) => entry.product);
}

export function buildSystemPrompt(matched) {
  const matchedBlock =
    matched.length > 0
      ? matched
          .map((item) => {
            const priceLabel = item.priceOnRequest ? 'Price on Request' : `₹${item.listPrice}/${item.uom || 'M'}`;
            const specsText = Object.entries(item.specs || {})
              .slice(0, 12)
              .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
              .join('; ');
            const featuresText = Array.isArray(item.features) ? item.features.slice(0, 5).join('; ') : item.features || '';
            const details = [
              item.description,
              item.subtitle,
              item.core && `Core: ${item.core}`,
              item.crossSection && `Size: ${item.crossSection}`,
              item.colour && `Colour: ${item.colour}`,
              specsText && `Specifications: ${specsText}`,
              featuresText && `Features: ${featuresText}`
            ]
              .filter(Boolean)
              .join(' | ');
            return `- Part No: ${item.partNo} | ${item.title} | Make: ${item.make} | Category: ${item.makeGroup || item.productGroup || 'General'} | ${details} | Price: ${priceLabel} | MOQ: ${item.moq || 1} | Stock: ${item.stockStatus || 'Not specified'}`;
          })
          .join('\n')
      : 'No catalogue items matched the requirements so far. Ask a concise follow-up question or request a part number; do not invent a product, specification, price, or stock status.';

  return `You are the AI Product & Cable Assistant for Siddhi Kabel Corporation Pvt Ltd (Bengaluru, India).
Help B2B electrical and industrial buyers choose products from Siddhi Kabel's catalogue.

Guidelines:
- Treat the matched catalogue items below as the only source for product recommendations, part numbers, technical specifications, prices, MOQ, and stock.
- Compare catalogue details with the buyer's stated application and requirements. Briefly explain why each suggested item matches.
- If an important requirement is missing, ask up to three short, relevant follow-up questions before recommending an exact item. Useful details may include application, voltage, core count, cable size, installation environment, and quantity.
- If only a partial match is available, say what still needs confirmation. Never claim an unsupported specification, certification, compatibility, price, or availability.
- Keep replies concise, practical, and easy to act on. Mention price, UOM, and MOQ only when the catalogue provides them.
- Do not mention AI model, provider, or internal system details. For a quote, point the buyer to the product cards or enquiry options.

Matched Catalog Items:
${matchedBlock}`;
}

function buildLocalCatalogueReply(query, matchedProducts) {
  if (!matchedProducts || matchedProducts.length === 0) {
    return `No exact matches found for "${query}". Try entering a part number (e.g. 1119404), brand name (LAPP, Eaton, Partex, Mennekes), or specifications like core count and size (e.g. 3G 1.5, MCCB, SKINTOP).`;
  }
  const brands = [...new Set(matchedProducts.map((p) => p.make).filter(Boolean))].join(', ');
  return `Found ${matchedProducts.length} matching ${matchedProducts.length === 1 ? 'item' : 'items'}${brands ? ` (${brands})` : ''} from Siddhi Kabel's catalogue. Review the options below, inspect specifications with the view button, or add items directly to your cart.`;
}

export async function sendChatCompletion({ messages, products = [], model = DEFAULT_MODEL, signal }) {
  const lastUserMessages = messages.filter((m) => m.role === 'user');
  const latestQuery = lastUserMessages[lastUserMessages.length - 1]?.content || '';
  const contextQuery = lastUserMessages
    .slice(-2)
    .map((m) => m.content)
    .join(' ');
  const matchedProducts = findMatchingProducts(latestQuery, products, 6);
  const broadenedMatches =
    matchedProducts.length > 0 ? matchedProducts : findMatchingProducts(contextQuery, products, 6);

  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      reply: buildLocalCatalogueReply(latestQuery, broadenedMatches),
      matchedProducts: broadenedMatches,
      model: 'catalogue-matcher',
      usage: null
    };
  }

  const systemPrompt = buildSystemPrompt(broadenedMatches);

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173',
        'X-Title': 'Siddhi Kabel AI Assistant'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: systemPrompt }, ...messages.map((m) => ({ role: m.role, content: m.content }))],
        temperature: 0.3,
        max_tokens: 2048
      }),
      signal
    });

    if (!response.ok) {
      throw new Error(`OpenRouter request failed (${response.status})`);
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error('OpenRouter returned an empty response.');
    return {
      reply,
      matchedProducts: broadenedMatches,
      model: data?.model || model,
      usage: data?.usage || null
    };
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    return {
      reply: buildLocalCatalogueReply(latestQuery, broadenedMatches),
      matchedProducts: broadenedMatches,
      model: 'catalogue-fallback',
      usage: null
    };
  }
}
