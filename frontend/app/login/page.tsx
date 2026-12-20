import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">Admin login</h1>
      {/* LoginForm reads ?next= from the URL, which is only known at request time. */}
      <Suspense fallback={<p>Loading...</p>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
