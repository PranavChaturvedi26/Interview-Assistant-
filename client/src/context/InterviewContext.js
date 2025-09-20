import React, { createContext, useState, useContext } from 'react';

const InterviewContext = createContext();

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (!context) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
};

export const InterviewProvider = ({ children }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [resume, setResume] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [report, setReport] = useState(null);
  const [interviewType, setInterviewType] = useState('behavioral');

  const resetInterview = () => {
    setJobDescription('');
    setResume(null);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setReport(null);
    setInterviewType('behavioral');
  };

  const value = {
    jobDescription,
    setJobDescription,
    resume,
    setResume,
    questions,
    setQuestions,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    answers,
    setAnswers,
    report,
    setReport,
    interviewType,
    setInterviewType,
    resetInterview
  };

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
};