import { type AppType } from "next/dist/shared/lib/utils";
import Head from "next/head";

import "@/styles/globals.css";

import { IBM_Plex_Mono, Instrument_Sans, Instrument_Serif } from "next/font/google";
import { cn } from "@/lib/utils";

const instrumentSans = Instrument_Sans({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-sans",
});

const instrumentSerif = Instrument_Serif({
  display: "swap",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const plexMono = IBM_Plex_Mono({
  display: "swap",
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

const MyApp: AppType = ({ Component, pageProps }) => {
  return (
    <div
      lang={"en"}
      className={cn(instrumentSans.variable, instrumentSerif.variable, plexMono.variable, instrumentSans.className)}
    >
      <Head>
        <link rel="icon" type="image/png" href="/AbeerDas.png?v=3" />
        <link rel="shortcut icon" type="image/png" href="/AbeerDas.png?v=3" />
        <link rel="apple-touch-icon" sizes="180x180" href="/AbeerDas.png?v=3" />
        <link rel="icon" type="image/png" sizes="32x32" href="/AbeerDas.png?v=3" />
        <link rel="icon" type="image/png" sizes="16x16" href="/AbeerDas.png?v=3" />
        <link rel="apple-touch-icon" href="/AbeerDas.png?v=3" />
      </Head>
      <Component {...pageProps} />
    </div>
  );
};

export default MyApp;
