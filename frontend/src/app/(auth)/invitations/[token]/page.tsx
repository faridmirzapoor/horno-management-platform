import { InvitationView } from "@/modules/organizations/views/invitation-view";

export const instant = false;

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <InvitationView token={token} />;
}
