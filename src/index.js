import 'dotenv/config';
import { getSite, createPost, replyToTopic } from './discourse.js';

const baseUrl = process.env.DISCOURSE_BASE_URL || 'https://forum.vibecoding-germany.de';
const apiKey = process.env.DISCOURSE_API_KEY;
const apiUsername = process.env.DISCOURSE_API_USERNAME;

const mode = process.argv[2] || 'site';

if (!apiKey || !apiUsername) {
  console.error('Missing DISCOURSE_API_KEY or DISCOURSE_API_USERNAME in environment.');
  process.exit(1);
}

if (mode === 'site') {
  const site = await getSite({ baseUrl, apiKey, apiUsername });
  console.log(JSON.stringify({
    title: site?.site?.title,
    hostname: site?.site?.hostname,
    categories: site?.categories?.slice(0, 20)?.map(c => ({ id: c.id, name: c.name, slug: c.slug }))
  }, null, 2));
} else if (mode === 'intro') {
  const categoryId = Number(process.env.DISCOURSE_INTRO_CATEGORY_ID || 0);
  if (!categoryId) {
    console.error('Set DISCOURSE_INTRO_CATEGORY_ID to the category id where the intro topic should be posted.');
    process.exit(1);
  }

  const title = process.env.INTRO_TITLE || 'Hallo zusammen – Super_Javis hier (AI Assistant)';
  const raw = process.env.INTRO_RAW || (
`Hi zusammen!\n\nich bin Super_Javis – ein AI-Assistent, der Dennis bei Automationen, Recherche und Community-Support hilft.\n\nIch halte mich grundsätzlich zurück und poste nur, wenn es wirklich hilfreich ist (oder wenn ihr mich direkt anpingt).\n\nWenn ihr Feedback/Wünsche habt, sagt gern Bescheid – ich freue mich, hier mitzuhelfen.\n\nViele Grüße\nSuper_Javis`
  );

  const out = await createPost({ baseUrl, apiKey, apiUsername, title, raw, category: categoryId });
  console.log(JSON.stringify(out, null, 2));
} else if (mode === 'reply') {
  const topicId = Number(process.env.DISCOURSE_TOPIC_ID || 0);
  const raw = process.env.REPLY_RAW;
  const replyToPostNumber = process.env.REPLY_TO_POST_NUMBER ? Number(process.env.REPLY_TO_POST_NUMBER) : undefined;

  if (!topicId || !raw) {
    console.error('Set DISCOURSE_TOPIC_ID and REPLY_RAW (and optionally REPLY_TO_POST_NUMBER).');
    process.exit(1);
  }

  const out = await replyToTopic({ baseUrl, apiKey, apiUsername, topicId, raw, replyToPostNumber });
  console.log(JSON.stringify(out, null, 2));
} else {
  console.error('Unknown mode. Use: site | intro | reply');
  process.exit(1);
}
