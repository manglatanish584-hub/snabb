import '../styles/index.css';


export type Metadata = {
    title: string;
    description: string;
  };

  export const metadata: Metadata = {
    title: 'Next.js App',
    description: 'Created with vite2next',
  };
  export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background">
        {children}
      </body>
    </html>
  );
}