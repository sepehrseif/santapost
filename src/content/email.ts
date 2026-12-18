/** Emails contain no gift text, private preferences or sender identity. */
export const GIFT_EMAIL = {
  subject: "A Christmas surprise is waiting for you",
  text: "Someone sent you a little Christmas magic. Sign in to Santa’s Surprise Club and open your tree to unwrap it. Your gift is already saved to your account.",
  statuses: {
    not_requested: "An email notification was not requested for this gift.",
    submitted:
      "Your gift is delivered. Its email notification was submitted to the mail service; inbox delivery is not confirmed.",
    disabled:
      "Your gift is delivered. An email was not sent because alerts are off or email delivery is not configured.",
    failed:
      "Your gift is delivered. The email notification could not be submitted. You can retry it without resending the gift.",
    pending: "Your gift is delivered. Its email notification is pending.",
    sending: "Your gift is delivered. Its email notification is being submitted.",
  },
  retry: "Retry email notification",
};

export const EMAIL_PREFERENCE = {
  title: "Email me when a gift arrives",
  lead: "Use my account email for a gift-arrival notification. The email contains no private answers or gift text.",
  pending:
    "Your preference can be saved, but the post office has no configured email sender yet. Gifts and website notifications still arrive here.",
  active: "Gift-arrival emails are configured. Your email stays hidden from other players.",
  guest: "Sign in to save your email-notification preference.",
  saved: "Email notification preference saved.",
  error: "Your preference could not be saved. Please try again.",
  signIn: "Sign in",
  retry: "Try again",
};
