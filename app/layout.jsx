import "./page.css";

export const metadata = {
  title: "Монгол Ондоошил",
  description: "Монгол өв соёлын сургалтын систем",
};

export default function RootLayout({ children }) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
