import { FileText, Minimize2, Combine, Image } from 'lucide-react';
import ToolCard from '../components/ToolCard';
import PrivacyNote from '../components/PrivacyNote';

export default function HomePage() {
  return (
    <div className="container py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <div className="mb-8 flex justify-center">
            <img
              src="/assets/generated/pdf-toolkit-hero.dim_1600x900.png"
              alt="PDF Toolkit"
              className="h-auto w-full max-w-2xl rounded-lg"
            />
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">Fast & Clean PDF Toolkit</h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Convert, compress, merge, and extract images from PDFs. All processing happens in your browser—no uploads,
            no storage, no hassle.
          </p>
        </div>

        <div className="mb-8">
          <PrivacyNote />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <ToolCard
            title="Convert to Word"
            description="Transform PDFs into editable Word documents"
            icon={FileText}
            href="/convert"
          />
          <ToolCard
            title="Compress PDF"
            description="Reduce file size while maintaining quality"
            icon={Minimize2}
            href="/compress"
          />
          <ToolCard title="Merge PDFs" description="Combine multiple PDFs into one file" icon={Combine} href="/merge" />
          <ToolCard
            title="Extract Images"
            description="Pull all images from your PDF files"
            icon={Image}
            href="/extract"
          />
        </div>
      </div>
    </div>
  );
}
