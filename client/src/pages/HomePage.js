import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterview } from '../context/InterviewContext';
import { FaUpload, FaBriefcase, FaRocket } from 'react-icons/fa';
import { HomePageSkeleton } from '../components/Skeleton';

const HomePage = () => {
  const navigate = useNavigate();
  const { 
    jobDescription, 
    setJobDescription, 
    setResume,
    setInterviewType 
  } = useInterview();
  
  const [localJD, setLocalJD] = useState(jobDescription);
  const [resumeFile, setResumeFile] = useState(null);
  const [selectedType, setSelectedType] = useState('behavioral');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [initialLoading, setInitialLoading] = useState(false);

  const handleResumeUpload = (e) => {
    const file = e.target.files[0];
    if (file && (file.type === 'application/pdf' || file.type === 'text/plain')) {
      setResumeFile(file);
      setError('');
    } else {
      setError('Please upload a PDF or text file');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!localJD.trim()) {
      setError('Please enter a job description');
      return;
    }
    
    if (!resumeFile) {
      setError('Please upload your resume');
      return;
    }

    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('jobDescription', localJD);
    formData.append('resume', resumeFile);
    formData.append('interviewType', selectedType);

    try {
      const response = await fetch('http://localhost:5000/api/prepare-interview', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to prepare interview');
      }

      const data = await response.json();
      
      setJobDescription(localJD);
      setResume(resumeFile);
      setInterviewType(selectedType);
      
      navigate('/interview', { state: { questions: data.questions } });
    } catch (err) {
      setError('Failed to prepare interview. Please try again.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return <HomePageSkeleton />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-4xl w-full animate-fade-in">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <FaRocket className="text-indigo-500" />
            AI Interview Assistant
          </h1>
          <p className="text-gray-600 text-lg">
            Prepare for your dream job with AI-powered interview practice
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-2">
            <label htmlFor="jobDescription" className="font-semibold text-gray-700 flex items-center gap-2">
              <FaBriefcase className="text-indigo-500 text-xl" />
              Job Description
            </label>
            <textarea
              id="jobDescription"
              className="w-full p-4 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none transition-colors resize-vertical"
              placeholder="Paste the job description here..."
              value={localJD}
              onChange={(e) => setLocalJD(e.target.value)}
              rows={8}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="resume" className="font-semibold text-gray-700 flex items-center gap-2">
              <FaUpload className="text-indigo-500 text-xl" />
              Upload Resume
            </label>
            <div className="relative">
              <input
                type="file"
                id="resume"
                className="absolute opacity-0 w-full h-full cursor-pointer"
                accept=".pdf,.txt"
                onChange={handleResumeUpload}
                required
              />
              <label htmlFor="resume" className="block p-4 border-2 border-dashed border-indigo-400 rounded-lg text-center text-gray-600 bg-gray-50 cursor-pointer hover:bg-indigo-50 transition-colors">
                {resumeFile ? resumeFile.name : 'Choose PDF or TXT file'}
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-semibold text-gray-700">Interview Type</label>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-8">
              <label className="flex items-center gap-2 cursor-pointer text-gray-700">
                <input
                  type="radio"
                  name="interviewType"
                  value="behavioral"
                  checked={selectedType === 'behavioral'}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-5 h-5 text-indigo-600 cursor-pointer"
                />
                <span>Behavioral</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-gray-700">
                <input
                  type="radio"
                  name="interviewType"
                  value="technical"
                  checked={selectedType === 'technical'}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-5 h-5 text-indigo-600 cursor-pointer"
                />
                <span>Technical</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-gray-700">
                <input
                  type="radio"
                  name="interviewType"
                  value="role-specific"
                  checked={selectedType === 'role-specific'}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-5 h-5 text-indigo-600 cursor-pointer"
                />
                <span>Role-Specific</span>
              </label>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg text-center">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="w-full bg-gradient-primary text-white py-4 px-6 rounded-lg text-lg font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? 'Preparing Interview...' : 'Start Interview Practice'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default HomePage;