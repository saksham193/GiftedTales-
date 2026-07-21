import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const templates = [
  {
    name: "Magical Night",
    occasion: "Birthday",
    description: "Stars, sparkles, soft lights and cinematic surprises.",
  },
  {
    name: "Soft Pastel",
    occasion: "Friendship",
    description: "Warm colours, polaroids and meaningful memories.",
  },
  {
    name: "Elegant Dark",
    occasion: "Anniversary",
    description: "A refined romantic layout with premium typography.",
  },
];

export default function TemplatesPage() {
  return (
    <main className="mx-auto min-h-svh max-w-6xl px-5 py-20">
      <Badge variant="secondary">Coming in a later milestone</Badge>

      <h1 className="mt-5 text-4xl font-bold">Gift templates</h1>

      <p className="mt-3 max-w-2xl text-muted-foreground">
        These templates currently act as placeholders for our first reusable
        theme system.
      </p>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {templates.map((template) => (
          <Card key={template.name}>
            <CardHeader>
              <p className="text-sm text-muted-foreground">
                {template.occasion}
              </p>
              <CardTitle>{template.name}</CardTitle>
              <CardDescription>{template.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </main>
  );
}