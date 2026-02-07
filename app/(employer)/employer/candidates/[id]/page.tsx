import { requireEmployer } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { formatLocation } from "@/lib/utils";

export default async function EmployerCandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireEmployer();
  const { id } = await params;

  const candidate = await prisma.jobSeekerProfile.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          email: true,
        },
      },
    },
  });

  if (!candidate) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/employer/search">
          <Button variant="outline">← Back to Search</Button>
        </Link>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-3xl">
            {candidate.firstName} {candidate.lastName}
          </CardTitle>
          {candidate.jobTitle && (
            <p className="mt-1 text-lg text-muted-foreground">
              {candidate.jobTitle}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {candidate.availabilityStatus && (
              <Badge variant="outline">{candidate.availabilityStatus}</Badge>
            )}
            {candidate.experience != null && (
              <Badge variant="outline">
                {candidate.experience} years experience
              </Badge>
            )}
            {candidate.location && (
              <Badge variant="outline">
                {formatLocation(candidate.location)}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="font-semibold text-muted-foreground">Email</h3>
              <p className="mt-1">
                <a
                  href={`mailto:${candidate.user.email}`}
                  className="text-primary hover:underline"
                >
                  {candidate.user.email}
                </a>
              </p>
            </div>
            {candidate.phone && (
              <div>
                <h3 className="font-semibold text-muted-foreground">Phone</h3>
                <p className="mt-1">
                  <a
                    href={`tel:${candidate.phone}`}
                    className="text-primary hover:underline"
                  >
                    {candidate.phone}
                  </a>
                </p>
              </div>
            )}
            {candidate.location && (
              <div>
                <h3 className="font-semibold text-muted-foreground">Location</h3>
                <p className="mt-1">{formatLocation(candidate.location)}</p>
              </div>
            )}
          </div>

          {candidate.skills.length > 0 && (
            <div>
              <h3 className="font-semibold text-muted-foreground">Skills</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {candidate.skills.map((skill, idx) => (
                  <Badge key={idx} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {candidate.education && (
            <div>
              <h3 className="font-semibold text-muted-foreground">Education</h3>
              <p className="mt-2 whitespace-pre-wrap text-gray-700">
                {candidate.education}
              </p>
            </div>
          )}

          {candidate.bio && (
            <div>
              <h3 className="font-semibold text-muted-foreground">About</h3>
              <p className="mt-2 whitespace-pre-wrap text-gray-700">
                {candidate.bio}
              </p>
            </div>
          )}

          {candidate.resumeUrl && (
            <div>
              <h3 className="font-semibold text-muted-foreground">Resume</h3>
              <a
                href={candidate.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center text-primary hover:underline"
              >
                View / Download Resume
              </a>
            </div>
          )}

          <div className="border-t pt-4 text-sm text-muted-foreground">
            Profile updated{" "}
            {new Date(candidate.updatedAt).toLocaleDateString()}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
