import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, TrendingUp, AlertCircle, CheckCircle, Eye, Send, User, Shield, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

// API Base URL - change this based on your PHP server configuration
const API_BASE_URL = 'http://localhost:8000/api';

interface FeedbackItem {
  id: number;
  name: string;
  role: string;
  category: string;
  message: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  confidence: number;
  is_reviewed: number;
  created_at: string;
}

interface SentimentStats {
  total: number;
  positive: number;
  neutral: number;
  negative: number;
}

const Feedback = () => {
  const [activeTab, setActiveTab] = useState('student');
  const [name, setName] = useState('');
  const [role, setRole] = useState('Student');
  const [category, setCategory] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const [feedbackData, setFeedbackData] = useState<FeedbackItem[]>([]);
  const [sentimentStats, setSentimentStats] = useState<SentimentStats>({
    total: 0,
    positive: 0,
    neutral: 0,
    negative: 0
  });

  // Fetch feedback data from API
  const fetchFeedback = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/feedback`);
      const data = await response.json();
      if (data.success) {
        setFeedbackData(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching feedback:', error);
      toast.error('Failed to load feedback data');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch stats from API
  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/feedback/stats`);
      const data = await response.json();
      if (data.success) {
        setSentimentStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Load data on component mount and when switching to admin tab
  useEffect(() => {
    if (activeTab === 'admin') {
      fetchFeedback();
      fetchStats();
    }
  }, [activeTab]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }
    if (!category) {
      toast.error('Please select a category');
      return;
    }
    if (!feedback.trim()) {
      toast.error('Please enter your feedback');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          role: role,
          category: category,
          message: feedback.trim()
        })
      });

      const data = await response.json();

      if (data.success) {
        const sentiment = data.data?.sentiment || 'neutral';
        const confidence = data.data?.confidence || 0;
        
        toast.success(
          `Feedback submitted! Sentiment: ${sentiment.toUpperCase()} (${(confidence * 100).toFixed(1)}% confidence)`
        );
        
        // Reset form
        setName('');
        setCategory('');
        setFeedback('');
      } else {
        toast.error(data.message || 'Failed to submit feedback');
      }
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to submit feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkReviewed = async (id: number) => {
    try {
      const response = await fetch(`${API_BASE_URL}/feedback/${id}/review`, {
        method: 'PUT'
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Feedback marked as reviewed');
        fetchFeedback();
      }
    } catch (error) {
      toast.error('Failed to mark as reviewed');
    }
  };

  const getSentimentVariant = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'default';
      case 'negative':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return <CheckCircle className="h-3 w-3" />;
      case 'negative':
        return <AlertCircle className="h-3 w-3" />;
      default:
        return <TrendingUp className="h-3 w-3" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const totalFeedback = sentimentStats.total || 1; // Prevent division by zero

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border min-h-screen p-4 flex flex-col">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-primary">Feedback System</h1>
          <p className="text-xs text-muted-foreground">Sentiment Analysis</p>
        </div>
        
        <nav className="space-y-2 flex-1">
          <Button
            variant={activeTab === 'student' ? 'default' : 'ghost'}
            className="w-full justify-start gap-3"
            onClick={() => setActiveTab('student')}
          >
            <User className="h-5 w-5" />
            Student Feedback
          </Button>
          <Button
            variant={activeTab === 'admin' ? 'default' : 'ghost'}
            className="w-full justify-start gap-3"
            onClick={() => setActiveTab('admin')}
          >
            <Shield className="h-5 w-5" />
            Admin Dashboard
          </Button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        {/* Student Feedback Content */}
        {activeTab === 'student' && (
          <div className="space-y-6 max-w-4xl">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-accent" />
                    Submit Your Feedback
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Your Name</Label>
                      <Input
                        id="name"
                        placeholder="Enter your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="role">Role</Label>
                      <Select value={role} onValueChange={setRole}>
                        <SelectTrigger id="role">
                          <SelectValue placeholder="Select your role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Student">Student</SelectItem>
                          <SelectItem value="Parent">Parent</SelectItem>
                          <SelectItem value="Teacher">Teacher</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Academics">Academics</SelectItem>
                        <SelectItem value="Facilities">Facilities</SelectItem>
                        <SelectItem value="Teachers">Teachers</SelectItem>
                        <SelectItem value="LMS">Learning Management System</SelectItem>
                        <SelectItem value="Attendance">Attendance System</SelectItem>
                        <SelectItem value="Payments">Payment System</SelectItem>
                        <SelectItem value="Communication">Communication</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="feedback">Your Message</Label>
                    <Textarea
                      id="feedback"
                      placeholder="Share your feedback, suggestions, or concerns here..."
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      className="min-h-[200px] resize-none"
                    />
                    <p className="text-xs text-muted-foreground">
                      Your feedback will be analyzed using AI sentiment analysis to help us improve our services.
                    </p>
                  </div>

                  <Button 
                    onClick={handleSubmit} 
                    className="w-full sm:w-auto gap-2"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit Feedback
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Why Your Feedback Matters</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">AI-Powered Analysis</h4>
                    <p className="text-sm text-muted-foreground">
                      Your feedback is analyzed using CNN + BiLSTM sentiment analysis to identify patterns.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Direct Impact</h4>
                    <p className="text-sm text-muted-foreground">
                      Administrators review all feedback to make data-driven decisions for improvement.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Real-time Processing</h4>
                    <p className="text-sm text-muted-foreground">
                      Your feedback is instantly analyzed and categorized by sentiment.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Admin Dashboard Content */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Feedback Dashboard</h2>
              <Button variant="outline" onClick={() => { fetchFeedback(); fetchStats(); }} disabled={isLoading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-success" />
                    Positive
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-success">{sentimentStats.positive}</div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {Math.round((sentimentStats.positive / totalFeedback) * 100)}% of feedback
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-warning" />
                    Neutral
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-warning">{sentimentStats.neutral}</div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {Math.round((sentimentStats.neutral / totalFeedback) * 100)}% of feedback
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    Negative
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-destructive">{sentimentStats.negative}</div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {Math.round((sentimentStats.negative / totalFeedback) * 100)}% of feedback
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-accent" />
                  Recent Feedback ({feedbackData.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : feedbackData.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No feedback data available
                  </div>
                ) : (
                  <Tabs defaultValue="all" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 gap-1 h-auto p-1">
                      <TabsTrigger value="all" className="text-xs sm:text-sm px-2 py-1.5">All</TabsTrigger>
                      <TabsTrigger value="positive" className="text-xs sm:text-sm px-2 py-1.5 data-[state=active]:bg-success data-[state=active]:text-white">Positive</TabsTrigger>
                      <TabsTrigger value="neutral" className="text-xs sm:text-sm px-2 py-1.5 data-[state=active]:bg-warning data-[state=active]:text-white">Neutral</TabsTrigger>
                      <TabsTrigger value="negative" className="text-xs sm:text-sm px-2 py-1.5 data-[state=active]:bg-destructive data-[state=active]:text-white">Negative</TabsTrigger>
                    </TabsList>
                    
                    {['all', 'positive', 'neutral', 'negative'].map((tabValue) => (
                      <TabsContent key={tabValue} value={tabValue} className="space-y-4 mt-4">
                        {feedbackData
                          .filter(fb => tabValue === 'all' || fb.sentiment === tabValue)
                          .map((fb) => (
                            <div key={fb.id} className="flex flex-col gap-3 p-4 border border-border rounded-lg">
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                <div className="flex-1">
                                  <div className="flex flex-wrap items-center gap-2 mb-2">
                                    <h3 className="font-semibold">{fb.name}</h3>
                                    <Badge variant="outline" className="text-xs">{fb.role}</Badge>
                                    <Badge variant="secondary" className="text-xs">{fb.category}</Badge>
                                    {fb.is_reviewed === 1 && (
                                      <Badge variant="default" className="text-xs bg-green-600">Reviewed</Badge>
                                    )}
                                  </div>
                                  <p className="text-sm text-muted-foreground mb-2">{fb.message}</p>
                                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                                    <span>Submitted: {formatDate(fb.created_at)}</span>
                                    <span>|</span>
                                    <span>Confidence: {(fb.confidence * 100).toFixed(1)}%</span>
                                  </div>
                                </div>
                                <Badge variant={getSentimentVariant(fb.sentiment)} className="gap-1 capitalize text-xs">
                                  {getSentimentIcon(fb.sentiment)}
                                  {fb.sentiment}
                                </Badge>
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <Button variant="outline" size="sm" className="gap-2">
                                  <Eye className="h-4 w-4" />
                                  View Details
                                </Button>
                                {fb.is_reviewed === 0 && (
                                  <Button size="sm" onClick={() => handleMarkReviewed(fb.id)}>
                                    Mark as Reviewed
                                  </Button>
                                )}
                              </div>
                            </div>
                          ))}
                        {feedbackData.filter(fb => tabValue === 'all' || fb.sentiment === tabValue).length === 0 && (
                          <div className="text-center py-4 text-muted-foreground">
                            No {tabValue} feedback found
                          </div>
                        )}
                      </TabsContent>
                    ))}
                  </Tabs>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};

export default Feedback;
