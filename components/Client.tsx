"use client";
import dynamic from "next/dynamic";
// The story is built from live browser fetches, so it renders on the client only.
const WrappedApp = dynamic(() => import("./WrappedApp"), { ssr: false, loading: () => <p className="boot">Loading</p> });
export default function Client() {
  return <WrappedApp />;
}
