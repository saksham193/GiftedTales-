import Link from "next/link";
import { Gift, Plus } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AdminPage() {
  return (
    <main className="min-h-svh bg-muted/30 px-5 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              GiftStory Admin
            </p>
            <h1 className="mt-1 text-3xl font-bold">Dashboard foundation</h1>
          </div>

          <Button disabled>
            <Plus className="mr-2 h-4 w-4" />
            Create gift
          </Button>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Total gifts</CardTitle>
              <CardDescription>Demo data</CardDescription>
            </CardHeader>
            <CardContent className="text-4xl font-bold">1</CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Published</CardTitle>
              <CardDescription>Recipient-accessible gifts</CardDescription>
            </CardHeader>
            <CardContent className="text-4xl font-bold">1</CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Drafts</CardTitle>
              <CardDescription>Unfinished gifts</CardDescription>
            </CardHeader>
            <CardContent className="text-4xl font-bold">0</CardContent>
          </Card>
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5" />
              Demo birthday gift
            </CardTitle>
            <CardDescription>
              Database-backed gift management will be implemented later.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Link
              className={buttonVariants({ variant: "outline" })}
              href="/gift/demo-birthday"
            >
              Open recipient view
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
