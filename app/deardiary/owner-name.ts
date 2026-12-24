/** Their pen name if they set one, else the first name on their account. May be empty. */
export function ownerName(user: { firstName: string | null; unsafeMetadata: Record<string, unknown> }) {
  const { penName } = user.unsafeMetadata;
  return typeof penName === "string" ? penName : (user.firstName ?? "");
}
