import { requireEmployer } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import EmployerProfileForm from "@/components/employer/EmployerProfileForm";

export default async function EmployerProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const user = await requireEmployer();
  const params = await searchParams;

  const profile = await prisma.employerProfile.findUnique({
    where: { userId: user.id },
  });

  if (!profile) {
    redirect("/employer/profile/create");
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Company Profile</h1>
      <EmployerProfileForm
        profile={profile}
        userEmail={user.email ?? undefined}
        emailChangeStatus={params.email_changed as string | undefined}
        emailChangeError={params.error as string | undefined}
      />
    </div>
  );
}

