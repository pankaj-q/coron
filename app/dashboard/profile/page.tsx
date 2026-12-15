import { redirect } from "next/navigation";
import { BackgroundFX } from "@/components/ui/BackgroundFX";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { getSession } from "@/lib/dal";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <>
      <BackgroundFX />
      <ProfileForm user={{ name: session.name, email: session.email, image: session.image }} />
    </>
  );
}
