import { requireJobSeeker } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import ApplicationSearch from "@/components/user/ApplicationSearch";

export default async function ApplicationsPage() {
  const user = await requireJobSeeker();

  const applications = await prisma.application.findMany({
    where: { jobSeekerId: user.id },
    orderBy: { appliedAt: "desc" },
    include: {
      job: {
        include: {
          employer: true,
        },
      },
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">My Applications</h1>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-gray-500">You haven't applied to any jobs yet.</p>
            <Link href="/user/jobs">
              <span className="mt-4 inline-block text-blue-600 hover:underline">
                Browse Jobs
              </span>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <ApplicationSearch
          initialApplications={applications.map((app) => ({
            id: app.id,
            status: app.status,
            appliedAt: app.appliedAt,
            coverLetter: app.coverLetter,
            job: {
              id: app.job.id,
              title: app.job.title,
              description: app.job.description,
              location: app.job.location,
              category: app.job.category,
              status: app.job.status,
              employer: { companyName: app.job.employer.companyName },
            },
          }))}
        />
      )}
    </div>
  );
}

