/** Emails contain no gift text, private preferences or sender identity. */
export const GIFT_EMAIL = {
  subject: "A Christmas surprise is waiting for you",
  text: "Someone sent you a little Christmas magic. Sign in to Santa’s Surprise Club and open your tree to unwrap it. Your gift is already saved to your account.",
  statuses: {
    not_requested: "No email was asked for with this gift.",
    submitted:
      "Your gift is on their tree. The email has been handed to the Post Bird, but we cannot tell yet if it reached their inbox.",
    disabled:
      "Your gift is on their tree. No email was sent: their email alerts are off, or our email post is not open yet.",
    failed:
      "Your gift is on their tree, but the email got stuck. Try the email again; their gift will not be sent twice.",
    pending: "Your gift is on their tree. Its email is waiting to leave the post office.",
    sending: "Your gift is on their tree. The Post Bird is picking up its email.",
  },
  retry: "Try the email again",
};

export const EMAIL_PREFERENCE = {
  title: "Email me when a gift arrives",
  lead: "Send me a little email when someone leaves a gift on my tree. Keep my private answers and the gift itself out of the email.",
  pending:
    "We can save your choice, but email post is not open yet. Your gifts and little alerts still arrive here on the website.",
  active: "Email post is open. Other players never see your email address.",
  guest: "Sign in to choose whether you get gift emails.",
  saved: "Your email choice is saved.",
  error: "We could not save your choice. Please try again.",
  signIn: "Sign in",
  retry: "Try again",
};
