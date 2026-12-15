import "./globals.css";

export const metadata = {
  title: "InstaBrief — Instagram Reel & Post Summary Dashboard",
  description: "Paste any Instagram Reel URL to extract details, generate a structured brief, and save it to your dashboard."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased selection:bg-fuchsia-500/30 selection:text-fuchsia-200">
        {children}
      </body>
    </html>
  );
}
