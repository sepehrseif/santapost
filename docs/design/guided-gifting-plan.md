# Santa’s Surprise Club — Revised Product Plan

Based on the owner's questionnaire answers, December 18, 2026. This is the review specification; it does not mean these changes are implemented or published.

## Direction and starting point

The main experience is a Christmas gift-making game with correspondence features. Preserve the approved illustrated Christmas style and stamp animations.

After sign-in, show two clear paths: “Send a worldwide surprise” and “Exchange gifts with friends.” Also show gifts awaiting opening and unfinished drafts. Practice is a secondary, clearly labelled action.

Worldwide offers up to three real, available recipients, with an option to see different people. Show each recipient's chosen nickname, avatar and approved public interests. Do not expose email addresses or private answers. Never invent real recipients to fill empty slots.

“Let Santa choose” selects a recipient, explains the selection and waits for confirmation. Use action labels such as “Make a gift for this person,” “Show different recipients” and “Create their gift.” If there is no other recipient, explain that the user is registered and waiting, then offer preferences, invitations and practice.

Friends uses a private club with an invitation/code and organizer-controlled matching. Explain this difference before users choose a path.

## Preferences and AI-assisted gifts

Ask a few playful preference questions and produce an editable public summary. The user approves what becomes visible. Private answers and optional personal stories remain private.

Use a guided conversation to help the sender create a gift. As part of that conversation, offer three concrete gift concepts tailored to the recipient's stated interests and wishes. Each concept includes a letter idea, a tree ornament and a brief explanation of the connection to those interests. Do not infer sensitive needs or claim to know more than the recipient shared.

The sender chooses a concept, edits the letter, selects an available ornament, reviews the result, wraps it and explicitly approves sending. AI suggestions are generated on request and reused where appropriate; opening a page must not repeatedly generate paid content. Ornament suggestions must reference actual available items and clearly mark anything requiring coins.

The gift format is a digital letter plus an ornament the recipient can hang on their tree. Whether an ornament is optional can be confirmed during preview review; the proposed first flow offers both together without forcing an additional purchase.

## Creation and delivery

Rename Workshop to “Create a gift.” Direct entry shows pending recipients and drafts, with an obvious action to choose a recipient when none exists. Always show who the gift is for and the current step.

Flow: choose recipient → review interests → create letter and ornament → review and wrap → send → recipient opens and hangs the ornament → react or thank the sender.

Delivery is immediate, without a distance-based delay. Persist the gift before confirming success. Send an in-app notification and an email notification. Email delivery requires a configured sending service; failures must not undo the gift or produce a false “email sent” claim.

## Mailbox and keepsakes

Organize Mailbox into Received gifts, Invitations and Updates, with clear unread/read filters. Explain each item's source, arrival time, status and next action. Keep sent gifts and delivery status in an outgoing view rather than mixing them into the inbox.

Scrapbook stores opened letters and gift memories. The tree displays hung ornaments. Explain these roles with short, direct descriptions.

Use “My stamp collection” with clear Available, Owned and Not yet unlocked states. Some stamps are available from the beginning; others can be purchased with in-game coins. Clearly distinguish collectible achievement stamps from postage selected for a letter if both remain in the product.

## Coins and marketplace

Give new accounts an initial in-game coin balance, exactly once per account. The starting amount and item prices remain to be decided; no amount has been approved.

Use virtual coins for marketplace purchases. This request does not authorize real-money payments. Display each item's price, ownership and available balance before a purchase. Keep the starter sending experience usable with free items.

Wallet grants, balances, purchases and item ownership must be server-authoritative, with duplicate-request protection. Existing-account eligibility for a launch grant, further earning methods and whether ornaments are consumable or reusable remain design decisions.

## Friendship and chat after a gift

Add chat between people who have sent or received a real gift from each other. Do not introduce unrestricted messaging to arbitrary players.

Proposed default: after opening a gift, the recipient can choose “Say thank you” or “Invite to chat.” The other person accepts before a friendship and ongoing conversation begin. This acceptance rule is a recommendation, not an already-approved detail.

Keep nicknames and avatars visible, preserve the gift as conversation context, and provide blocking/reporting. Respect existing sender-anonymity rules: an anonymous giver must consent before their identity is revealed through a conversation. Explain that chat messages go to the other person, unlike private preference answers.

