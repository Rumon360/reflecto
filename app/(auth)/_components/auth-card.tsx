import Logo from "@/components/logo";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

type AuthCardProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <Card className="w-full max-w-md shadow-lg mx-4">
      <CardHeader>
        <Logo className="text-2xl border-b pb-2" />
        <h1 className="text-2xl font-bold mt-4">{title}</h1>
        {description && (
          <p className="text-muted-foreground mt-1">{description}</p>
        )}
      </CardHeader>
      <CardContent>
        {children}
        {footer && (
          <div className="mt-6 text-sm text-muted-foreground space-y-1">
            {footer}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default AuthCard;
