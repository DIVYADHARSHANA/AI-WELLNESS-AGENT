function dotProduct(a = [], b = []) {
  return a.reduce((sum, value, index) => sum + value * (b[index] || 0), 0);
}

function vectorMagnitude(vector = []) {
  return Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
}

function cosineSimilarity(a = [], b = []) {
  const product = dotProduct(a, b);
  const magnitude = vectorMagnitude(a) * vectorMagnitude(b);
  return magnitude === 0 ? 0 : product / magnitude;
}

export async function querySimilarPrompts(openaiClient, query, ChatHistory, topK = 5) {
  let queryEmbedding = [];

  try {
    const embeddingResponse = await openaiClient.embeddings.create({
      model: "text-embedding-3-large",
      input: query
    });

    queryEmbedding = embeddingResponse.data?.[0]?.embedding || [];
  } catch (error) {
    console.warn("Embedding lookup failed for similar prompts:", error.message);
    return [];
  }

  if (!queryEmbedding.length) {
    return [];
  }

  const history = await ChatHistory.find({ embedding: { $exists: true, $ne: [] } })
    .limit(100)
    .lean();

  const scored = history.map((item) => ({
    prompt: item.prompt,
    response: item.response,
    score: cosineSimilarity(queryEmbedding, item.embedding)
  }));

  return scored.sort((a, b) => b.score - a.score).slice(0, topK);
}
