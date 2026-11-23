import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, Spinner } from "@/components/ui";
import { ProfileView } from "./profile-view";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return (
    <div className="flex-1 bg-sand"><Container className="max-w-3xl py-12">
      <Suspense fallback={<div className="grid h-64 place-items-center"><Spinner /></div>}>
        <ProfileView />
      </Suspense>
    </Container></div>
  );
}
