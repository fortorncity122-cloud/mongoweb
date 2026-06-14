import "./globals.css";

export const metadata = {
  title: "Trademark Data Search",
  description: "Search trademark records stored in MongoDB Atlas.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
