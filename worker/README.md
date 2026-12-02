# Claude AI relay for the Lesson Planner

The planner website is public, so it can't hold the Anthropic API key. This small Cloudflare Worker sits between the website and Claude:

```
Teacher's browser  ->  this relay (holds the key as a secret)  ->  Claude API (Anthropic)
```

**The API key is never written in this repository.** It is stored only as an encrypted Cloudflare secret.

## One-time setup (about 10 minutes)

You need:

- An Anthropic API key from the [Anthropic Console](https://console.anthropic.com), with credits loaded.
- A free Cloudflare account.
- Node.js on your computer.

1. Open a terminal in this `worker` folder and install the tools:

   ```bash
   npm install
   ```

2. Log in to Cloudflare. This opens your browser.

   ```bash
   npx wrangler login
   ```

3. Store the API key as a secret. Paste the key when asked. It goes straight to Cloudflare and is never saved in a file.

   ```bash
   npx wrangler secret put ANTHROPIC_API_KEY
   ```

4. Publish the relay:

   ```bash
   npx wrangler deploy
   ```

   It prints an address like `https://thka-planner-ai.<your-name>.workers.dev`.

5. Put that address in `js/config.js` on the website:

   ```js
   var CLAUDE_RELAY_URL = "https://thka-planner-ai.<your-name>.workers.dev";
   ```

   Commit and push. The site shows **● Claude AI ready** in the Make an activity box once it's live.

## Planner passwords (who can use Claude)

Claude is locked until someone enters a planner password. Everyone else can still use the free on-device AI (Reliable and Fast modes) and the activity bank. The relay checks the password on every request, so the lock can't be bypassed by editing the website.

**Set the passwords** in the Cloudflare dashboard:

1. Go to **Workers & Pages → thka-planner-ai → Settings → Variables and Secrets** and click **Add**.
2. Set the type to **Secret** and the name to `PLANNER_PASSWORDS`.
3. For the value, give each person a name and a password, separated by commas:

   ```
   ms-smith:sunflower-river-42, mr-lee:purple-kite-skates, office:maple-tree-lantern
   ```

   - Each password must be at least 8 characters. Shorter ones are ignored.
   - Long, made-up phrases work best.
4. Save. It takes effect within seconds, with no redeploy needed.

**Remove someone's access** by editing the secret and deleting their `name:password` entry. The next time they use Claude, the planner locks itself and switches back to the free on-device AI.

**See who is using Claude** in the dashboard under **Logs**, which shows a "Claude request by …" line for each request.

If `PLANNER_PASSWORDS` isn't set at all, Claude is locked for everyone.

## Protecting your bill

- **Set a monthly spend limit** in the Anthropic Console (Settings → Limits). This is the hard ceiling on cost.
- Only the address in `ALLOWED_ORIGINS` (`wrangler.toml`) may use the relay. If the site moves to a new address, update it and run `npx wrangler deploy` again.
- Each visitor is limited to 20 AI requests per minute (the `[[ratelimits]]` block in `wrangler.toml`).
- Only people with a planner password can use Claude (see above).
- The relay fixes the model (Claude Opus 5.5), the effort level and the answer length. Callers can't change them, and long prompts are rejected.
- Note that the website-address check is enforced by browsers, so someone could call the relay from a script. The planner passwords and the spend limit are what actually protect the bill.

## Changing or removing the key

- To change the key, run `npx wrangler secret put ANTHROPIC_API_KEY` again.
- If the key ever leaks, delete it in the Anthropic Console, then set a new one.
- To turn the AI off for everyone, set `CLAUDE_RELAY_URL = ""` in `js/config.js`. The planner then uses the free built-in activity bank.

## Tests

```bash
npm test
```

The tests run the relay against a fake Claude server, so they need no key and cost nothing.

To view live logs while teachers use the site, run `npx wrangler tail`.
