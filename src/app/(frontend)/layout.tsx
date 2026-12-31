import React from "react";

import { Roboto_Serif, Inter } from "next/font/google";

const robotoserif = Roboto_Serif({
  subsets: ["latin"],
  variable: "--font-robotoserif",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
});
export const metadata = {
  description: "Andrew Chen's Portfolio ",
  title: "Andrew Chen",
  icons: {
    icon: "/pfp.png",
  },
};

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props;

  return (
    <html lang="en" className={`${robotoserif.variable} ${inter.variable}`}>
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