Begin with text conversations. Attachments, public online status, read receipts and separate chat email alerts are not included unless later requested. Chat history needs participant-only access, unread state, duplicate-send protection and persistence across devices.

## Slowly screenshot references — December 18

The owner supplied four screenshots as interaction references. Observations below concern only what is visible in those screenshots, not unverified claims about Slowly's wider behavior. Use the organizational patterns while retaining Santa's approved illustration, typography, paper, palette and stamp animation. Do not copy Slowly's assets, branding, private correspondence or user identities into the game.

### Recipient discovery

The discovery screenshot presents consistent person cards with an avatar, nickname, country, languages and a matched count, alongside a Filters control. For Santa, keep the approved first view of up to three real suggested recipients. Each card should show the chosen avatar, nickname, approved interests and a clear “Make a gift for [nickname]” action. If there are shared interests, name them instead of showing an unexplained score. “Show different recipients” is a secondary action.

Filters should initially concern public gift interests. Country/language fields and a larger browse-all directory are optional extensions, not new requirements silently replacing the owner's three-recipient choice. Do not infer or expose location from technical data.

### Friends and correspondence

The correspondence screenshot keeps the friend list visible beside a selected person's letter history. Adapt this to a desktop Friends list and a mobile Friends screen. A conversation shows the selected person's avatar/nickname, approved interests, letters and gifts exchanged, with explicit Sent/Received labels, dates, unread markers and a prominent Reply action. Incoming gifts remain wrapped until opened.

Keep the complete relationship history grouped by person, so a player understands where each letter came from. Mailbox still provides Received gifts, Invitations and Updates; selecting a gift or conversation takes the player to the relevant person/history. Club notices must not appear as if they were personal messages. Friendship acceptance and anonymous-sender consent remain proposed rules pending confirmation.

### Stamp collection and shop

The store screenshot clearly distinguishes stamp names, descriptions, categories, coin prices and the player's balance. For Santa, use “My stamps” and “Stamp shop” as clearly labelled views. Each item needs a title, short description, artwork and one explicit state: Free, Owned, Available for [coins], or Locked with a reason. The letter composer offers only stamps the player can use.

Use Christmas collections such as North Pole Post, Cosy Winter and Woodland Friends. Show coin balance and item cost before confirmation; after purchase, show ownership and an option to use the stamp. The owner's request covers in-game coins, not buying coins with real money. Do not copy the screenshot's subscription offers, real-money coin purchase entry or random paid packs into the first version.

### Starting screen and guidance

The home screenshot has a welcome heading, a persistent friends list and clearly separated content sections. Santa's starting screen should emphasize the two approved participation paths, gifts waiting to be opened, unfinished gifts and one useful next action. Use short inline guidance. Promotional overlays like the screenshot's announcement modal should not interrupt the first gift journey.

### Consistent language

Use people and actions in labels: “Find a recipient,” “Make a gift for [nickname],” “Get three gift ideas,” “Write your letter,” “Choose an ornament,” “Wrap and review,” and “Send gift.” The envelope, wrapping and postmark remain the visual story, while labels explain the actual outcome. Choosing a person must not imply a gift has already been sent.

The central flow remains: choose person → see approved interests → request three AI gift concepts → choose/edit letter and ornament → wrap/review → approve/send immediately → open/react/thank → optionally become friends and chat.

## Implementation sequence

1. Repair the observed collection-saving problem and remove outdated/contradictory copy.
2. Introduce the two-path starting screen, recipient explanations and clear progress through gift creation.
3. Reorganize Mailbox and explain Tree, Scrapbook, Create a gift and Stamps.
4. Connect preference summaries and guided AI concepts to real letters and hangable ornaments.
5. Add immediate-delivery email notifications with truthful delivery status.
6. Add the one-time signup grant, wallet and coin marketplace.
7. Add gift-linked friendship invitations and private chat.

Review the revised journey against the owner's Slowly observations before publishing this redesign. These choices do not establish that any particular Slowly feature works in a specific way.

## Work constraints

Implement and verify in Codex. Do not send Lovable agent requests, ask Lovable to test, or trigger paid Lovable AI calls. Preserve approved artwork and existing data, create rollback checkpoints, and do not claim new functionality is complete before verification. Database/schema work must respect the repository's managed-migration instructions; if these conflict with the no-credit constraint, identify the concrete blocked operation instead of silently consuming credits.
