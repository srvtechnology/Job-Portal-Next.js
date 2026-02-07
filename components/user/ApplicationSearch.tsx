"use client";

import { useState, useMemo, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatLocation } from "@/lib/utils";
import LocationDropdown from "@/components/user/LocationDropdown";

interface ApplicationWithJob {
  id: string;
  status: string;
  appliedAt: Date;
  coverLetter: string | null;
  job: {
    id: string;
    title: string;
    description: string;
    location: string;
    category: string;
    status: string;
    employer: {
      companyName: string;
    };
  };
}

interface ApplicationSearchProps {
  initialApplications: ApplicationWithJob[];
}

interface CategoryOption {
  id: string;
  name: string;
  status: string;
}

function matchLocation(locationFilter: string, jobLocation: string): boolean {
  try {
    const locationData = JSON.parse(locationFilter);
    try {
      const jobLoc = JSON.parse(jobLocation);
      if (locationData.city?.trim()) {
        return !!(
          jobLoc.city &&
          jobLoc.city.toLowerCase() === locationData.city.toLowerCase()
        );
      }
      if (locationData.state?.trim()) {
        return !!(
          jobLoc.state &&
          jobLoc.state.toLowerCase() === locationData.state.toLowerCase()
        );
      }
      if (locationData.country?.trim()) {
        return !!(
          jobLoc.country &&
          jobLoc.country.toLowerCase() === locationData.country.toLowerCase()
        );
      }
    } catch {
      const formatted = formatLocation(locationFilter);
      return jobLocation.toLowerCase().includes(formatted.toLowerCase());
    }
  } catch {
    return jobLocation.toLowerCase().includes(locationFilter.toLowerCase());
  }
  return false;
}

export default function ApplicationSearch({
  initialApplications,
}: ApplicationSearchProps) {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("all");
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetch("/api/categories?activeOnly=true")
      .then((res) => res.json())
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => setCategories([]));
  }, []);

  const filteredApplications = useMemo(() => {
    let filtered = [...initialApplications];

    if (search.trim()) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (app) =>
          app.job.title.toLowerCase().includes(searchLower) ||
          (app.job.description &&
            app.job.description.toLowerCase().includes(searchLower))
      );
    }

    if (category && category !== "all") {
      filtered = filtered.filter((app) => app.job.category === category);
    }

    if (location.trim()) {
      filtered = filtered.filter((app) =>
        matchLocation(location, app.job.location)
      );
    }

    return filtered;
  }, [initialApplications, search, category, location]);

  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginated = filteredApplications.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const handleFilterChange = () => setCurrentPage(1);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                placeholder="Search by job title..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  handleFilterChange();
                }}
                onKeyDown={(e) => e.key === "Enter" && handleFilterChange()}
              />
              <Select
                value={category}
                onValueChange={(value) => {
                  setCategory(value);
                  handleFilterChange();
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.name}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <LocationDropdown
                value={location}
                onChange={(value) => {
                  setLocation(value);
                  handleFilterChange();
                }}
              />
            </div>
            <Button size="sm" onClick={handleFilterChange}>
              Search
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {paginated.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-gray-500">
                No applications match your filters. Try adjusting your search.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <p className="text-sm text-gray-600">
              Found {filteredApplications.length} application
              {filteredApplications.length !== 1 ? "s" : ""}
            </p>
            {paginated.map((application) => (
              <Card key={application.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <Link href={`/user/jobs/${application.job.id}`}>
                        <h3 className="text-xl font-semibold hover:text-blue-600">
                          {application.job.title}
                        </h3>
                      </Link>
                      <p className="mt-1 text-gray-600">
                        {application.job.employer.companyName}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Badge variant="outline">
                          {formatLocation(application.job.location)}
                        </Badge>
                        <Badge variant="outline">{application.job.category}</Badge>
                        {(application.job.status === "PAUSED" || application.job.status === "CLOSED") && (
                          <Badge variant="secondary" className="text-xs">
                            {application.job.status === "PAUSED"
                              ? "Job paused"
                              : "Job closed"}
                          </Badge>
                        )}
                      </div>
                      <p className="mt-2 text-sm text-gray-500">
                        Applied on{" "}
                        {new Date(application.appliedAt).toLocaleDateString()}
                      </p>
                      {application.coverLetter && (
                        <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                          {application.coverLetter}
                        </p>
                      )}
                    </div>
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
                  </div>
                </CardContent>
              </Card>
            ))}
          </>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Previous
          </Button>
          <span className="flex items-center px-4">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
