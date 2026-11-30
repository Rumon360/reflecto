import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

function SubmitButton({
  loading,
  children,
}: {
  loading: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button type="submit" className="w-full" disabled={loading}>
      {loading ? (
        <span className="flex items-center">
          <Loader2 className="animate-spin mr-2 h-4 w-4" />
          Please wait...
        </span>
      ) : (
        children
      )}
    </Button>
  );
}

export default SubmitButton;
