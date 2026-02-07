import { requireJobSeeker } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import JobSearch from "@/components/user/JobSearch";

export default async function JobsPage() {
  const user = await requireJobSeeker();

  const [allJobs, applications] = await Promise.all([
    prisma.job.findMany({
      where: { status: "ACTIVE" },
      orderBy: { createdAt: "desc" },
      include: {
        employer: {
          include: {
            user: true,
          },
        },
      },
    }),
    prisma.application.findMany({
      where: { jobSeekerId: user.id },
      select: { jobId: true },
    }),
  ]);

  const appliedJobIds = applications.map((a) => a.jobId);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Browse Jobs</h1>
      <JobSearch initialJobs={allJobs} appliedJobIds={appliedJobIds} />
    </div>
  );
}

