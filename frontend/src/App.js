import React, { useState, useEffect } from 'react';
import './App.css';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Textarea } from './components/ui/textarea';
import { Badge } from './components/ui/badge';
import { Progress } from './components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Separator } from './components/ui/separator';
import { 
  User, 
  FileText, 
  Brain, 
  MessageSquare, 
  Award, 
  Briefcase, 
  Users, 
  BookOpen,
  Download,
  Plus,
  Trash2,
  Edit,
  Target,
  TrendingUp,
  Clock,
  CheckCircle,
  Star,
  Zap,
  ArrowRight,
  Sparkles,
  GraduationCap,
  Building
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [currentUser, setCurrentUser] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [currentResume, setCurrentResume] = useState(null);
  const [skillGapAnalysis, setSkillGapAnalysis] = useState(null);
  const [mockInterview, setMockInterview] = useState(null);
  const [aptitudeQuestions, setAptitudeQuestions] = useState([]);
  const [jobRecommendations, setJobRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  // Initialize demo user
  useEffect(() => {
    const demoUser = {
      id: 'demo-user-123',
      name: 'Alex Johnson',
      email: 'alex.johnson@email.com',
      skills: ['JavaScript', 'React', 'Python', 'SQL'],
      interests: ['Web Development', 'Data Science', 'AI/ML'],
      preferred_roles: ['Frontend Developer', 'Full Stack Developer', 'Data Analyst']
    };
    setCurrentUser(demoUser);
    fetchUserResumes(demoUser.id);
    fetchJobRecommendations(demoUser.id);
  }, []);

  const fetchUserResumes = async (userId) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/users/${userId}/resumes`);
      const data = await response.json();
      setResumes(data);
    } catch (error) {
      console.error('Error fetching resumes:', error);
      setResumes([]);
    }
  };

  const fetchJobRecommendations = async (userId) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/jobs/recommendations?user_id=${userId}`);
      const data = await response.json();
      setJobRecommendations(data);
    } catch (error) {
      console.error('Error fetching job recommendations:', error);
    }
  };

  const createResume = async () => {
    if (!currentUser) return;
    
    const newResume = {
      user_id: currentUser.id,
      title: 'New Resume',
      sections: [
        {
          type: 'personal',
          content: {
            name: currentUser.name,
            email: currentUser.email,
            phone: '',
            location: '',
            summary: ''
          }
        },
        {
          type: 'experience',
          content: {
            positions: []
          }
        },
        {
          type: 'education',
          content: {
            degrees: []
          }
        },
        {
          type: 'skills',
          content: {
            technical: currentUser.skills,
            soft: []
          }
        }
      ]
    };

    try {
      setLoading(true);
      const response = await fetch(`${BACKEND_URL}/api/resumes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newResume),
      });
      const resume = await response.json();
      setResumes([...resumes, resume]);
      setCurrentResume(resume);
    } catch (error) {
      console.error('Error creating resume:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeResume = async (resumeId) => {
    try {
      setLoading(true);
      const response = await fetch(`${BACKEND_URL}/api/resumes/${resumeId}/analyze`, {
        method: 'POST',
      });
      const analysis = await response.json();
      
      // Update the resume with AI feedback
      const updatedResumes = resumes.map(resume => 
        resume.id === resumeId 
          ? { ...resume, ai_feedback: analysis, ats_score: analysis.ats_score }
          : resume
      );
      setResumes(updatedResumes);
      
      if (currentResume && currentResume.id === resumeId) {
        setCurrentResume({ ...currentResume, ai_feedback: analysis, ats_score: analysis.ats_score });
      }
    } catch (error) {
      console.error('Error analyzing resume:', error);
    } finally {
      setLoading(false);
    }
  };

  const performSkillGapAnalysis = async (targetRole) => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      const response = await fetch(`${BACKEND_URL}/api/skill-gap-analysis`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: currentUser.id,
          target_role: targetRole
        }),
      });
      const analysis = await response.json();
      setSkillGapAnalysis(analysis);
    } catch (error) {
      console.error('Error performing skill gap analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const startMockInterview = async (jobRole) => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      const response = await fetch(`${BACKEND_URL}/api/mock-interviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: currentUser.id,
          job_role: jobRole
        }),
      });
      const interview = await response.json();
      setMockInterview(interview);
    } catch (error) {
      console.error('Error starting mock interview:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAptitudeQuestions = async (category = 'logical', difficulty = 'medium') => {
    try {
      setLoading(true);
      const response = await fetch(`${BACKEND_URL}/api/aptitude-tests?category=${category}&difficulty=${difficulty}&count=5`);
      const questions = await response.json();
      setAptitudeQuestions(questions);
    } catch (error) {
      console.error('Error fetching aptitude questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const HomeSection = () => (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1552664730-d307ca884978?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzF8MHwxfHNlYXJjaHwyfHxjYXJlZXIlMjBkZXZlbG9wbWVudHxlbnwwfHx8fDE3NTQ4MjM4MTh8MA&ixlib=rb-4.1.0&q=85')`
          }}
        />
        <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white px-8 py-16 rounded-2xl">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <GraduationCap className="h-8 w-8 text-blue-400" />
              <span className="text-2xl font-bold">CareerPrep Pro</span>
            </div>
            <h1 className="text-5xl font-bold leading-tight">
              Transform Your Career Journey with 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400"> AI-Powered </span>
              Preparation
            </h1>
            <p className="text-xl text-slate-300 max-w-3xl mx-auto">
              From resume building to interview mastery - get personalized AI feedback, 
              skill gap analysis, and comprehensive career preparation all in one place.
            </p>
            <div className="flex items-center justify-center space-x-4 pt-6">
              <Button 
                size="lg"
                className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-3"
                onClick={() => setActiveTab('resume')}
              >
                <Sparkles className="mr-2 h-5 w-5" />
                Start Building Resume
              </Button>
              <Button 
                variant="outline"
                size="lg"
                className="border-slate-400 text-slate-300 hover:bg-slate-700 px-8 py-3"
                onClick={() => setActiveTab('skills')}
              >
                Analyze Skills
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6 text-center">
            <FileText className="h-12 w-12 text-blue-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-slate-800">{resumes.length}</div>
            <p className="text-slate-600">Resumes Created</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6 text-center">
            <Brain className="h-12 w-12 text-green-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-slate-800">85%</div>
            <p className="text-slate-600">Avg ATS Score</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6 text-center">
            <MessageSquare className="h-12 w-12 text-purple-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-slate-800">12</div>
            <p className="text-slate-600">Mock Interviews</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-6 text-center">
            <Award className="h-12 w-12 text-orange-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-slate-800">94%</div>
            <p className="text-slate-600">Success Rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-all duration-300 border-slate-200 hover:border-blue-300">
          <CardHeader>
            <FileText className="h-12 w-12 text-blue-600 mb-3" />
            <CardTitle>AI-Powered Resume Builder</CardTitle>
            <CardDescription>
              Create ATS-friendly resumes with real-time AI feedback and optimization suggestions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full"
              onClick={() => setActiveTab('resume')}
            >
              Build Resume
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 border-slate-200 hover:border-green-300">
          <CardHeader>
            <Brain className="h-12 w-12 text-green-600 mb-3" />
            <CardTitle>Skill Gap Analysis</CardTitle>
            <CardDescription>
              Compare your skills with industry requirements and get personalized learning recommendations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full"
              variant="outline"
              onClick={() => setActiveTab('skills')}
            >
              Analyze Skills
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 border-slate-200 hover:border-purple-300">
          <CardHeader>
            <MessageSquare className="h-12 w-12 text-purple-600 mb-3" />
            <CardTitle>Mock Interview Practice</CardTitle>
            <CardDescription>
              Practice with AI-generated questions and get detailed feedback on your responses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full"
              variant="outline"
              onClick={() => setActiveTab('interview')}
            >
              Start Interview
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 border-slate-200 hover:border-orange-300">
          <CardHeader>
            <Award className="h-12 w-12 text-orange-600 mb-3" />
            <CardTitle>Aptitude Test Center</CardTitle>
            <CardDescription>
              Practice logical, quantitative, and verbal reasoning with detailed explanations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full"
              variant="outline"
              onClick={() => setActiveTab('tests')}
            >
              Take Tests
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 border-slate-200 hover:border-indigo-300">
          <CardHeader>
            <Briefcase className="h-12 w-12 text-indigo-600 mb-3" />
            <CardTitle>Job Recommendations</CardTitle>
            <CardDescription>
              Get personalized job recommendations based on your skills and preferences.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full"
              variant="outline"
              onClick={() => setActiveTab('jobs')}
            >
              View Jobs
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 border-slate-200 hover:border-pink-300">
          <CardHeader>
            <Users className="h-12 w-12 text-pink-600 mb-3" />
            <CardTitle>Learning Community</CardTitle>
            <CardDescription>
              Connect with peers, join study groups, and get personalized learning paths.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full"
              variant="outline"
              onClick={() => setActiveTab('community')}
            >
              Join Community
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const ResumeSection = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Resume Builder</h2>
          <p className="text-slate-600">Create ATS-friendly resumes with AI-powered feedback</p>
        </div>
        <Button onClick={createResume} disabled={loading}>
          <Plus className="mr-2 h-4 w-4" />
          New Resume
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Resume List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Your Resumes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {resumes.length === 0 ? (
              <p className="text-slate-500">No resumes yet. Create your first one!</p>
            ) : (
              resumes.map((resume) => (
                <Card 
                  key={resume.id} 
                  className={`cursor-pointer transition-all duration-200 ${
                    currentResume?.id === resume.id ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:shadow-md'
                  }`}
                  onClick={() => setCurrentResume(resume)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{resume.title}</h4>
                        <p className="text-sm text-slate-500">
                          {new Date(resume.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        {resume.ats_score && (
                          <Badge variant={resume.ats_score >= 80 ? 'default' : resume.ats_score >= 60 ? 'secondary' : 'destructive'}>
                            {resume.ats_score}%
                          </Badge>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            analyzeResume(resume.id);
                          }}
                          disabled={loading}
                        >
                          <Zap className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </CardContent>
        </Card>

        {/* Resume Editor */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              {currentResume ? `Editing: ${currentResume.title}` : 'Select a Resume'}
              {currentResume && (
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => analyzeResume(currentResume.id)}
                    disabled={loading}
                  >
                    <Brain className="mr-2 h-4 w-4" />
                    AI Analysis
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`${BACKEND_URL}/api/resumes/${currentResume.id}/pdf`)}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    PDF
                  </Button>
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentResume ? (
              <div className="space-y-6">
                {/* ATS Score */}
                {currentResume.ats_score && (
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">ATS Score</span>
                      <span className="text-2xl font-bold text-slate-800">{currentResume.ats_score}%</span>
                    </div>
                    <Progress value={currentResume.ats_score} className="w-full" />
                  </div>
                )}

                {/* AI Feedback */}
                {currentResume.ai_feedback && (
                  <Card className="bg-blue-50 border-blue-200">
                    <CardHeader>
                      <CardTitle className="text-blue-800 flex items-center">
                        <Brain className="mr-2 h-5 w-5" />
                        AI Feedback & Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-medium text-slate-800 mb-2">Overall Assessment</h4>
                        <p className="text-slate-600">{currentResume.ai_feedback.overall_assessment}</p>
                      </div>

                      {currentResume.ai_feedback.keyword_suggestions && currentResume.ai_feedback.keyword_suggestions.length > 0 && (
                        <div>
                          <h4 className="font-medium text-slate-800 mb-2">Keyword Suggestions</h4>
                          <div className="flex flex-wrap gap-2">
                            {currentResume.ai_feedback.keyword_suggestions.map((keyword, index) => (
                              <Badge key={index} variant="outline" className="bg-blue-100 text-blue-800">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {currentResume.ai_feedback.content_improvements && currentResume.ai_feedback.content_improvements.length > 0 && (
                        <div>
                          <h4 className="font-medium text-slate-800 mb-2">Content Improvements</h4>
                          <ul className="list-disc list-inside space-y-1 text-slate-600">
                            {currentResume.ai_feedback.content_improvements.map((improvement, index) => (
                              <li key={index}>{improvement}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Resume Sections */}
                <div className="space-y-4">
                  {currentResume.sections.map((section, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="text-lg capitalize">{section.type}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="bg-slate-50 p-4 rounded-lg">
                          <pre className="whitespace-pre-wrap text-sm">
                            {JSON.stringify(section.content, null, 2)}
                          </pre>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">Select a resume to edit or create a new one</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const SkillsSection = () => {
    const [targetRole, setTargetRole] = useState('');

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Skill Gap Analysis</h2>
          <p className="text-slate-600">Compare your skills with industry requirements</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Your Skills</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {currentUser?.skills.map((skill, index) => (
                  <Badge key={index} className="bg-blue-100 text-blue-800">
                    {skill}
                  </Badge>
                ))}
              </div>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="target-role">Target Role</Label>
                  <Input
                    id="target-role"
                    placeholder="e.g., Frontend Developer, Data Analyst"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                  />
                </div>
                <Button
                  onClick={() => performSkillGapAnalysis(targetRole)}
                  disabled={!targetRole || loading}
                  className="w-full"
                >
                  <Target className="mr-2 h-4 w-4" />
                  Analyze Skills Gap
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Analysis Results</CardTitle>
            </CardHeader>
            <CardContent>
              {skillGapAnalysis ? (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Skill Match</span>
                      <span className="text-2xl font-bold text-slate-800">
                        {Math.round(skillGapAnalysis.skill_match_percentage)}%
                      </span>
                    </div>
                    <Progress value={skillGapAnalysis.skill_match_percentage} className="w-full" />
                  </div>

                  <div>
                    <h4 className="font-medium text-slate-800 mb-2">Missing Skills</h4>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {skillGapAnalysis.missing_skills.map((skill, index) => (
                        <Badge key={index} variant="destructive">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-slate-800 mb-2">Learning Recommendations</h4>
                    <ul className="list-disc list-inside space-y-1 text-slate-600">
                      {skillGapAnalysis.recommendations.map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Brain className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Enter a target role to see skill gap analysis</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const InterviewSection = () => {
    const [interviewRole, setInterviewRole] = useState('');
    const [responses, setResponses] = useState([]);

    const handleStartInterview = () => {
      if (interviewRole) {
        startMockInterview(interviewRole);
        setResponses([]);
      }
    };

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Mock Interview</h2>
          <p className="text-slate-600">Practice with AI-generated questions and get feedback</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Interview Setup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="interview-role">Job Role</Label>
                <Input
                  id="interview-role"
                  placeholder="e.g., Software Engineer, Marketing Manager"
                  value={interviewRole}
                  onChange={(e) => setInterviewRole(e.target.value)}
                />
              </div>
              <Button
                onClick={handleStartInterview}
                disabled={!interviewRole || loading}
                className="w-full"
              >
                <MessageSquare className="mr-2 h-4 w-4" />
                Start Mock Interview
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Interview Questions</CardTitle>
            </CardHeader>
            <CardContent>
              {mockInterview ? (
                <div className="space-y-4">
                  {mockInterview.questions.map((question, index) => (
                    <div key={index} className="space-y-2">
                      <div className="font-medium text-slate-800">
                        Q{index + 1}: {question}
                      </div>
                      <Textarea
                        placeholder="Type your answer here..."
                        value={responses[index] || ''}
                        onChange={(e) => {
                          const newResponses = [...responses];
                          newResponses[index] = e.target.value;
                          setResponses(newResponses);
                        }}
                        className="min-h-[100px]"
                      />
                    </div>
                  ))}
                  {responses.length === mockInterview.questions.length && (
                    <Button 
                      className="w-full mt-4"
                      onClick={async () => {
                        try {
                          setLoading(true);
                          const response = await fetch(`${BACKEND_URL}/api/mock-interviews/${mockInterview.id}/submit`, {
                            method: 'PUT',
                            headers: {
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify(responses),
                          });
                          const feedback = await response.json();
                          setMockInterview({ ...mockInterview, ai_feedback: feedback });
                        } catch (error) {
                          console.error('Error submitting interview:', error);
                        } finally {
                          setLoading(false);
                        }
                      }}
                      disabled={loading}
                    >
                      Submit Interview
                    </Button>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <MessageSquare className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">Enter a job role to start your mock interview</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Interview Feedback */}
        {mockInterview?.ai_feedback && (
          <Card className="bg-green-50 border-green-200">
            <CardHeader>
              <CardTitle className="text-green-800 flex items-center">
                <CheckCircle className="mr-2 h-5 w-5" />
                Interview Feedback
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Overall Score</span>
                <span className="text-3xl font-bold text-green-800">
                  {Math.round(mockInterview.ai_feedback.overall_score)}%
                </span>
              </div>
              
              <div>
                <h4 className="font-medium text-slate-800 mb-2">Strengths</h4>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  {mockInterview.ai_feedback.strengths?.map((strength, index) => (
                    <li key={index}>{strength}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-slate-800 mb-2">Areas for Improvement</h4>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  {mockInterview.ai_feedback.areas_for_improvement?.map((area, index) => (
                    <li key={index}>{area}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-slate-800 mb-2">Recommendations</h4>
                <ul className="list-disc list-inside space-y-1 text-slate-600">
                  {mockInterview.ai_feedback.recommendations?.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const AptitudeSection = () => {
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [showResults, setShowResults] = useState(false);

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">Aptitude Tests</h2>
            <p className="text-slate-600">Practice logical, quantitative, and verbal reasoning</p>
          </div>
          <div className="flex items-center space-x-2">
            <Select onValueChange={(value) => fetchAptitudeQuestions(value, 'medium')}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="logical">Logical Reasoning</SelectItem>
                <SelectItem value="quantitative">Quantitative</SelectItem>
                <SelectItem value="verbal">Verbal Ability</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => fetchAptitudeQuestions('logical', 'medium')}>
              Generate Test
            </Button>
          </div>
        </div>

        {aptitudeQuestions.length > 0 ? (
          <div className="space-y-6">
            {aptitudeQuestions.map((question, qIndex) => (
              <Card key={qIndex}>
                <CardHeader>
                  <CardTitle className="text-lg">
                    Question {qIndex + 1}
                    <Badge className="ml-2" variant="secondary">
                      {question.difficulty}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-slate-700">{question.question}</p>
                  <div className="space-y-2">
                    {question.options?.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id={`q${qIndex}-o${oIndex}`}
                          name={`question-${qIndex}`}
                          value={oIndex}
                          onChange={(e) => {
                            setSelectedAnswers({
                              ...selectedAnswers,
                              [qIndex]: parseInt(e.target.value)
                            });
                          }}
                          className="text-blue-600"
                        />
                        <label
                          htmlFor={`q${qIndex}-o${oIndex}`}
                          className="text-slate-700 cursor-pointer flex-1"
                        >
                          {option}
                        </label>
                      </div>
                    ))}
                  </div>
                  
                  {showResults && (
                    <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        {selectedAnswers[qIndex] === question.correct_answer ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <span className="h-5 w-5 rounded-full bg-red-100 flex items-center justify-center text-red-600 text-sm">✗</span>
                        )}
                        <span className="font-medium">
                          {selectedAnswers[qIndex] === question.correct_answer ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>
                      <p className="text-slate-600 text-sm">{question.explanation}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            
            <div className="flex justify-center space-x-4">
              <Button
                onClick={() => setShowResults(!showResults)}
                variant="outline"
              >
                {showResults ? 'Hide Results' : 'Show Results'}
              </Button>
              <Button onClick={() => fetchAptitudeQuestions('logical', 'medium')}>
                Generate New Test
              </Button>
            </div>
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Award className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 mb-4">No test loaded. Generate a test to start practicing!</p>
              <Button onClick={() => fetchAptitudeQuestions('logical', 'medium')}>
                <Award className="mr-2 h-4 w-4" />
                Generate Test
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const JobsSection = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-800">Job Recommendations</h2>
        <p className="text-slate-600">Personalized job matches based on your skills and preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jobRecommendations.map((job, index) => (
          <Card key={index} className="hover:shadow-lg transition-all duration-300">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{job.title}</CardTitle>
                  <CardDescription className="flex items-center">
                    <Building className="h-4 w-4 mr-1" />
                    {job.company}
                  </CardDescription>
                </div>
                <Badge variant="secondary">{job.job_type}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600 text-sm">{job.description}</p>
              
              <div>
                <h4 className="font-medium text-slate-800 mb-2">Required Skills</h4>
                <div className="flex flex-wrap gap-1">
                  {job.required_skills.map((skill, skillIndex) => (
                    <Badge
                      key={skillIndex}
                      variant={currentUser?.skills.includes(skill) ? "default" : "outline"}
                      className="text-xs"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">{job.location}</span>
                <span className="font-medium text-slate-800">{job.salary_range}</span>
              </div>

              <Button className="w-full" variant="outline">
                <ArrowRight className="mr-2 h-4 w-4" />
                View Details
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const CommunitySection = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-800">Learning Community</h2>
        <p className="text-slate-600">Connect with peers and get personalized learning paths</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Discussions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { title: "Best resources for learning React?", author: "Sarah M.", replies: 12, time: "2h ago" },
              { title: "Mock interview tips for tech roles", author: "John D.", replies: 8, time: "4h ago" },
              { title: "How to improve ATS score?", author: "Emily R.", replies: 15, time: "1d ago" },
              { title: "Data Science career path guidance", author: "Mike L.", replies: 6, time: "2d ago" }
            ].map((discussion, index) => (
              <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-slate-800">{discussion.title}</h4>
                      <p className="text-sm text-slate-500">by {discussion.author} • {discussion.time}</p>
                    </div>
                    <Badge variant="outline">{discussion.replies} replies</Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Study Groups</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { name: "Frontend Development", members: 24, next: "Tomorrow 7 PM" },
              { name: "Data Structures & Algorithms", members: 18, next: "Friday 6 PM" },
              { name: "System Design", members: 12, next: "Sunday 3 PM" }
            ].map((group, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <h4 className="font-medium text-slate-800">{group.name}</h4>
                  <p className="text-sm text-slate-500">{group.members} members</p>
                  <p className="text-sm text-blue-600">Next: {group.next}</p>
                  <Button size="sm" className="w-full mt-2">
                    Join Group
                  </Button>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personalized Learning Path</CardTitle>
          <CardDescription>Based on your goals: Frontend Developer</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { title: "JavaScript Fundamentals", progress: 100, status: "completed" },
              { title: "React Development", progress: 75, status: "in-progress" },
              { title: "State Management", progress: 0, status: "upcoming" },
              { title: "Testing & Deployment", progress: 0, status: "upcoming" }
            ].map((step, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-slate-800">{step.title}</span>
                    <div className="flex items-center space-x-2">
                      {step.status === 'completed' && <CheckCircle className="h-4 w-4 text-green-600" />}
                      {step.status === 'in-progress' && <Clock className="h-4 w-4 text-blue-600" />}
                      <span className="text-sm text-slate-500">{step.progress}%</span>
                    </div>
                  </div>
                  <Progress value={step.progress} className="w-full" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navigation Header */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <span className="text-2xl font-bold text-slate-800">CareerPrep Pro</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-1">
              {[
                { key: 'home', label: 'Home', icon: User },
                { key: 'resume', label: 'Resume', icon: FileText },
                { key: 'skills', label: 'Skills', icon: Brain },
                { key: 'interview', label: 'Interview', icon: MessageSquare },
                { key: 'tests', label: 'Tests', icon: Award },
                { key: 'jobs', label: 'Jobs', icon: Briefcase },
                { key: 'community', label: 'Community', icon: Users }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.key}
                    variant={activeTab === item.key ? 'default' : 'ghost'}
                    className="flex items-center space-x-2"
                    onClick={() => setActiveTab(item.key)}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Button>
                );
              })}
            </div>

            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="bg-blue-50 text-blue-700">
                {currentUser?.name || 'Guest'}
              </Badge>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'home' && <HomeSection />}
        {activeTab === 'resume' && <ResumeSection />}
        {activeTab === 'skills' && <SkillsSection />}
        {activeTab === 'interview' && <InterviewSection />}
        {activeTab === 'tests' && <AptitudeSection />}
        {activeTab === 'jobs' && <JobsSection />}
        {activeTab === 'community' && <CommunitySection />}
      </main>

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="p-6">
            <CardContent className="flex items-center space-x-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="text-slate-700">Processing with AI...</span>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export default App;