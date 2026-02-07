import { requireEmployer } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import EmployerJobList from "@/components/employer/EmployerJobList";

export default async function EmployerJobsPage() {
  const user = await requireEmployer();

  const profile = await prisma.employerProfile.findUnique({
    where: { userId: user.id },
  });

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Please complete your profile first.</p>
      </div>
    );
  }

  const jobs = await prisma.job.findMany({
    where: { postedBy: profile.userId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { applications: true },
      },
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Jobs</h1>
        <Link href="/employer/jobs/new">
          <Button>Post New Job</Button>
        </Link>
      </div>

      {jobs.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="mb-4 text-gray-500">You haven't posted any jobs yet.</p>
            <Link href="/employer/jobs/new">
              <Button>Post Your First Job</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <EmployerJobList
          initialJobs={jobs.map((job) => ({
            id: job.id,
            title: job.title,
            description: job.description,
            location: job.location,
            category: job.category,
            status: job.status,
            _count: job._count,
          }))}
        />
      )}
    </div>
  );
}

