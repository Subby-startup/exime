import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#09090B] px-4 py-10">
      <SignIn />
    </div>
  );
}