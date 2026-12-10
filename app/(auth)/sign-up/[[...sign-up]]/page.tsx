import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#09090B] px-4 py-10">
      <SignUp />
    </div>
  );
}