import { useEffect } from "react";
import Head from "next/head";
import Portfolio from "@/gaze/Portfolio";
import { activateGaze } from "@/gaze/activate";
import { bio } from "@/gaze/content";

export default function Home() {
  useEffect(() => {
    const root = document.getElementById("gaze");
    if (root) return activateGaze(root);
  }, []);
  return (
    <>
      <Head>
        <title>Abeer Das · AI engineering and product</title>
        <meta name="description" content={bio} />
        <meta name="theme-color" content="#ffffff" />
        <link
          rel="preload"
          href="/gaze/instrument-serif.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </Head>
      <Portfolio />
    </>
  );
}
