import { InterviewReport } from "@/features/interview/components/InterviewReport";

async function getReportData(id: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'}/api/reports/${id}`, {
    cache: 'no-store'
  });
  if (!res.ok) return null;
  return res.json();
}

export default async function ReportPage({ params }: { params: { id: string } }) {
  const data = await getReportData(params.id);

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center">
          <h1 className="text-2xl font-black mb-2">Report Not Found</h1>
          <p className="text-zinc-500">The requested interview debrief does not exist or is still processing.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-300 py-12">
      <InterviewReport data={data} />
    </div>
  );
}
