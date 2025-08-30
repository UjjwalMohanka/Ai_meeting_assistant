import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import FileUpload from "@/components/file-upload";
import ProcessingIndicator from "@/components/processing-indicator";
import MeetingResults from "@/components/meeting-results";
import type { Meeting } from "@shared/schema";

export default function Dashboard() {
  const [currentMeetingId, setCurrentMeetingId] = useState<string | null>(null);
  const [uploadedMeetingId, setUploadedMeetingId] = useState<string | null>(null);

  const { data: meetings = [], refetch: refetchMeetings } = useQuery<Meeting[]>({
    queryKey: ["/api/meetings"],
  });

  const { data: currentMeeting, refetch: refetchCurrentMeeting } = useQuery<Meeting>({
    queryKey: ["/api/meetings", currentMeetingId],
    enabled: !!currentMeetingId,
  });

  const { data: uploadedMeeting } = useQuery<Meeting>({
    queryKey: ["/api/meetings", uploadedMeetingId],
    enabled: !!uploadedMeetingId,
    refetchInterval: (query) => {
      // Poll every 2 seconds if still processing
      return query.state.data?.isProcessed ? false : 2000;
    },
  });

  const handleUploadSuccess = (meetingId: string) => {
    setUploadedMeetingId(meetingId);
    setCurrentMeetingId(null);
    refetchMeetings();
  };

  const handleMeetingSelect = (meetingId: string) => {
    setCurrentMeetingId(meetingId);
    setUploadedMeetingId(null);
  };

  const handleProcessingComplete = () => {
    if (uploadedMeetingId) {
      setCurrentMeetingId(uploadedMeetingId);
      setUploadedMeetingId(null);
      refetchMeetings();
    }
  };

  const showUpload = !currentMeetingId && !uploadedMeetingId;
  const showProcessing = uploadedMeetingId && uploadedMeeting && !(uploadedMeeting as Meeting).isProcessed;
  const showResults = currentMeetingId && currentMeeting?.isProcessed;

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-microphone text-primary-foreground text-sm"></i>
              </div>
              <h1 className="text-xl font-bold text-foreground">MeetingMind</h1>
            </div>
            <nav className="hidden md:flex space-x-6">
              <button 
                onClick={() => {
                  setCurrentMeetingId(null);
                  setUploadedMeetingId(null);
                }}
                className="text-primary font-medium"
                data-testid="nav-dashboard"
              >
                Dashboard
              </button>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">History</a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Settings</a>
            </nav>
            <div className="flex items-center space-x-3">
              <button className="p-2 rounded-lg bg-muted hover:bg-secondary transition-colors">
                <i className="fas fa-bell text-muted-foreground"></i>
              </button>
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground text-sm font-medium">JS</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {showUpload && (
          <FileUpload onUploadSuccess={handleUploadSuccess} />
        )}

        {showProcessing && uploadedMeeting && (
          <ProcessingIndicator 
            meeting={uploadedMeeting} 
            onComplete={handleProcessingComplete}
          />
        )}

        {showResults && currentMeeting && (
          <MeetingResults 
            meeting={currentMeeting} 
            onRefetch={refetchCurrentMeeting}
          />
        )}

        {/* Recent Meetings Section */}
        {!showProcessing && (
          <div className="mt-12">
            <h3 className="text-xl font-semibold text-foreground mb-6">Recent Meetings</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {meetings.slice(0, 6).map((meeting) => (
                <div 
                  key={meeting.id}
                  className="bg-card rounded-lg border border-border p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => handleMeetingSelect(meeting.id)}
                  data-testid={`meeting-card-${meeting.id}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-foreground" data-testid={`meeting-title-${meeting.id}`}>
                      {meeting.title}
                    </h4>
                    <span className="text-xs text-muted-foreground">
                      {new Date(meeting.uploadedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground mb-2">
                    {Math.floor(meeting.duration / 60)} minutes
                  </div>
                  <div className="flex items-center space-x-2 mb-3">
                    <div className="flex -space-x-1">
                      {Array.from({ length: Math.min(meeting.participantCount, 3) }).map((_, i) => (
                        <div key={i} className="w-6 h-6 bg-primary rounded-full border-2 border-card"></div>
                      ))}
                    </div>
                    {meeting.participantCount > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{meeting.participantCount - 3} more
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className={`text-xs px-2 py-1 rounded ${
                      meeting.isProcessed 
                        ? 'bg-accent/10 text-accent' 
                        : 'bg-primary/10 text-primary'
                    }`}>
                      {meeting.isProcessed ? 'Completed' : 'Processing'}
                    </span>
                    <button className="text-primary hover:text-primary/80 text-sm">
                      View Results
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
                <i className="fas fa-microphone text-primary-foreground text-xs"></i>
              </div>
              <span className="text-foreground font-medium">MeetingMind</span>
            </div>
            <div className="flex space-x-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms</a>
              <a href="#" className="hover:text-foreground transition-colors">Support</a>
              <a href="#" className="hover:text-foreground transition-colors">API Docs</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
