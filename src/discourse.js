export async function discourseRequest({ baseUrl, path, method = 'GET', apiKey, apiUsername, headers = {}, body }) {
  if (!baseUrl) throw new Error('Missing baseUrl');
  if (!path.startsWith('/')) path = '/' + path;
  const url = baseUrl.replace(/\/$/, '') + path;

  const h = {
    'Accept': 'application/json',
    ...headers,
  };

  // Discourse supports API key auth via headers
  if (apiKey) h['Api-Key'] = apiKey;
  if (apiUsername) h['Api-Username'] = apiUsername;

  const init = { method, headers: h };
  if (body !== undefined) {
    if (!(body instanceof FormData) && typeof body === 'object') {
      h['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    } else {
      init.body = body;
    }
  }

  const res = await fetch(url, init);
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  if (!res.ok) {
    const msg = typeof data === 'string' ? data : (data?.errors?.join('; ') || JSON.stringify(data));
    throw new Error(`${method} ${path} -> ${res.status} ${res.statusText}: ${msg}`);
  }
  return data;
}

export async function getSite({ baseUrl, apiKey, apiUsername }) {
  return discourseRequest({ baseUrl, path: '/site.json', apiKey, apiUsername });
}

export async function createPost({ baseUrl, apiKey, apiUsername, title, raw, category }) {
  return discourseRequest({
    baseUrl,
    path: '/posts.json',
    method: 'POST',
    apiKey,
    apiUsername,
    body: { title, raw, category },
  });
}

export async function replyToTopic({ baseUrl, apiKey, apiUsername, topicId, raw, replyToPostNumber }) {
  const body = { topic_id: Number(topicId), raw };
  if (replyToPostNumber) body.reply_to_post_number = Number(replyToPostNumber);
  return discourseRequest({
    baseUrl,
    path: '/posts.json',
    method: 'POST',
    apiKey,
    apiUsername,
    body,
  });
}
