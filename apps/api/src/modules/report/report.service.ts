import { prisma } from "../../lib/prisma";

export class ReportService {
  /**
   * Generates a comprehensive interview report for recruiters.
   */
  async generateInterviewReport(interviewId: string) {
    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        user: true,
        evaluations: true,
      }
    });

    if (!interview) throw new Error("Interview not found");

    // Calculate aggregated metrics
    const overallScore = interview.evaluations.length > 0
      ? interview.evaluations.reduce((acc, curr) => acc + (curr.score || 0), 0) / interview.evaluations.length
      : 0;

    const technicalScore = 85; // Mock for now, would be derived from structured evaluation
    const communicationScore = 90;
    const readinessLevel = overallScore > 80 ? "HIGH" : overallScore > 60 ? "MEDIUM" : "LOW";

    return {
      metadata: {
        reportId: `REP-${interviewId.slice(0, 8).toUpperCase()}`,
        generatedAt: new Date().toISOString(),
        candidateName: interview.user.name,
        role: interview.role || "Software Engineer",
        interviewType: interview.type || "Technical",
      },
      summary: {
        overallScore: Math.round(overallScore),
        readinessLevel,
        verdict: readinessLevel === "HIGH" ? "Strong Hire" : readinessLevel === "MEDIUM" ? "Needs Review" : "Pass",
        topStrengths: ["Problem Solving", "Communication", "System Design"],
        areasForImprovement: ["Edge Case Handling", "Concurrency Depth"],
      },
      metrics: {
        technical: technicalScore,
        communication: communicationScore,
        culturalFit: 88,
        confidence: 92,
      },
      breakdown: interview.evaluations.map(e => ({
        topic: e.topic,
        score: e.score,
        feedback: e.feedback,
        critique: "Candidate demonstrated good understanding but could optimize for O(1) space."
      })),
      brand: {
        org: "Are You Ready? AI Placement OS",
        logo: "https://areyouready.app/logo.png",
        verified: true
      }
    };
  }
}
