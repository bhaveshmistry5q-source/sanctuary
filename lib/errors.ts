export function friendlyError(error: string | undefined | null): string {
  if (!error) return "Something went wrong. Please try again.";

  const msg = error.toLowerCase();

  if (msg.includes("invalid login credentials")) {
    return "Email or password didn't match.";
  }
  if (msg.includes("email not confirmed")) {
    return "Please confirm your email first.";
  }
  if (msg.includes("user not found")) {
    return "We couldn't find that account.";
  }
  if (msg.includes("duplicate") || msg.includes("unique")) {
    return "This already exists.";
  }
  if (msg.includes("not found") || msg.includes("no rows")) {
    return "We couldn't find what you were looking for.";
  }
  if (msg.includes("permission") || msg.includes("policy")) {
    return "You don't have permission for this.";
  }
  if (msg.includes("network") || msg.includes("fetch")) {
    return "Connection issue. Check your internet.";
  }
  if (msg.includes("upload")) {
    return "Couldn't upload the file. Try again.";
  }
  if (msg.includes("payload too large") || msg.includes("size")) {
    return "This file is too large.";
  }
  if (msg.includes("mime type") || msg.includes("type")) {
    return "This file type isn't supported.";
  }

  return "Something went wrong. Please try again.";
}