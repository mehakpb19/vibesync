"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
export default function Page() {
  const router = useRouter();
  useEffect(() => {
    const roomId = localStorage.getItem("roomid");
    if (roomId) {
      router.push(`/${roomId}`);
    } else {
      router.push("/login");
    }
  }, [router]);
  return <></>;
}