import { SkyScreen } from "@/components/sky"
import { SignIn } from '@clerk/nextjs';

export default function SignInPage() {
  return (
    <SkyScreen>
      <SignIn />
    </SkyScreen>
  );
}
