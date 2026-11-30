"use client";

import { getReviews } from "@/actions/review/get";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableHead,
} from "@/components/ui/table";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Review } from "@prisma/client";
import { useDebounce } from "use-debounce";
import ReviewViewWrapper from "../../../_components/review-view-wrapper";
import { Button } from "@/components/ui/button";

type Props = {
  projectId: string;
};

function Reviews({ projectId }: Props) {
  const [page, setPage] = useState<number>(1);
  const [query, setQuery] = useState<string>("");
  const [debouncedQuery] = useDebounce(query, 400);

  const {
    data,
    isLoading,
    error,
  }: UseQueryResult<
    { reviews: Review[]; hasNextPage: boolean; totalPages: number },
    Error
  > = useQuery({
    queryKey: ["posts", projectId, page, debouncedQuery],
    queryFn: () => getReviews(projectId, debouncedQuery, page),
  });

  if (error) return <div>Error: {error.message}</div>;

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setPage(1);
  };

  return (
    <div className="pt-6">
      <Breadcrumb className="mx-1">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href={`/dashboard/project/${projectId}`}>
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Reviews</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="pt-6">
        <Input
          type="text"
          value={query}
          onChange={handleQueryChange}
          placeholder="Search reviews..."
          className="max-w-sm mb-4 mx-1"
        />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Review</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">View</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center p-6 text-muted-foreground"
                >
                  Loading reviews…
                </TableCell>
              </TableRow>
            ) : data && data.reviews && data.reviews.length > 0 ? (
              data.reviews.map((review) => (
                <TableRow key={review.id}>
                  <TableCell>{review.name || "N/A"}</TableCell>
                  <TableCell>{review.email || "N/A"}</TableCell>
                  <TableCell className="tabular-nums">{review.rating || "N/A"}</TableCell>
                  <TableCell className="overflow-hidden">
                    <span className="line-clamp-1 max-w-xs">
                      {review.description || "N/A"}
                    </span>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {review.createdAt
                      ? new Date(review.createdAt).toLocaleDateString()
                      : "N/A"}
                  </TableCell>
                  <TableCell className="text-right">
                    <ReviewViewWrapper review={review}>
                      <Button variant={"secondary"} size={"sm"}>
                        View
                      </Button>
                    </ReviewViewWrapper>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-10 text-muted-foreground"
                >
                  {debouncedQuery
                    ? `No reviews match "${debouncedQuery}".`
                    : "No reviews yet. Share your review link to start collecting feedback."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {!isLoading &&
        data?.totalPages &&
        data.totalPages > 0 &&
        data.reviews.length > 0 ? (
          <nav
            aria-label="Pagination"
            className="mt-4 flex items-center justify-center gap-3"
          >
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
            >
              <ChevronLeft />
              Previous
            </Button>
            <span className="text-sm text-muted-foreground tabular-nums">
              Page {page} of {data.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={!data.hasNextPage}
              onClick={() => handlePageChange(page + 1)}
            >
              Next
              <ChevronRight />
            </Button>
          </nav>
        ) : null}
      </div>
    </div>
  );
}

export default Reviews;
