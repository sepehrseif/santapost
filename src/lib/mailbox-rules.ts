/** Mail is grouped by purpose; viewing a folder never changes read state. */
export type MailFolder = "gifts" | "invitations" | "updates" | "sent";
export type ReadFilter = "all" | "unread" | "read";
export function noticeFolder(type: string): Exclude<MailFolder, "sent"> {
  return type === "gift_received"
    ? "gifts"
    : type === "invitation_received"
      ? "invitations"
      : "updates";
}
export function matchesRead(read: boolean, filter: ReadFilter) {
  return filter === "all" || (filter === "read" ? read : !read);
}
