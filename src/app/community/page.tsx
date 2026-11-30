import type { Metadata } from "next";
import CommunityStudio from "@/components/community/CommunityStudio";

export const metadata: Metadata = {
  title: "Community Studio | Kenneth Bitun",
  description: "Explore Kenneth Bitun's 3D community studio. Inspect projects in the Project Lab, visit the Arcade, and wave at other visitors.",
};

export default function CommunityPage() {
  return (
    <div className="min-h-screen py-8 px-4 sm:px-8">
      <CommunityStudio />
    </div>
  );
}
