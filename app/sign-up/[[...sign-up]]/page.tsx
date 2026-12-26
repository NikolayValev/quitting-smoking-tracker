import { SkyScreen } from "@/components/sky"
import { SignUp } from '@clerk/nextjs';

export default function SignUpPage() {
  return (
    <SkyScreen>
      <SignUp />
    </SkyScreen>
  );
}
