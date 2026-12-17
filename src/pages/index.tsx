import { useEffect, useState } from "react";
import Head from "next/head";
import Portfolio from "@/gaze/Portfolio";
import { activateGaze } from "@/gaze/activate";
import { bio } from "@/gaze/content";
import AdminModal from "@/components/AdminModal";
import { CONFIG, loadResumeUrl, updateResumeUrl } from "@/lib/utils";

function refreshLinks() {
  document
    .querySelectorAll<HTMLAnchorElement>("#gaze [data-resume]")
    .forEach((a) => {
      a.href = CONFIG.resume.url;
    });
}

export default function Home() {
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    const root = document.getElementById("gaze");
    if (!root) return;
    const deactivate = activateGaze(root);
    void loadResumeUrl().then(refreshLinks);
    const title = root.querySelector("h1");
    function openAdmin(e: MouseEvent) {
      if (e.detail === 3) setAdmin(true);
    }
    title?.addEventListener("click", openAdmin);
    return () => {
      deactivate();
      title?.removeEventListener("click", openAdmin);
    };
  }, []);
  return (
    <>
      <Head>
        <title>Abeer Das · AI &amp; product engineering</title>
        <meta name="description" content={bio} />
        <meta name="theme-color" content="#fdfcf9" />
        <link
          rel="preload"
          href="/gaze/instrument-serif.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </Head>
      <Portfolio />
      {admin && (
        <AdminModal
          onClose={() => setAdmin(false)}
          onUpdateResume={async (url, password) => {
            const result = await updateResumeUrl(url, password);
            if (result.success) refreshLinks();
            return result;
          }}
        />
      )}
    </>
  );
}
