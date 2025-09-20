import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useInterview } from '../context/InterviewContext';
import { FaMicrophone, FaStop, FaArrowRight, FaPlay, FaPause, FaExclamationCircle } from 'react-icons/fa';
import { AudioValidation } from '../utils/audioUtils';
import TranscriptDisplay from '../components/TranscriptDisplay';
import { QuestionSkeleton } from '../components/Skeleton';

const InterviewPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { 
    currentQuestionIndex,
    setCurrentQuestionIndex,
    setQuestions,
    answers,
    setAnswers,
    setReport
  } = useInterview();

  const [questions, setLocalQuestions] = useState([]);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [audioError, setAudioError] = useState('');
  const [showTranscript, setShowTranscript] = useState(true);
  const [questionsLoading, setQuestionsLoading] = useState(true);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioRef = useRef(null);
  const timerIntervalRef = useRef(null);

  useEffect(() => {
    setQuestionsLoading(true);
    
    if (location.state?.questions) {
      setLocalQuestions(location.state.questions);
      setQuestions(location.state.questions);
      setQuestionsLoading(false);
    } else {
      const mockQuestions = [
        {
          id: 1,
          question: "Tell me about yourself and your background.",
          type: "behavioral",
          rubric: {
            excellent: "Clear, concise introduction with relevant experience",
            good: "Good overview with some relevant details",
            average: "Basic introduction with limited details",
            poor: "Unclear or irrelevant introduction"
          }
        },
        {
          id: 2,
          question: "Why are you interested in this position?",
          type: "behavioral",
          rubric: {
            excellent: "Demonstrates deep understanding of role and company",
            good: "Shows good research and genuine interest",
            average: "Basic understanding of the role",
            poor: "Generic or unclear motivation"
          }
        },
        {
          id: 3,
          question: "Describe a challenging project you worked on.",
          type: "behavioral",
          rubric: {
            excellent: "Clear problem, action, and impact with specific details",
            good: "Good story structure with relevant details",
            average: "Basic description with some details",
            poor: "Vague or incomplete description"
          }
        }
      ];
      setLocalQuestions(mockQuestions);
      setQuestions(mockQuestions);
      setQuestionsLoading(false);
    }
  }, [location.state, setQuestions]);

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      setAudioError('');
      
      // Check microphone permissions first
      const permissionResult = await AudioValidation.requestMicrophoneAccess();
      if (permissionResult.error) {
        setAudioError(permissionResult.error);
        return;
      }

      const stream = permissionResult.stream;
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        // Validate audio before setting
        const validation = await AudioValidation.validateAudioBlob(audioBlob);
        if (!validation.isValid) {
          setAudioError(validation.error);
          return;
        }
        
        setAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
        
        // Generate mock transcript (in real app, this would come from API)
        generateMockTranscript();
      };

      mediaRecorderRef.current.start(1000); // Collect data every second
      setIsRecording(true);

      setTimer(0);
      timerIntervalRef.current = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      setAudioError('Unable to access microphone. Please check your permissions and try again.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    }
  };

  const generateMockTranscript = () => {
    // Mock transcript generation - in real app, this would be done by backend
    const mockTranscripts = [
      "Thank you for the question. In my previous role as a software developer, I worked on several challenging projects that helped me grow professionally. One particular project that stands out was when I had to develop a real-time data processing system for our client. The main challenge was handling large volumes of data while maintaining low latency. I approached this by implementing efficient algorithms and optimizing database queries. The result was a 40% improvement in processing speed, which significantly enhanced user experience.",
      "I'm interested in this position because it aligns perfectly with my career goals and technical expertise. Your company's commitment to innovation and cutting-edge technology is something that really excites me. I've been following your recent projects, particularly the work in artificial intelligence and machine learning. I believe my background in software development and my passion for solving complex problems would make me a valuable addition to your team.",
      "One of the most challenging projects I worked on was developing a microservices architecture for an e-commerce platform. The main challenges were ensuring data consistency across services, implementing proper error handling, and managing service communication. I used tools like Docker for containerization, Kubernetes for orchestration, and implemented circuit breakers for fault tolerance. Through careful planning and iterative development, we successfully migrated from a monolithic architecture to microservices, resulting in improved scalability and maintainability."
    ];
    
    setTimeout(() => {
      setTranscript(mockTranscripts[currentQuestionIndex] || mockTranscripts[0]);
    }, 1000);
  };

  const playRecording = () => {
    if (audioBlob && !isPlaying) {
      const audioUrl = URL.createObjectURL(audioBlob);
      audioRef.current = new Audio(audioUrl);
      audioRef.current.play();
      setIsPlaying(true);

      audioRef.current.onended = () => {
        setIsPlaying(false);
      };
    }
  };

  const stopPlayback = () => {
    if (audioRef.current && isPlaying) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const handleNextQuestion = async () => {
    if (!audioBlob) {
      setAudioError('Please record your answer before proceeding.');
      return;
    }

    // Final validation before submission
    const validation = await AudioValidation.validateAudioBlob(audioBlob);
    if (!validation.isValid) {
      setAudioError(validation.error);
      return;
    }

    setLoading(true);
    setAudioError('');

    const formData = new FormData();
    formData.append('audio', audioBlob, 'answer.webm');
    formData.append('question', questions[currentQuestionIndex].question);
    formData.append('rubric', JSON.stringify(questions[currentQuestionIndex].rubric));
    formData.append('questionIndex', currentQuestionIndex);
    formData.append('transcript', transcript);

    try {
      const response = await fetch('http://localhost:5000/api/submit-answer', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to submit answer');
      }

      const data = await response.json();
      
      const newAnswers = [...answers, {
        questionId: questions[currentQuestionIndex].id,
        audioBlob: audioBlob,
        transcript: transcript || data.transcript,
        score: data.score || Math.floor(Math.random() * 40) + 60, // Mock score
        feedback: data.feedback || 'Good response with clear structure and relevant examples.'
      }];
      setAnswers(newAnswers);

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        setAudioBlob(null);
        setTranscript('');
        setTimer(0);
      } else {
        await generateReport(newAnswers);
        navigate('/report');
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      setAudioError('Failed to submit answer. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async (allAnswers) => {
    try {
      const response = await fetch('http://localhost:5000/api/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ answers: allAnswers, questions }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate report');
      }

      const reportData = await response.json();
      setReport(reportData);
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 max-w-5xl w-full animate-slide-in">
        <div className="h-2 bg-gray-200 rounded-full mb-8 overflow-hidden">
          <div 
            className="h-full bg-gradient-primary transition-all duration-500 rounded-full" 
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        <div className="mb-8">
          <h2 className="text-indigo-500 text-xl mb-4">
            Question {currentQuestionIndex + 1} of {questions.length}
          </h2>
          {questionsLoading ? (
            <QuestionSkeleton />
          ) : questions[currentQuestionIndex] ? (
            <div className="bg-gray-50 p-6 rounded-xl border-l-4 border-indigo-500">
              <p className="text-xl text-gray-800 mb-4 leading-relaxed">
                {questions[currentQuestionIndex].question}
              </p>
              <span className="inline-block bg-indigo-500 text-white px-4 py-1 rounded-full text-sm capitalize">
                {questions[currentQuestionIndex].type}
              </span>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>Loading question...</p>
            </div>
          )}
        </div>

        <div className="text-center my-12">
          <div className="text-6xl font-bold text-gray-800 mb-8 font-mono">
            {formatTime(timer)}
          </div>

          <div className="flex justify-center gap-4 mb-8">
            {!isRecording && !audioBlob && (
              <button 
                className="px-8 py-4 bg-green-500 text-white rounded-full text-lg font-semibold hover:bg-green-600 hover:scale-105 transition-all flex items-center gap-2"
                onClick={startRecording}
              >
                <FaMicrophone /> Start Recording
              </button>
            )}

            {isRecording && (
              <button 
                className="px-8 py-4 bg-red-500 text-white rounded-full text-lg font-semibold animate-pulse-slow hover:bg-red-600 transition-all flex items-center gap-2"
                onClick={stopRecording}
              >
                <FaStop /> Stop Recording
              </button>
            )}

            {audioBlob && !isRecording && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {!isPlaying ? (
                  <button 
                    className="px-8 py-4 bg-blue-500 text-white rounded-full text-lg font-semibold hover:bg-blue-600 hover:scale-105 transition-all flex items-center gap-2"
                    onClick={playRecording}
                  >
                    <FaPlay /> Play Recording
                  </button>
                ) : (
                  <button 
                    className="px-8 py-4 bg-orange-500 text-white rounded-full text-lg font-semibold hover:bg-orange-600 hover:scale-105 transition-all flex items-center gap-2"
                    onClick={stopPlayback}
                  >
                    <FaPause /> Stop Playback
                  </button>
                )}
                <button 
                  className="px-8 py-4 bg-gray-500 text-white rounded-full text-lg font-semibold hover:bg-gray-600 hover:scale-105 transition-all"
                  onClick={() => {
                    setAudioBlob(null);
                    setTimer(0);
                  }}
                >
                  Re-record
                </button>
              </div>
            )}
          </div>

          {audioError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-center gap-2 text-red-700">
              <FaExclamationCircle className="flex-shrink-0" />
              <span>{audioError}</span>
            </div>
          )}

          <button 
            className="px-12 py-4 bg-gradient-primary text-white rounded-full text-lg font-semibold hover:shadow-lg hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            onClick={handleNextQuestion}
            disabled={!audioBlob || loading}
          >
            {loading ? 'Processing...' : 
             currentQuestionIndex < questions.length - 1 ? 
             'Next Question' : 'Finish Interview'}
            <FaArrowRight />
          </button>
        </div>

        {/* Transcript Display */}
        {(audioBlob || transcript) && (
          <TranscriptDisplay
            transcript={transcript}
            audioBlob={audioBlob}
            isVisible={showTranscript}
            onToggleVisibility={() => setShowTranscript(!showTranscript)}
            className="mt-8"
          />
        )}

        <div className="bg-indigo-50 p-6 rounded-xl mt-8">
          <h3 className="text-indigo-600 font-semibold mb-4">Tips:</h3>
          <ul className="space-y-2">
            <li className="relative pl-6 text-gray-700 before:content-['✓'] before:absolute before:left-0 before:text-indigo-600 before:font-bold">Speak clearly and at a moderate pace</li>
            <li className="relative pl-6 text-gray-700 before:content-['✓'] before:absolute before:left-0 before:text-indigo-600 before:font-bold">Structure your answer with a beginning, middle, and end</li>
            <li className="relative pl-6 text-gray-700 before:content-['✓'] before:absolute before:left-0 before:text-indigo-600 before:font-bold">Use specific examples when possible</li>
            <li className="relative pl-6 text-gray-700 before:content-['✓'] before:absolute before:left-0 before:text-indigo-600 before:font-bold">Keep your answer between 1-3 minutes</li>
            <li className="relative pl-6 text-gray-700 before:content-['✓'] before:absolute before:left-0 before:text-indigo-600 before:font-bold">Review your transcript before proceeding</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default InterviewPage;