import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterview } from '../context/InterviewContext';
import { FaTrophy, FaChartBar, FaLightbulb, FaRedo, FaDownload, FaStar } from 'react-icons/fa';
import { ReportSkeleton } from '../components/Skeleton';

const ReportPage = () => {
  const navigate = useNavigate();
  const { report, answers, questions, resetInterview } = useInterview();
  const [overallScore, setOverallScore] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    
    // Simulate loading time
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);
    
    if (!report && answers.length === 0) {
      const mockReport = {
        overallScore: 78,
        strengths: [
          "Clear communication and structured answers",
          "Good use of specific examples",
          "Demonstrated technical knowledge",
          "Strong problem-solving approach"
        ],
        weaknesses: [
          "Could provide more quantifiable results",
          "Some answers were too lengthy",
          "Limited discussion of team collaboration"
        ],
        questionScores: [
          { questionId: 1, score: 85, feedback: "Excellent introduction with relevant background" },
          { questionId: 2, score: 75, feedback: "Good motivation but could show deeper company knowledge" },
          { questionId: 3, score: 74, feedback: "Solid example but lacked specific metrics" }
        ],
        recommendations: [
          "Practice the STAR method for behavioral questions",
          "Research the company's recent projects and initiatives",
          "Prepare 2-3 quantifiable achievements to discuss",
          "Work on conciseness while maintaining detail"
        ]
      };
      setOverallScore(mockReport.overallScore);
      clearTimeout(timer);
      setLoading(false);
      return;
    }

    if (report) {
      setOverallScore(report.overallScore);
      clearTimeout(timer);
      setLoading(false);
    }
    
    return () => clearTimeout(timer);
  }, [report, answers]);

  const getScoreColor = (score) => {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#FF9800';
    return '#f44336';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 60) return 'Average';
    return 'Needs Improvement';
  };

  const handleStartNew = () => {
    resetInterview();
    navigate('/');
  };

  const handleDownloadReport = () => {
    const reportContent = `
Interview Performance Report
============================

Overall Score: ${overallScore}/100 (${getScoreLabel(overallScore)})

Strengths:
${(report?.strengths || []).map((s, i) => `${i + 1}. ${s}`).join('\n')}

Areas for Improvement:
${(report?.weaknesses || []).map((w, i) => `${i + 1}. ${w}`).join('\n')}

Question-by-Question Performance:
${(report?.questionScores || []).map((q, i) => 
  `Q${i + 1}: Score ${q.score}/100 - ${q.feedback}`
).join('\n')}

Recommendations:
${(report?.recommendations || []).map((r, i) => `${i + 1}. ${r}`).join('\n')}
    `;

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'interview-report.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const mockReport = report || {
    overallScore: 78,
    strengths: [
      "Clear communication and structured answers",
      "Good use of specific examples",
      "Demonstrated technical knowledge",
      "Strong problem-solving approach"
    ],
    weaknesses: [
      "Could provide more quantifiable results",
      "Some answers were too lengthy",
      "Limited discussion of team collaboration"
    ],
    questionScores: [
      { questionId: 1, score: 85, feedback: "Excellent introduction with relevant background" },
      { questionId: 2, score: 75, feedback: "Good motivation but could show deeper company knowledge" },
      { questionId: 3, score: 74, feedback: "Solid example but lacked specific metrics" }
    ],
    recommendations: [
      "Practice the STAR method for behavioral questions",
      "Research the company's recent projects and initiatives",
      "Prepare 2-3 quantifiable achievements to discuss",
      "Work on conciseness while maintaining detail"
    ]
  };

  if (loading) {
    return (
      <div className="min-h-screen p-8 flex justify-center">
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-7xl w-full">
          <ReportSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 flex justify-center">
      <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-7xl w-full animate-fade-in-up">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 flex items-center justify-center gap-4">
            <FaTrophy className="text-yellow-500 animate-bounce-slow" />
            Interview Performance Report
          </h1>
        </header>

        <div className="flex flex-col items-center mb-12">
          <div className="w-48 h-48 border-8 rounded-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 animate-spin-once" 
               style={{ borderColor: getScoreColor(overallScore) }}>
            <div className="text-6xl font-bold text-gray-800">{overallScore}</div>
            <div className="text-xl text-gray-600 font-semibold">{getScoreLabel(overallScore)}</div>
          </div>
          <div className="flex gap-2 mt-4 text-3xl">
            {[1, 2, 3, 4, 5].map((star) => (
              <FaStar 
                key={star} 
                className={star <= Math.round(overallScore / 20) ? 'text-yellow-500' : 'text-gray-300'} 
              />
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-gray-50 p-6 rounded-xl shadow-md border-l-4 border-green-500">
            <h2 className="text-2xl text-gray-800 mb-6 flex items-center gap-2">
              <FaChartBar className="text-indigo-500" />
              Strengths
            </h2>
            <ul className="space-y-2">
              {mockReport.strengths.map((strength, index) => (
                <li key={index} className="p-3 bg-white rounded-lg relative pl-8 text-gray-700">
                  <span className="absolute left-3 text-green-500 font-bold">✓</span>
                  {strength}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gray-50 p-6 rounded-xl shadow-md border-l-4 border-orange-500">
            <h2 className="text-2xl text-gray-800 mb-6 flex items-center gap-2">
              <FaLightbulb className="text-indigo-500" />
              Areas for Improvement
            </h2>
            <ul className="space-y-2">
              {mockReport.weaknesses.map((weakness, index) => (
                <li key={index} className="p-3 bg-white rounded-lg relative pl-8 text-gray-700">
                  <span className="absolute left-2 bg-orange-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">!</span>
                  {weakness}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl text-gray-800 text-center mb-8">Question-by-Question Performance</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockReport.questionScores.map((score, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-semibold text-gray-600">Question {index + 1}</span>
                  <span 
                    className="text-xl font-bold" 
                    style={{ color: getScoreColor(score.score) }}
                  >
                    {score.score}/100
                  </span>
                </div>
                <div className="h-2 bg-gray-200 rounded mb-4 overflow-hidden">
                  <div 
                    className="h-full rounded transition-all duration-1000" 
                    style={{ 
                      width: `${score.score}%`,
                      backgroundColor: getScoreColor(score.score)
                    }}
                  />
                </div>
                <p className="text-gray-600 leading-relaxed">{score.feedback}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl text-gray-800 text-center mb-8">Recommendations for Improvement</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {mockReport.recommendations.map((recommendation, index) => (
              <div key={index} className="bg-gradient-primary text-white p-6 rounded-xl relative pl-12">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-white text-indigo-600 rounded-full flex items-center justify-center font-bold">
                  {index + 1}
                </div>
                <p className="leading-relaxed">{recommendation}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button 
            className="px-8 py-4 bg-green-500 text-white rounded-full text-lg font-semibold hover:bg-green-600 hover:-translate-y-0.5 hover:shadow-lg transition-all flex items-center justify-center gap-2"
            onClick={handleDownloadReport}
          >
            <FaDownload /> Download Report
          </button>
          <button 
            className="px-8 py-4 bg-gradient-primary text-white rounded-full text-lg font-semibold hover:-translate-y-0.5 hover:shadow-lg transition-all flex items-center justify-center gap-2"
            onClick={handleStartNew}
          >
            <FaRedo /> Start New Interview
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportPage;