import { Suspense } from "react";
import { requireEmployer } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import ApplicationActions from "@/components/employer/ApplicationActions";
import JobFilterDropdown from "@/components/employer/JobFilterDropdown";
import { formatLocation } from "@/lib/utils";

export default async function EmployerApplicationsPage({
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
    return <div>Please complete your profile first.</div>;
  }

  const jobId = params.jobId as string | undefined;
  const statusRaw = params.status;
  const status = typeof statusRaw === "string" ? statusRaw : Array.isArray(statusRaw) ? statusRaw[0] : undefined;

  const where: any = {
    job: { postedBy: profile.userId },
  };

  if (jobId) {
    where.jobId = jobId;
  }

  if (status) {
    where.status = status;
  }

  const applications = await prisma.application.findMany({
    where,
    orderBy: { appliedAt: "desc" },
    include: {
      job: true,
      jobSeeker: {
        include: {
          user: true,
        },
      },
    },
  });

  const jobs = await prisma.job.findMany({
    where: { postedBy: profile.userId },
    select: { id: true, title: true },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Applications</h1>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Filter by job:</span>
          <Suspense fallback={<div className="h-9 w-[280px] rounded-md border bg-gray-100 animate-pulse" />}>
            <JobFilterDropdown jobs={jobs} currentJobId={jobId} />
          </Suspense>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Link href={jobId ? `/employer/applications?jobId=${jobId}` : "/employer/applications"}>
          <Button
            variant={!status ? "default" : "outline"}
            size="sm"
            className={!status ? "ring-2 ring-primary ring-offset-2" : ""}
          >
            All
          </Button>
        </Link>
        <Link href={jobId ? `/employer/applications?jobId=${jobId}&status=PENDING` : "/employer/applications?status=PENDING"}>
          <Button
            variant={status === "PENDING" ? "default" : "outline"}
            size="sm"
            className={status === "PENDING" ? "ring-2 ring-primary ring-offset-2" : ""}
          >
            Pending
          </Button>
        </Link>
        <Link href={jobId ? `/employer/applications?jobId=${jobId}&status=REVIEWED` : "/employer/applications?status=REVIEWED"}>
          <Button
            variant={status === "REVIEWED" ? "default" : "outline"}
            size="sm"
            className={status === "REVIEWED" ? "ring-2 ring-primary ring-offset-2" : ""}
          >
            Reviewed
          </Button>
        </Link>
        <Link href={jobId ? `/employer/applications?jobId=${jobId}&status=SHORTLISTED` : "/employer/applications?status=SHORTLISTED"}>
          <Button
            variant={status === "SHORTLISTED" ? "default" : "outline"}
            size="sm"
            className={status === "SHORTLISTED" ? "ring-2 ring-primary ring-offset-2" : ""}
          >
            Shortlisted
          </Button>
        </Link>
        <Link href={jobId ? `/employer/applications?jobId=${jobId}&status=REJECTED` : "/employer/applications?status=REJECTED"}>
          <Button
            variant={status === "REJECTED" ? "default" : "outline"}
            size="sm"
            className={status === "REJECTED" ? "ring-2 ring-primary ring-offset-2" : ""}
          >
            Rejected
          </Button>
        </Link>
      </div>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-gray-500">No applications found.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((application: {
            id: string;
            status: string;
            appliedAt: Date;
            coverLetter: string | null;
            job: {
              id: string;
              title: string;
            };
            jobSeeker: {
              firstName: string;
              lastName: string;
              resumeUrl: string | null;
            };
          }) => (
            <Card key={application.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">
                      {application.jobSeeker.firstName} {application.jobSeeker.lastName}
                    </h3>
                    <p className="mt-1 text-gray-600">
                      Applied for: {application.job.title}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge variant="outline">
                        {formatLocation(application.job.location)}
                      </Badge>
                      <Badge variant="outline">{application.job.category}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      Applied on {new Date(application.appliedAt).toLocaleDateString()}
                    </p>
                    {application.coverLetter && (
                      <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                        {application.coverLetter}
                      </p>
                    )}
                    {application.jobSeeker.resumeUrl && (
                      <a
                        href={application.jobSeeker.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-blue-600 hover:underline"
                      >
                        View Resume
                      </a>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge
                      variant={
                        application.status === "SHORTLISTED"
                          ? "default"
                          : application.status === "REJECTED"
                          ? "destructive"
                          : "outline"
                      }
                    >
                      {application.status}
                    </Badge>
                    <ApplicationActions applicationId={application.id} currentStatus={application.status} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

